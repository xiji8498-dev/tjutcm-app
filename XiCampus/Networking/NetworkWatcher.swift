import Foundation

public enum NetworkChangeReason: Equatable, Sendable { case initial, networkEvent, poll }

public struct NetworkChange: Sendable {
    public let snapshot: NetworkSnapshot
    public let isCampusSSID: Bool
    public let reason: NetworkChangeReason

    public init(snapshot: NetworkSnapshot, isCampusSSID: Bool, reason: NetworkChangeReason) {
        self.snapshot = snapshot
        self.isCampusSSID = isCampusSSID
        self.reason = reason
    }
}

public protocol NetworkWatching: Sendable {
    func subscribe() async -> AsyncStream<NetworkChange>
    func start() async
    func stop() async
}

/// Publishes observations only. There is deliberately no SyncService dependency.
public actor NetworkWatcher: NetworkWatching {
    public nonisolated let changes: AsyncStream<NetworkChange>
    public private(set) var latest: NetworkChange?
    private let continuation: AsyncStream<NetworkChange>.Continuation
    private let configuration: SyncConfiguration
    private let source: any NetworkEventSource
    private let sampler: any NetworkSampling
    private let poller: any NetworkPollScheduling
    private let pollSSIDWithEvents: Bool
    private var running = false
    private var generation = 0
    private var path: NetworkPathState?
    private var pending: NetworkChangeReason?
    private var refreshTask: Task<Void, Never>?
    private var subscribers: [UUID: AsyncStream<NetworkChange>.Continuation] = [:]

    public init(configuration: SyncConfiguration = .init()) {
        self.init(configuration: configuration, source: SystemNetworkEvents(),
                  sampler: SystemNetworkSampler(probe: ReachabilityProbe(configuration: configuration)),
                  poller: SystemNetworkPoller(), pollSSIDWithEvents: SystemNetworkSampler.isWindows)
    }

    public init(configuration: SyncConfiguration, source: any NetworkEventSource,
                sampler: any NetworkSampling, poller: any NetworkPollScheduling,
                pollSSIDWithEvents: Bool = false) {
        let pair = AsyncStream<NetworkChange>.makeStream(bufferingPolicy: .bufferingNewest(16))
        changes = pair.stream
        continuation = pair.continuation
        self.configuration = configuration
        self.source = source
        self.sampler = sampler
        self.poller = poller
        self.pollSSIDWithEvents = pollSSIDWithEvents
    }

    /// Each subscription can be cancelled independently and recreated on resume.
    public func subscribe() -> AsyncStream<NetworkChange> {
        let id = UUID()
        let pair = AsyncStream<NetworkChange>.makeStream(bufferingPolicy: .bufferingNewest(16))
        pair.continuation.onTermination = { [weak self] _ in
            Task { await self?.removeSubscriber(id) }
        }
        subscribers[id] = pair.continuation
        if running, let latest { pair.continuation.yield(latest) }
        return pair.stream
    }

    private func removeSubscriber(_ id: UUID) { subscribers.removeValue(forKey: id) }

    public func start() {
        guard !running else { return }
        running = true
        generation += 1
        let token = generation
        latest = nil
        path = nil
        let available = source.start { [weak self] path in
            Task { await self?.receive(.networkEvent, path: path, token: token) }
        }
        // IP-interface events do not reliably report a Wi-Fi roam. Windows also
        // polls SSID; Apple platforms have no SSID polling or SSID permission.
        if !available || pollSSIDWithEvents {
            poller.start(interval: configuration.networkPollSec) { [weak self] in
                Task { await self?.receive(.poll, path: nil, token: token) }
            }
        }
        schedule(.initial)
    }

    public func stop() {
        running = false
        generation += 1
        source.stop()
        poller.stop()
        refreshTask?.cancel()
        refreshTask = nil
        pending = nil
    }

    private func receive(_ reason: NetworkChangeReason, path: NetworkPathState?, token: Int) {
        guard running, generation == token else { return }
        if let path { self.path = path }
        schedule(reason)
    }

    private func schedule(_ reason: NetworkChangeReason) {
        if pending != .networkEvent { pending = reason }
        guard refreshTask == nil else { return }
        let token = generation
        refreshTask = Task { [weak self] in await self?.drain(token: token) }
    }

    private func drain(token: Int) async {
        while running, generation == token, let reason = pending, !Task.isCancelled {
            pending = nil
            let snapshot = await sampler.read(path: path)
            guard running, generation == token, !Task.isCancelled else { break }
            if pending != nil { continue } // A newer network event supersedes an in-flight read.
            if latest == nil || reason == .networkEvent || latest?.snapshot != snapshot {
                let change = NetworkChange(snapshot: snapshot,
                    isCampusSSID: snapshot.ssids.contains(where: configuration.campusSSIDs.contains), reason: reason)
                latest = change
                continuation.yield(change)
                for subscriber in subscribers.values { subscriber.yield(change) }
            }
        }
        if generation == token { refreshTask = nil }
    }

    deinit {
        source.stop()
        poller.stop()
        refreshTask?.cancel()
        continuation.finish()
        for subscriber in subscribers.values { subscriber.finish() }
    }
}
