import Foundation
import Testing
@testable import XiCampusCore
import XiCampusConnectivity

final class ManualSyncClock: SyncClock, @unchecked Sendable {
    struct Waiter {
        let deadline: TimeInterval
        let continuation: CheckedContinuation<Void, any Error>
    }
    struct State {
        var wall = Fixture.date
        var ticks: TimeInterval = 0
        var waiters: [UUID: Waiter] = [:]
    }
    private let state = ConnectivityLock(State())
    func now() -> Date { state.use { $0.wall } }
    func uptime() -> TimeInterval { state.use { $0.ticks } }
    var deadlines: [TimeInterval] { state.use { $0.waiters.values.map(\.deadline).sorted() } }

    func advance(_ seconds: TimeInterval) {
        let ready = state.use { state in
            state.ticks += seconds
            state.wall.addTimeInterval(seconds)
            let ready = state.waiters.filter { $0.value.deadline <= state.ticks }
            for id in ready.keys { state.waiters.removeValue(forKey: id) }
            return ready.values.map(\.continuation)
        }
        for continuation in ready { continuation.resume() }
    }

    func shiftWall(_ seconds: TimeInterval) { state.use { $0.wall.addTimeInterval(seconds) } }

    func sleep(until deadline: TimeInterval) async throws {
        let id = UUID()
        try await withTaskCancellationHandler {
            try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, any Error>) in
                let result = state.use { state -> Int in
                    if Task.isCancelled { return -1 }
                    if state.ticks >= deadline { return 1 }
                    state.waiters[id] = Waiter(deadline: deadline, continuation: continuation)
                    return 0
                }
                if result == -1 { continuation.resume(throwing: CancellationError()) }
                else if result == 1 { continuation.resume() }
            }
        } onCancel: {
            self.state.use { $0.waiters.removeValue(forKey: id) }?.continuation.resume(throwing: CancellationError())
        }
    }
}

final class RecordingSyncLogger: SyncLogging, Sendable {
    private let state = ConnectivityLock<[SyncLogEvent]>([])
    var events: [SyncLogEvent] { state.use { $0 } }
    func record(_ event: SyncLogEvent) { state.use { $0.append(event) } }
}

actor MemoryAcademicCache: AcademicCaching {
    nonisolated let scope = Fixture.scope
    private(set) var snapshot: AcademicSnapshot?
    private(set) var writes: [AcademicSnapshot] = []
    var failWrites = false
    init(snapshot: AcademicSnapshot? = nil) { self.snapshot = snapshot }
    func load() -> AcademicSnapshot? { snapshot }
    func setFailWrites(_ value: Bool) { failWrites = value }
    func save(_ snapshot: AcademicSnapshot) throws {
        try Task.checkCancellation()
        if failWrites { throw SimulatedFailure.interrupted }
        self.snapshot = snapshot
        writes.append(snapshot)
    }
}

actor SchedulerClient: AcademicSyncing {
    private var results: [Result<AcademicData, any Error>]
    private var reloginFailure: (any Error)?
    private(set) var fetches = 0
    private(set) var relogins = 0
    private(set) var active = 0
    private(set) var peak = 0
    private var holds = false
    private var waiting: [CheckedContinuation<Void, Never>] = []

    init(_ results: [Result<AcademicData, any Error>] = [.success(AcademicData())], reloginFailure: (any Error)? = nil) {
        self.results = results
        self.reloginFailure = reloginFailure
    }
    func holdFetch() { holds = true }
    func releaseFetch() {
        holds = false
        let waiting = self.waiting
        self.waiting = []
        for waiter in waiting { waiter.resume() }
    }
    func fetch(for scope: CacheScope) async throws -> AcademicData {
        fetches += 1
        active += 1
        peak = max(peak, active)
        defer { active -= 1 }
        let result = results.isEmpty ? .success(AcademicData()) : results.removeFirst()
        // Intentionally non-cooperative to test the scheduler's cancellation slot.
        if holds { await withCheckedContinuation { waiting.append($0) } }
        return try result.get()
    }
    func relogin(for scope: CacheScope) async throws {
        relogins += 1
        if let reloginFailure { throw reloginFailure }
    }
}

actor SchedulerProbe: ReachabilityChecking {
    var answers: [Bool]
    private(set) var calls = 0
    init(_ answers: [Bool] = [true]) { self.answers = answers }
    func isReachable() async -> Bool {
        calls += 1
        return answers.isEmpty ? true : answers.removeFirst()
    }
}

actor HeldSchedulerProbe: ReachabilityChecking {
    private(set) var calls = 0
    private var continuation: CheckedContinuation<Bool, Never>?
    func isReachable() async -> Bool {
        calls += 1
        return await withCheckedContinuation { continuation = $0 }
    }
    func release(_ value: Bool) { continuation?.resume(returning: value); continuation = nil }
}

actor SchedulerWatcher: NetworkWatching {
    private var continuations: [UUID: AsyncStream<NetworkChange>.Continuation] = [:]
    private(set) var starts = 0
    private(set) var stops = 0
    func subscribe() -> AsyncStream<NetworkChange> {
        let id = UUID()
        let pair = AsyncStream<NetworkChange>.makeStream()
        pair.continuation.onTermination = { [weak self] _ in Task { await self?.remove(id) } }
        continuations[id] = pair.continuation
        return pair.stream
    }
    private func remove(_ id: UUID) { continuations.removeValue(forKey: id) }
    func start() { starts += 1 }
    func stop() { stops += 1 }
    func emit(ssids: [String] = [], hint: Bool = false, reason: NetworkChangeReason = .networkEvent) {
        let change = NetworkChange(snapshot: NetworkSnapshot(path: .init(fingerprint: UUID().uuidString),
            ssids: ssids, isJiaowuReachable: hint), isCampusSSID: false, reason: reason)
        for continuation in continuations.values { continuation.yield(change) }
    }
}

struct SchedulerFixture: Sendable {
    let clock = ManualSyncClock()
    let logger = RecordingSyncLogger()
    let cache: MemoryAcademicCache
    let client: SchedulerClient
    let probe: SchedulerProbe
    let watcher = SchedulerWatcher()
    let scheduler: SyncScheduler

    init(configuration: SyncConfiguration = .init(), cachedAt: Date? = nil,
         client: SchedulerClient = SchedulerClient(), probe: SchedulerProbe = SchedulerProbe()) {
        let saved = cachedAt.map { AcademicSnapshot(data: AcademicData(), lastSyncAt: $0, scope: Fixture.scope) }
        cache = MemoryAcademicCache(snapshot: saved)
        self.client = client
        self.probe = probe
        let clock = self.clock
        let service = SyncService(client: client, cache: cache, now: { clock.now() }, logger: logger)
        scheduler = SyncScheduler(configuration: configuration, cache: cache, service: service,
            probe: probe, watcher: watcher, clock: clock, logger: logger)
    }

    func boot() async {
        await scheduler.start()
        _ = await syncEventually { clock.deadlines.contains(3) }
    }

    func advanceToStartupCompletion() async {
        await boot()
        clock.advance(3)
        _ = await syncEventually {
            if let update = await scheduler.latest, case .finished = update.activity { return true }
            return logger.events.contains(.automaticThrottled)
        }
    }
}

func syncEventually(_ predicate: @Sendable () async -> Bool) async -> Bool {
    for _ in 0..<10000 {
        if await predicate() { return true }
        await Task.yield()
    }
    return false
}
