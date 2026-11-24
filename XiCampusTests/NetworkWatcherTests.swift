import Foundation
import Testing
@testable import XiCampusConnectivity

final class ConnectivityLock<Value>: @unchecked Sendable {
    private let lock = NSLock()
    private var value: Value
    init(_ value: Value) { self.value = value }
    func use<R>(_ body: (inout Value) -> R) -> R {
        lock.lock(); defer { lock.unlock() }; return body(&value)
    }
}

final class MockNetworkEvents: NetworkEventSource, @unchecked Sendable {
    struct State {
        var handlers: [@Sendable (NetworkPathState) -> Void] = []
        var stops = 0
    }
    let state = ConnectivityLock(State())
    let available: Bool
    init(available: Bool = true) { self.available = available }
    func start(_ handler: @escaping @Sendable (NetworkPathState) -> Void) -> Bool {
        state.use { $0.handlers.append(handler) }; return available
    }
    func stop() { state.use { $0.stops += 1 } }
    func emit(_ fingerprint: String, registration: Int? = nil) {
        let handler = state.use { s in registration.map { s.handlers[$0] } ?? s.handlers.last }
        handler?(NetworkPathState(fingerprint: fingerprint))
    }
}

final class MockNetworkPoller: NetworkPollScheduling, @unchecked Sendable {
    struct State {
        var interval: TimeInterval?
        var handler: (@Sendable () -> Void)?
        var stops = 0
    }
    let state = ConnectivityLock(State())
    func start(interval: TimeInterval, handler: @escaping @Sendable () -> Void) {
        state.use { $0.interval = interval; $0.handler = handler }
    }
    func stop() { state.use { $0.handler = nil; $0.stops += 1 } }
    func fire() { state.use { $0.handler }?() }
}

actor MockNetworkSampler: NetworkSampling {
    private var ssids: [String] = []
    private var reachable = false
    private(set) var calls = 0
    func set(ssids: [String], reachable: Bool) { self.ssids = ssids; self.reachable = reachable }
    func read(path: NetworkPathState?) async -> NetworkSnapshot {
        calls += 1
        return NetworkSnapshot(path: path, ssids: ssids, isJiaowuReachable: reachable)
    }
}

actor MockReachability: ReachabilityChecking {
    private(set) var calls = 0
    func isReachable() async -> Bool { calls += 1; return true }
}

actor MockSSIDReader: SSIDReading {
    private(set) var calls = 0
    func read() async -> [String] { calls += 1; return ["Campus"] }
}

actor SuspendedNetworkSampler: NetworkSampling {
    private(set) var started = false
    private var continuation: CheckedContinuation<NetworkSnapshot, Never>?
    func read(path: NetworkPathState?) async -> NetworkSnapshot {
        await withCheckedContinuation { continuation in
            self.continuation = continuation
            started = true
        }
    }
    func release() {
        continuation?.resume(returning: NetworkSnapshot(path: nil, ssids: ["Campus"], isJiaowuReachable: true))
        continuation = nil
    }
}

private actor NetworkChangeCounter {
    private(set) var count = 0
    func append() { count += 1 }
}

@Suite(.timeLimit(.minutes(1)))
struct NetworkWatcherTests {
    @Test func cancelledSubscriptionCanBeReplacedAfterRestart() async throws {
        let watcher = NetworkWatcher(configuration: .init(), source: MockNetworkEvents(),
                                     sampler: MockNetworkSampler(), poller: MockNetworkPoller())
        let firstStream = await watcher.subscribe()
        let counter = NetworkChangeCounter()
        let consumer = Task { for await _ in firstStream { await counter.append() } }
        await watcher.start()
        #expect(await syncEventually { await counter.count == 1 })
        consumer.cancel()
        await consumer.value
        await watcher.stop()
        let secondStream = await watcher.subscribe()
        var iterator = secondStream.makeAsyncIterator()
        await watcher.start()
        let change = try #require(await iterator.next())
        #expect(change.reason == .initial)
        await watcher.stop()
    }
    @Test func prefersSystemEventsAndDoesNotSchedulePollingOnApple() async throws {
        let source = MockNetworkEvents()
        let poller = MockNetworkPoller()
        let watcher = NetworkWatcher(configuration: .init(), source: source, sampler: MockNetworkSampler(), poller: poller)
        var iterator = watcher.changes.makeAsyncIterator()
        await watcher.start()
        let change = try #require(await iterator.next())
        #expect(change.reason == .initial)
        #expect(!change.isCampusSSID)
        #expect(poller.state.use { $0.interval } == nil)
        await watcher.stop()
    }

    @Test func networkEventPublishesPathAndCampusRecognition() async throws {
        let source = MockNetworkEvents()
        let sampler = MockNetworkSampler()
        let config = try SyncConfiguration(probeURL: SyncConfiguration().probeURL, campusSSIDs: ["Campus"])
        let watcher = NetworkWatcher(configuration: config, source: source, sampler: sampler, poller: MockNetworkPoller())
        var iterator = watcher.changes.makeAsyncIterator()
        await watcher.start()
        _ = await iterator.next()
        await sampler.set(ssids: ["Campus"], reachable: true)
        source.emit("vpn-path")
        let change = try #require(await iterator.next())
        #expect(change.reason == .networkEvent)
        #expect(change.snapshot.path?.fingerprint == "vpn-path")
        #expect(change.snapshot.isJiaowuReachable)
        #expect(change.isCampusSSID)
        await watcher.stop()
    }

    @Test func unavailableSystemEventsUseConfiguredPollingInterval() async throws {
        let sampler = MockNetworkSampler()
        let poller = MockNetworkPoller()
        let config = try SyncConfiguration(probeURL: SyncConfiguration().probeURL, networkPollSec: 17)
        let watcher = NetworkWatcher(configuration: config, source: MockNetworkEvents(available: false),
                                     sampler: sampler, poller: poller)
        var iterator = watcher.changes.makeAsyncIterator()
        await watcher.start()
        _ = await iterator.next()
        #expect(poller.state.use { $0.interval } == 17)
        await sampler.set(ssids: [], reachable: true)
        poller.fire()
        let change = try #require(await iterator.next())
        #expect(change.reason == .poll)
        #expect(change.snapshot.isJiaowuReachable)
        await watcher.stop()
    }

    @Test func WindowsSSIDChangeNotifiesEvenWithoutInterfaceEvent() async throws {
        let sampler = MockNetworkSampler()
        let poller = MockNetworkPoller()
        let config = try SyncConfiguration(probeURL: SyncConfiguration().probeURL, campusSSIDs: ["Campus"])
        let watcher = NetworkWatcher(configuration: config, source: MockNetworkEvents(), sampler: sampler,
                                     poller: poller, pollSSIDWithEvents: true)
        var iterator = watcher.changes.makeAsyncIterator()
        await watcher.start()
        _ = await iterator.next()
        #expect(poller.state.use { $0.interval } == 60)
        await sampler.set(ssids: ["Campus"], reachable: false)
        poller.fire()
        let change = try #require(await iterator.next())
        #expect(change.snapshot.ssids == ["Campus"])
        #expect(change.isCampusSSID)
        #expect(!change.snapshot.isJiaowuReachable) // SSID never substitutes for a successful probe.
        await watcher.stop()
    }

    @Test func systemEventStillNotifiesWhenFingerprintIsUnchanged() async throws {
        let source = MockNetworkEvents()
        let watcher = NetworkWatcher(configuration: .init(), source: source, sampler: MockNetworkSampler(), poller: MockNetworkPoller())
        var iterator = watcher.changes.makeAsyncIterator()
        await watcher.start()
        _ = await iterator.next()
        source.emit("same-path")
        _ = await iterator.next()
        source.emit("same-path")
        let change = try #require(await iterator.next())
        #expect(change.reason == .networkEvent)
        await watcher.stop()
    }

    @Test func startIsIdempotentAndOldRegistrationCannotAffectRestart() async throws {
        let source = MockNetworkEvents()
        let poller = MockNetworkPoller()
        let watcher = NetworkWatcher(configuration: .init(), source: source, sampler: MockNetworkSampler(), poller: poller)
        var iterator = watcher.changes.makeAsyncIterator()
        await watcher.start()
        _ = await iterator.next()
        await watcher.start()
        #expect(source.state.use { $0.handlers.count } == 1)
        await watcher.stop()
        #expect(poller.state.use { $0.stops } == 1)
        await watcher.start()
        _ = await iterator.next()
        source.emit("obsolete-path", registration: 0)
        source.emit("current-path", registration: 1)
        let change = try #require(await iterator.next())
        #expect(change.snapshot.path?.fingerprint == "current-path")
        await watcher.stop()
    }

    @Test func stoppingInFlightObservationDoesNotPublishIt() async {
        let sampler = SuspendedNetworkSampler()
        let watcher = NetworkWatcher(configuration: .init(), source: MockNetworkEvents(), sampler: sampler, poller: MockNetworkPoller())
        await watcher.start()
        var started = false
        for _ in 0..<10000 {
            if await sampler.started { started = true; break }
            await Task.yield()
        }
        #expect(started)
        await watcher.stop()
        await sampler.release()
        for _ in 0..<100 { await Task.yield() }
        let latest = await watcher.latest
        #expect(latest == nil)
    }

    @Test func nonWindowsSamplerSkipsSSIDAndUsesProbe() async {
        let probe = MockReachability()
        let ssid = MockSSIDReader()
        let sampler = SystemNetworkSampler(probe: probe, ssidReader: ssid, readSSID: false)
        let snapshot = await sampler.read(path: nil)
        #expect(snapshot.ssids == [])
        #expect(snapshot.isJiaowuReachable)
        let calls = await ssid.calls
        #expect(calls == 0)
    }

    @Test func WindowsSamplerReadsSSIDButStillProbes() async {
        let probe = MockReachability()
        let ssid = MockSSIDReader()
        let sampler = SystemNetworkSampler(probe: probe, ssidReader: ssid, readSSID: true)
        let snapshot = await sampler.read(path: nil)
        #expect(snapshot.ssids == ["Campus"])
        #expect(snapshot.isJiaowuReachable)
        let calls = await probe.calls
        #expect(calls == 1)
    }
}
