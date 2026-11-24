import Foundation
import Testing
@testable import XiCampusCore
import XiCampusConnectivity

@Suite(.timeLimit(.minutes(1)))
struct SyncSchedulerTests {
    @Test func VPNRouteBecomingReachableOnSameSSIDRetainsPendingCheck() async {
        let f = SchedulerFixture(probe: SchedulerProbe([false, true]))
        await f.boot()
        await f.watcher.emit(ssids: ["Home"], reason: .initial)
        f.clock.advance(3)
        #expect(await syncEventually { f.logger.events.contains(.automaticOffline) })
        f.clock.advance(2)
        await f.watcher.emit(ssids: ["Home"], hint: false)
        #expect(await syncEventually { f.clock.deadlines.contains(13) })
        f.clock.advance(8)
        #expect(await syncEventually { await f.cache.writes.count == 1 })
        let fetches = await f.client.fetches
        let probes = await f.probe.calls
        #expect(fetches == 1)
        #expect(probes == 2)
        await f.scheduler.stop()
    }
    @Test func startupWaitsThreeSecondsAndEarlyNetworkChangesDoNotBypassIt() async {
        let f = SchedulerFixture()
        await f.boot()
        await f.watcher.emit(ssids: ["Home"])
        f.clock.advance(2)
        let before = await f.client.fetches
        #expect(before == 0)
        f.clock.advance(1)
        #expect(await syncEventually { await f.cache.writes.count == 1 })
        let calls = await f.probe.calls
        #expect(calls == 1)
        await f.scheduler.stop()
    }

    @Test func persistedSuccessThrottlesUntilExactlySixHours() async {
        let f = SchedulerFixture(cachedAt: Fixture.date)
        await f.advanceToStartupCompletion()
        let initial = await f.client.fetches
        #expect(initial == 0)
        f.clock.advance(21596) // uptime 21599
        await f.scheduler.triggerAutomatically()
        let beforeBoundary = await f.client.fetches
        #expect(beforeBoundary == 0)
        f.clock.advance(1)
        await f.scheduler.triggerAutomatically()
        #expect(await syncEventually { await f.cache.writes.count == 1 })
        await f.scheduler.stop()
    }

    @Test func manualBypassesSuccessThrottleAndAutomaticDebounce() async {
        let f = SchedulerFixture(cachedAt: Fixture.date)
        await f.advanceToStartupCompletion()
        let first = await f.scheduler.synchronizeManually()
        let second = await f.scheduler.synchronizeManually()
        if case .finished(.success) = first.activity {} else { Issue.record("Manual sync should succeed") }
        if case .finished(.success) = second.activity {} else { Issue.record("Manual retry should succeed") }
        let count = await f.client.fetches
        #expect(count == 2)
        let probes = await f.probe.calls
        #expect(probes == 2)
        await f.scheduler.stop()
    }

    @Test func tenSecondWindowCoalescesChangesAndRetainsOnePendingAttempt() async {
        let f = SchedulerFixture(client: SchedulerClient([.failure(SimulatedFailure.network), .success(AcademicData())]))
        await f.advanceToStartupCompletion()
        f.clock.advance(1)
        for _ in 0..<20 { await f.scheduler.triggerAutomatically() }
        #expect(await syncEventually { f.clock.deadlines.contains(13) })
        f.clock.advance(8)
        let before = await f.client.fetches
        #expect(before == 1)
        f.clock.advance(1)
        #expect(await syncEventually { await f.cache.writes.count == 1 })
        let after = await f.client.fetches
        #expect(after == 2)
        await f.scheduler.stop()
    }

    @Test func automaticAndManualRequestsShareOneInFlightTask() async {
        let client = SchedulerClient()
        await client.holdFetch()
        let f = SchedulerFixture(client: client)
        await f.boot()
        f.clock.advance(3)
        #expect(await syncEventually { await client.fetches == 1 })
        let manual1 = Task { await f.scheduler.synchronizeManually() }
        let manual2 = Task { await f.scheduler.synchronizeManually() }
        #expect(await syncEventually { f.logger.events.filter { $0 == .manualJoinedInFlight }.count == 2 })
        for _ in 0..<20 { await f.scheduler.triggerAutomatically() }
        let peak = await client.peak
        #expect(peak == 1)
        await client.releaseFetch()
        let first = await manual1.value
        let second = await manual2.value
        #expect(first.sequence == second.sequence)
        let writes = await f.cache.writes.count
        #expect(writes == 1)
        await f.scheduler.stop()
    }

    @Test func mutexIncludesTheReachabilityProbe() async {
        let cache = MemoryAcademicCache()
        let client = SchedulerClient()
        let probe = HeldSchedulerProbe()
        let logger = RecordingSyncLogger()
        let scheduler = SyncScheduler(cache: cache, service: SyncService(client: client, cache: cache), probe: probe,
                                      clock: ManualSyncClock(), logger: logger)
        let first = Task { await scheduler.synchronizeManually() }
        #expect(await syncEventually { await probe.calls == 1 })
        let second = Task { await scheduler.synchronizeManually() }
        #expect(await syncEventually { logger.events.contains(.manualJoinedInFlight) })
        let calls = await probe.calls
        #expect(calls == 1)
        await probe.release(true)
        let a = await first.value
        let b = await second.value
        #expect(a.sequence == b.sequence)
    }

    @Test func VPNAllowsSyncOutsideCampusSSIDList() async throws {
        let config = try SyncConfiguration(probeURL: SyncConfiguration().probeURL, campusSSIDs: ["Campus"])
        let f = SchedulerFixture(configuration: config)
        await f.boot()
        await f.watcher.emit(ssids: ["Home"], hint: false, reason: .initial)
        f.clock.advance(3)
        #expect(await syncEventually { await f.cache.writes.count == 1 })
        let calls = await f.probe.calls
        #expect(calls == 1)
        await f.scheduler.stop()
    }

    @Test func campusEntryTriggersFreshProbeEvenWhenWatcherHintIsFalse() async throws {
        let config = try SyncConfiguration(probeURL: SyncConfiguration().probeURL, campusSSIDs: ["Campus"])
        let f = SchedulerFixture(configuration: config, cachedAt: Fixture.date)
        await f.boot()
        await f.watcher.emit(ssids: ["Home"], reason: .initial)
        f.clock.advance(3)
        #expect(await syncEventually { f.logger.events.contains(.automaticThrottled) })
        f.clock.advance(21597)
        await f.watcher.emit(ssids: ["Campus"], hint: false, reason: .poll)
        #expect(await syncEventually { await f.cache.writes.count == 1 })
        let latest = await f.scheduler.latest
        #expect(latest?.trigger == .campusEntered)
        await f.scheduler.stop()
    }

    @Test func automaticDisabledStillAllowsManual() async throws {
        let config = try SyncConfiguration(probeURL: SyncConfiguration().probeURL, autoSyncEnabled: false)
        let f = SchedulerFixture(configuration: config)
        await f.scheduler.start()
        #expect(f.clock.deadlines.isEmpty)
        f.clock.advance(50000)
        await f.watcher.emit(ssids: ["Campus"], hint: true)
        await f.scheduler.triggerAutomatically()
        let before = await f.client.fetches
        #expect(before == 0)
        _ = await f.scheduler.synchronizeManually()
        let after = await f.client.fetches
        #expect(after == 1)
        await f.scheduler.stop()
    }

    @Test func successfulWatcherHintCannotBypassFailedFreshProbe() async {
        let f = SchedulerFixture(probe: SchedulerProbe([false]))
        await f.boot()
        await f.watcher.emit(ssids: ["Campus"], hint: true, reason: .initial)
        f.clock.advance(3)
        #expect(await syncEventually { f.logger.events.contains(.automaticOffline) })
        let fetches = await f.client.fetches
        #expect(fetches == 0)
        let writes = await f.cache.writes.count
        #expect(writes == 0)
        await f.scheduler.stop()
    }

    @Test func diskFailureDoesNotAdvanceSuccessfulSyncTime() async {
        let f = SchedulerFixture()
        await f.cache.setFailWrites(true)
        await f.advanceToStartupCompletion()
        let before = await f.scheduler.lastSuccessfulAt
        #expect(before == nil)
        #expect(f.logger.events.contains(.automaticFailed))
        await f.cache.setFailWrites(false)
        f.clock.advance(10)
        await f.scheduler.triggerAutomatically()
        #expect(await syncEventually {
            if let update = await f.scheduler.latest, case .finished(.success) = update.activity { return true }
            return false
        })
        let after = await f.scheduler.lastSuccessfulAt
        #expect(after == f.clock.now())
        await f.scheduler.stop()
    }

    @Test func stopCancelsStartupAndRestartArmsOneNewTimer() async {
        let f = SchedulerFixture()
        await f.boot()
        await f.scheduler.start()
        let starts = await f.watcher.starts
        #expect(starts == 1)
        await f.scheduler.stop()
        f.clock.advance(100)
        let before = await f.client.fetches
        #expect(before == 0)
        await f.scheduler.start()
        #expect(await syncEventually { f.clock.deadlines.contains(103) })
        f.clock.advance(3)
        #expect(await syncEventually { await f.cache.writes.count == 1 })
        let restarts = await f.watcher.starts
        #expect(restarts == 2)
        await f.scheduler.stop()
    }

    @Test func cancellationKeepsMutexUntilNonCooperativeClientReturns() async {
        let client = SchedulerClient()
        await client.holdFetch()
        let f = SchedulerFixture(client: client)
        let first = Task { await f.scheduler.synchronizeManually() }
        #expect(await syncEventually { await client.fetches == 1 })
        await f.scheduler.stop()
        let second = Task { await f.scheduler.synchronizeManually() }
        #expect(await syncEventually { f.logger.events.contains(.manualJoinedInFlight) })
        let count = await client.fetches
        #expect(count == 1)
        await client.releaseFetch()
        let a = await first.value
        let b = await second.value
        #expect(a.activity == .finished(.cancelled))
        #expect(a.sequence == b.sequence)
        let writes = await f.cache.writes.count
        #expect(writes == 0)
    }

    @Test func rolledBackWallClockDoesNotBlockAutomaticSyncForever() async {
        let f = SchedulerFixture(cachedAt: Fixture.date.addingTimeInterval(3600))
        await f.advanceToStartupCompletion()
        let writes = await f.cache.writes.count
        #expect(writes == 1)
        await f.scheduler.stop()
    }

    @Test func missingClientReportsUnavailableWithoutNetwork() async {
        let probe = SchedulerProbe()
        let scheduler = SyncScheduler(cache: MemoryAcademicCache(), service: nil, probe: probe,
                                      clock: ManualSyncClock(), logger: RecordingSyncLogger())
        let update = await scheduler.synchronizeManually()
        #expect(update.activity == .finished(.unavailable))
        let calls = await probe.calls
        #expect(calls == 0)
    }
}
