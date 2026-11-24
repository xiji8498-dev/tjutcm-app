import Foundation
import XiCampusConnectivity

public enum SyncTrigger: String, Sendable { case startup, networkChanged, campusEntered, foreground, manual }
public enum SyncOutcome: Equatable, Sendable {
    case success(AcademicSnapshot)
    case offline, failed, loginRequired, unavailable, cancelled
}
public enum SyncActivity: Equatable, Sendable {
    case syncing
    case finished(SyncOutcome)
}
public struct SyncUpdate: Sendable {
    public let sequence: UInt64
    public let trigger: SyncTrigger
    public let activity: SyncActivity
}

/// All entry points share this actor and one in-flight task. IO remains outside
/// MainActor; UI consumers receive ordered value updates, never raw errors.
public actor SyncScheduler {
    public nonisolated let isConfigured: Bool
    public private(set) var lastSuccessfulAt: Date?
    public private(set) var latest: SyncUpdate?
    private let configuration: SyncConfiguration
    private let cache: any AcademicCaching
    private let service: (any SyncPerforming)?
    private let probe: any ReachabilityChecking
    private let watcher: (any NetworkWatching)?
    private let clock: any SyncClock
    private let logger: any SyncLogging
    private var started = false
    private var generation = 0
    private var startupDeadline: TimeInterval = 0
    private var startupTask: Task<Void, Never>?
    private var networkTask: Task<Void, Never>?
    private var debounceTask: Task<Void, Never>?
    private var pendingAutomatic: SyncTrigger?
    private var inFlight: Task<SyncUpdate, Never>?
    private var activeID: UUID?
    private var lastAttemptUptime: TimeInterval?
    private var previousCampus: Bool?
    private var sequence: UInt64 = 0
    private var subscribers: [UUID: AsyncStream<SyncUpdate>.Continuation] = [:]

    public init(configuration: SyncConfiguration = .init(), cache: any AcademicCaching,
                service: (any SyncPerforming)?, probe: (any ReachabilityChecking)? = nil,
                watcher: (any NetworkWatching)? = nil, clock: any SyncClock = SystemSyncClock(),
                logger: any SyncLogging = SyncLogger()) {
        self.configuration = configuration
        self.cache = cache
        self.service = service
        self.probe = probe ?? ReachabilityProbe(configuration: configuration)
        self.watcher = watcher
        self.clock = clock
        self.logger = logger
        isConfigured = service != nil
    }

    public func subscribe() -> AsyncStream<SyncUpdate> {
        let id = UUID()
        let pair = AsyncStream<SyncUpdate>.makeStream(bufferingPolicy: .bufferingNewest(16))
        pair.continuation.onTermination = { [weak self] _ in
            Task { await self?.removeSubscriber(id) }
        }
        subscribers[id] = pair.continuation
        return pair.stream
    }

    private func removeSubscriber(_ id: UUID) { subscribers.removeValue(forKey: id) }

    public func start() async {
        guard !started else { return }
        started = true
        generation += 1
        let token = generation
        startupDeadline = clock.uptime() + 3
        previousCampus = nil
        if let saved = await cache.load() { rememberSuccess(saved.lastSyncAt) }
        guard started, generation == token else { return }
        if let watcher {
            let stream = await watcher.subscribe()
            guard started, generation == token else { return }
            networkTask = Task { [weak self] in
                for await change in stream {
                    guard !Task.isCancelled else { return }
                    await self?.observe(change, token: token)
                }
            }
            await watcher.start()
        }
        guard started, generation == token else { return }
        if configuration.autoSyncEnabled { scheduleStartup(token: token) }
    }

    public func stop() async {
        started = false
        generation += 1
        startupTask?.cancel()
        startupTask = nil
        networkTask?.cancel()
        networkTask = nil
        debounceTask?.cancel()
        debounceTask = nil
        pendingAutomatic = nil
        // Keep the slot until the task exits, including a client that is slow
        // to honour cancellation. Restart must not create a second task.
        inFlight?.cancel()
        if let watcher { await watcher.stop() }
    }

    private func scheduleStartup(token: Int) {
        guard startupTask == nil else { return }
        let deadline = startupDeadline
        let clock = self.clock
        startupTask = Task { [weak self] in
            do { try await clock.sleep(until: deadline) }
            catch { return }
            await self?.startupFired(token: token)
        }
    }

    private func startupFired(token: Int) async {
        guard started, generation == token, !Task.isCancelled else { return }
        startupTask = nil
        await triggerAutomatically(.startup)
    }

    private func observe(_ change: NetworkChange, token: Int) async {
        guard started, generation == token else { return }
        let campus = change.snapshot.ssids.contains(where: configuration.campusSSIDs.contains)
        let entered = previousCampus == false && campus
        previousCampus = campus
        guard change.reason != .initial else { return }
        await triggerAutomatically(entered ? .campusEntered : .networkChanged)
    }

    public func triggerAutomatically(_ trigger: SyncTrigger = .networkChanged) async {
        guard started, configuration.autoSyncEnabled else { return }
        if clock.uptime() < startupDeadline { scheduleStartup(token: generation); return }
        guard !isThrottled else { logger.record(.automaticThrottled); return }
        guard service != nil else {
            if lastAttemptUptime == nil || clock.uptime() - lastAttemptUptime! >= 10 {
                lastAttemptUptime = clock.uptime()
                logger.record(.automaticUnavailable)
            }
            return
        }
        if inFlight != nil {
            rememberPending(trigger)
            return
        }
        if let lastAttemptUptime, clock.uptime() - lastAttemptUptime < 10 {
            rememberPending(trigger)
            armDebounce()
            return
        }
        debounceTask?.cancel()
        debounceTask = nil
        pendingAutomatic = nil
        _ = launch(trigger: trigger)
    }

    private var isThrottled: Bool {
        guard let lastSuccessfulAt else { return false }
        let elapsed = clock.now().timeIntervalSince(lastSuccessfulAt)
        // A rolled-back wall clock must not suppress updates indefinitely.
        return elapsed >= 0 && elapsed < configuration.minSyncInterval
    }

    private func rememberPending(_ trigger: SyncTrigger) {
        if pendingAutomatic != .campusEntered { pendingAutomatic = trigger }
    }

    private func armDebounce() {
        guard debounceTask == nil, inFlight == nil, pendingAutomatic != nil else { return }
        let token = generation
        let deadline = max(clock.uptime(), (lastAttemptUptime ?? clock.uptime()) + 10)
        let clock = self.clock
        debounceTask = Task { [weak self] in
            do { try await clock.sleep(until: deadline) }
            catch { return }
            await self?.debounceFired(token: token)
        }
    }

    private func debounceFired(token: Int) async {
        guard started, generation == token, !Task.isCancelled else { return }
        debounceTask = nil
        let trigger = pendingAutomatic
        pendingAutomatic = nil
        if let trigger { await triggerAutomatically(trigger) }
    }

    public func synchronizeManually() async -> SyncUpdate {
        if let inFlight {
            logger.record(.manualJoinedInFlight)
            return await inFlight.value
        }
        guard service != nil else { return publish(.finished(.unavailable), trigger: .manual) }
        return await launch(trigger: .manual).value
    }

    private func launch(trigger: SyncTrigger) -> Task<SyncUpdate, Never> {
        let id = UUID()
        activeID = id
        lastAttemptUptime = clock.uptime()
        _ = publish(.syncing, trigger: trigger)
        if trigger != .manual { logger.record(.automaticStarted) }
        let task = Task { await self.execute(trigger: trigger, id: id) }
        inFlight = task // Installed before the actor's first suspension point.
        return task
    }

    private func execute(trigger: SyncTrigger, id: UUID) async -> SyncUpdate {
        let outcome: SyncOutcome
        if Task.isCancelled {
            outcome = .cancelled
        } else if !(await probe.isReachable()) {
            outcome = Task.isCancelled ? .cancelled : .offline
        } else {
            do {
                try Task.checkCancellation()
                guard let service else { return finish(.unavailable, trigger: trigger, id: id) }
                let saved = try await service.synchronize()
                // SyncService returns only after cache commit, even if cancellation
                // arrived just after that commit. A committed success stays success.
                lastSuccessfulAt = saved.lastSyncAt
                outcome = .success(saved)
            } catch {
                if Task.isCancelled || error is CancellationError { outcome = .cancelled }
                else if let error = error as? AcademicSyncError, error == .loginRequired || error == .sessionExpired {
                    outcome = .loginRequired
                } else { outcome = .failed }
            }
        }
        return finish(outcome, trigger: trigger, id: id)
    }

    private func finish(_ outcome: SyncOutcome, trigger: SyncTrigger, id: UUID) -> SyncUpdate {
        if trigger != .manual {
            switch outcome {
            case .success: logger.record(.automaticSucceeded)
            case .offline: logger.record(.automaticOffline)
            case .failed: logger.record(.automaticFailed)
            case .loginRequired: logger.record(.automaticLoginRequired)
            case .unavailable: logger.record(.automaticUnavailable)
            case .cancelled: break
            }
        }
        let update = publish(.finished(outcome), trigger: trigger)
        if activeID == id {
            inFlight = nil
            activeID = nil
            if started, configuration.autoSyncEnabled, !isThrottled { armDebounce() }
            else {
                pendingAutomatic = nil
                debounceTask?.cancel()
                debounceTask = nil
            }
        }
        return update
    }

    private func rememberSuccess(_ date: Date) {
        if lastSuccessfulAt == nil || date > lastSuccessfulAt! { lastSuccessfulAt = date }
    }

    private func publish(_ activity: SyncActivity, trigger: SyncTrigger) -> SyncUpdate {
        sequence += 1
        let update = SyncUpdate(sequence: sequence, trigger: trigger, activity: activity)
        latest = update
        for subscriber in subscribers.values { subscriber.yield(update) }
        return update
    }

    deinit {
        startupTask?.cancel()
        networkTask?.cancel()
        debounceTask?.cancel()
        inFlight?.cancel()
        for subscriber in subscribers.values { subscriber.finish() }
    }
}
