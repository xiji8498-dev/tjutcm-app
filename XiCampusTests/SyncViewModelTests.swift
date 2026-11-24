import Foundation
import Testing
@testable import XiCampusCore

@MainActor
final class SyncViewModelTests {
    @Test func returningFromVPNAppChecksAgainWithoutNetworkEventOrRestart() async {
        let f = SchedulerFixture(probe: SchedulerProbe([false, true]))
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler)
        await model.start()
        #expect(await syncEventually { f.clock.deadlines.contains(3) })
        f.clock.advance(3)
        #expect(await syncEventually { f.logger.events.contains(.automaticOffline) })
        f.clock.advance(10)
        // macOS can keep the scene inactive rather than backgrounded while TopSAP is open.
        await model.resume()
        #expect(await syncEventually { @MainActor in model.state == .upToDate })
        let starts = await f.watcher.starts
        let latest = await f.scheduler.latest
        #expect(starts == 1)
        #expect(latest?.trigger == .foreground)
        await model.stop()
    }
    func makeModel(cache: CacheStore, service: SyncService? = nil) -> SyncViewModel {
        SyncViewModel(cache: cache, service: service, probe: SchedulerProbe(),
                      clock: ManualSyncClock(), logger: RecordingSyncLogger())
    }
    @Test func testStartupDisplaysCacheWithoutCallingNetwork() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        try await fixture.cache.save(fixture.old)
        let client = StubClient(.failure(.network))
        let model = makeModel(cache: fixture.cache, service: SyncService(client: client, cache: fixture.cache))
        await model.start()
        #expect(model.snapshot == fixture.old)
        #expect(model.state == .cached)
        #expect(model.didLoadCache)
        let calls = await client.calls
        #expect(calls == 0)
    }

    @Test func testStartupWithNoCacheShowsFirstUseWithoutNetwork() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        let client = StubClient(.failure(.network))
        let model = makeModel(cache: fixture.cache, service: SyncService(client: client, cache: fixture.cache))
        await model.start()
        #expect(model.snapshot == nil)
        #expect(model.state == .firstUse)
        let calls = await client.calls
        #expect(calls == 0)
    }

    @Test func testCorruptCacheDoesNotCrashStartup() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        let url = await fixture.cache.fileURL
        try Data("broken".utf8).write(to: url)
        let model = makeModel(cache: fixture.cache)
        await model.start()
        #expect(model.snapshot == nil)
        #expect(model.state == .firstUse)
        #expect(model.didLoadCache)
    }

    @Test func testFailedSyncKeepsDisplayedCache() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        try await fixture.cache.save(fixture.old)
        let model = makeModel(cache: fixture.cache,
                                  service: SyncService(client: StubClient(.failure(.network)), cache: fixture.cache))
        await model.start()
        await model.synchronize()
        #expect(model.snapshot == fixture.old)
        #expect(model.state == .failed)
    }

    @Test func testDiskFailureKeepsDisplayedCache() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        try await fixture.cache.save(fixture.old)
        let failing = CacheStore(scope: Fixture.scope, directory: fixture.root, writer: AtomicFileWriter { _, _ in
            throw SimulatedFailure.interrupted
        })
        let model = makeModel(cache: failing,
                                  service: SyncService(client: StubClient(.success(AcademicData())), cache: failing))
        await model.start()
        await model.synchronize()
        #expect(model.snapshot == fixture.old)
        #expect(model.state == .failed)
    }

    @Test func testSuccessRefreshesDisplayAfterCommit() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        let data = AcademicData(grades: [Grade(id: "1", courseName: "中药学", score: "95")])
        let model = makeModel(cache: fixture.cache,
                                  service: SyncService(client: StubClient(.success(data)), cache: fixture.cache,
                                                       now: { Fixture.date }))
        await model.start()
        await model.synchronize()
        #expect(model.snapshot?.data == data)
        #expect(model.state == .upToDate)
        let loaded = await fixture.cache.load()
        #expect(loaded == model.snapshot)
    }

    @Test func automaticFailureOnlyUpdatesStatusAndLogWithoutAlert() async {
        let f = SchedulerFixture(cachedAt: Fixture.date.addingTimeInterval(-21600),
                                 client: SchedulerClient([.failure(SimulatedFailure.network)]))
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler)
        await model.start()
        #expect(model.snapshot != nil)
        #expect(await syncEventually { f.clock.deadlines.contains(3) })
        f.clock.advance(3)
        #expect(await syncEventually { @MainActor in model.state == .failed })
        #expect(model.manualErrorMessage == nil)
        #expect(model.snapshot != nil)
        #expect(f.logger.events.contains(.automaticFailed))
        await model.stop()
    }

    @Test func manualOfflineUsesRequiredMessageAndKeepsCache() async {
        let f = SchedulerFixture(cachedAt: Fixture.date, probe: SchedulerProbe([false]))
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler)
        await model.start()
        let old = model.snapshot
        await model.synchronize()
        #expect(model.snapshot == old)
        #expect(model.state == .cached)
        #expect(model.manualErrorMessage == "当前无法连接教务系统，请连接校园网或学校 VPN 后重试")
        model.dismissManualError()
        #expect(model.manualErrorMessage == nil)
        await model.stop()
    }

    @Test func firstUseOfflineShowsFirstSyncInstructions() async {
        let f = SchedulerFixture(probe: SchedulerProbe([false]))
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler)
        await model.start()
        await model.synchronize()
        #expect(model.snapshot == nil)
        #expect(model.state == .firstUse)
        #expect(model.manualErrorMessage == SyncState.firstUse.message)
        await model.stop()
    }

    @Test func repeatedSessionExpiryShowsLoginPrompt() async {
        let client = SchedulerClient([.failure(AcademicSyncError.sessionExpired), .failure(AcademicSyncError.sessionExpired)])
        let f = SchedulerFixture(client: client)
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler)
        await model.start()
        await model.synchronize()
        #expect(model.state == .loginRequired)
        #expect(model.manualErrorMessage == "登录已失效，请重新登录")
        let relogins = await client.relogins
        #expect(relogins == 1)
        await model.stop()
    }

    @Test func suspendedSyncLeavesMainActorResponsiveAndRefreshesAfterCommit() async {
        let client = SchedulerClient()
        await client.holdFetch()
        let f = SchedulerFixture(client: client)
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler)
        await model.start()
        let manual = Task { await model.synchronize() }
        #expect(await syncEventually { await client.fetches == 1 })
        // This MainActor test continues while the fetch is suspended.
        #expect(model.state == .syncing)
        #expect(!model.canSynchronize)
        #expect(model.snapshot == nil)
        await client.releaseFetch()
        await manual.value
        #expect(model.state == .upToDate)
        let saved = await f.cache.load()
        #expect(model.snapshot == saved)
        for _ in 0..<100 { await Task.yield() }
        #expect(model.state == .upToDate) // An older queued "syncing" update cannot regress it.
        await model.stop()
    }

    @Test func resumeRestoresNetworkSubscriptionAndStartupTimer() async {
        let f = SchedulerFixture(cachedAt: Fixture.date)
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler)
        await model.start()
        await model.stop()
        f.clock.advance(21600)
        await model.resume()
        #expect(await syncEventually { f.clock.deadlines.contains(21603) })
        f.clock.advance(3)
        #expect(await syncEventually { @MainActor in model.state == .upToDate })
        let starts = await f.watcher.starts
        #expect(starts == 2)
        await model.stop()
    }

    @Test func automaticRepeatedSessionExpiryRequiresLoginWithoutAlert() async {
        let client = SchedulerClient([.failure(AcademicSyncError.sessionExpired), .failure(AcademicSyncError.sessionExpired)])
        let f = SchedulerFixture(cachedAt: Fixture.date.addingTimeInterval(-21600), client: client)
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler)
        await model.start()
        #expect(await syncEventually { f.clock.deadlines.contains(3) })
        f.clock.advance(3)
        #expect(await syncEventually { @MainActor in model.state == .loginRequired })
        #expect(model.manualErrorMessage == nil)
        #expect(model.snapshot != nil)
        #expect(f.logger.events.contains(.automaticLoginRequired))
        let relogins = await client.relogins
        #expect(relogins == 1)
        await model.stop()
    }
}
