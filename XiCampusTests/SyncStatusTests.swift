import Foundation
import Testing
@testable import XiCampusCore
import XiCampusConnectivity

struct SyncStatusTests {
    @Test func requiredStatusTitlesAndDetailedInstructionsAreSeparate() {
        #expect(SyncState.firstUse.title == "首次使用")
        #expect(SyncState.firstUse.message == "首次使用请连接校园网或 VPN 完成一次同步")
        #expect(SyncState.cached.title == "离线使用缓存")
        #expect(SyncState.syncing.title == "同步中")
        #expect(SyncState.upToDate.title == "已是最新")
        #expect(SyncState.failed.title == "同步失败")
        #expect(SyncState.loginRequired.message == "登录已失效，请重新登录")
    }

    @Test func lastUpdateUsesExactGregorianFormatInLocalTimeZone() throws {
        let date = try #require(ISO8601DateFormatter().date(from: "2026-11-24T01:05:09Z"))
        let taipei = try #require(TimeZone(identifier: "Asia/Taipei"))
        #expect(SyncStatusFormatter.lastUpdated(date, timeZone: taipei) == "上次更新：2026-11-24 09:05")
        #expect(SyncStatusFormatter.lastUpdated(date, timeZone: .gmt) == "上次更新：2026-11-24 01:05")
        #expect(SyncStatusFormatter.lastUpdated(nil) == "上次更新：尚未更新")
    }
}

actor CredentialPreparationStub: CredentialPreparing {
    private(set) var calls = 0
    private var failures = 0
    private var hold: Bool
    private var waiter: CheckedContinuation<Void, Never>?
    init(failures: Int = 0, hold: Bool = false) { self.failures = failures; self.hold = hold }
    func prepare() async throws {
        calls += 1
        if hold { await withCheckedContinuation { waiter = $0 } }
        if failures > 0 { failures -= 1; throw CredentialStoreError.keychain(-25308) }
    }
    func release() { hold = false; waiter?.resume(); waiter = nil }
}

@MainActor
struct Stage4ViewModelTests {
    @Test func configurationNoticeDoesNotHideCacheOrCreateAlert() async {
        let f = SchedulerFixture(cachedAt: Fixture.date)
        let notice = ConfigurationFileIssue.invalidFile.message
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler, configurationNotice: notice)
        await model.start()
        #expect(model.snapshot != nil)
        #expect(model.configurationNotice == notice)
        #expect(model.manualErrorMessage == nil)
        #expect(model.canSynchronize)
        await model.stop()
    }
    @Test func rapidManualClicksRunOnceAndButtonRecoversAfterSuccess() async {
        let client = SchedulerClient()
        await client.holdFetch()
        let f = SchedulerFixture(cachedAt: Fixture.date, client: client)
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler)
        await model.start()
        #expect(model.canSynchronize)
        let first = Task { await model.synchronize() }
        #expect(await syncEventually { await client.fetches == 1 })
        #expect(!model.canSynchronize)
        #expect(model.state.title == "同步中")
        await model.synchronize()
        #expect(await client.fetches == 1)
        await client.releaseFetch()
        await first.value
        #expect(model.state.title == "已是最新")
        #expect(model.canSynchronize)
        #expect(model.manualErrorMessage == nil)
        await model.stop()
    }

    @Test func manualFailureRetainsTimestampUsesRequiredMessageAndReenablesButton() async {
        let f = SchedulerFixture(cachedAt: Fixture.date,
            client: SchedulerClient([.failure(SimulatedFailure.network)]))
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler)
        await model.start()
        let before = model.snapshot
        await model.synchronize()
        #expect(model.state.title == "同步失败")
        #expect(model.snapshot == before)
        #expect(model.manualErrorMessage == "当前无法连接教务系统，请连接校园网或学校 VPN 后重试")
        #expect(model.canSynchronize)
        await model.stop()
    }

    @Test func automaticOfflineFirstUseShowsInstructionsWithoutAlert() async {
        let f = SchedulerFixture()
        let probe = HeldSchedulerProbe()
        let scheduler = SyncScheduler(cache: f.cache, service: SyncService(client: f.client, cache: f.cache),
            probe: probe, clock: f.clock, logger: f.logger)
        let model = SyncViewModel(cache: f.cache, scheduler: scheduler)
        await model.start()
        #expect(await syncEventually { f.clock.deadlines.contains(3) })
        f.clock.advance(3)
        #expect(await syncEventually { @MainActor in model.state == .syncing })
        #expect(await syncEventually { await probe.calls == 1 })
        await probe.release(false)
        #expect(await syncEventually { @MainActor in model.state == .firstUse })
        #expect(model.state.title == "首次使用")
        #expect(model.state.message == "首次使用请连接校园网或 VPN 完成一次同步")
        #expect(model.manualErrorMessage == nil)
        #expect(model.snapshot == nil)
        await model.stop()
    }

    @Test func cacheIsVisibleBeforeCredentialPreparationCompletesAndSyncIsGated() async {
        let f = SchedulerFixture(cachedAt: Fixture.date)
        let credentials = CredentialPreparationStub(hold: true)
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler, credentials: credentials)
        let startup = Task { await model.start() }
        #expect(await syncEventually { await credentials.calls == 1 })
        #expect(model.snapshot != nil)
        #expect(model.didLoadCache)
        #expect(!model.canSynchronize)
        await model.synchronize()
        #expect(await f.client.fetches == 0)
        #expect(await f.watcher.starts == 0)
        await credentials.release()
        await startup.value
        #expect(model.canSynchronize)
        #expect(await f.watcher.starts == 1)
        await model.stop()
    }

    @Test func lockedCredentialsKeepCacheWithoutPopupAndRetryOnResume() async {
        let f = SchedulerFixture(cachedAt: Fixture.date)
        let credentials = CredentialPreparationStub(failures: 1)
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler, credentials: credentials)
        await model.start()
        #expect(model.snapshot != nil)
        #expect(!model.canSynchronize)
        #expect(model.credentialNotice != nil)
        #expect(model.manualErrorMessage == nil)
        #expect(await f.watcher.starts == 0)
        await model.resume()
        #expect(model.credentialNotice == nil)
        #expect(model.canSynchronize)
        #expect(await credentials.calls == 2)
        await model.stop()
    }

    @Test func stoppingDuringMigrationDoesNotStartStaleNetworkTasks() async {
        let f = SchedulerFixture(cachedAt: Fixture.date)
        let credentials = CredentialPreparationStub(hold: true)
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler, credentials: credentials)
        let startup = Task { await model.start() }
        #expect(await syncEventually { await credentials.calls == 1 })
        await model.stop()
        await credentials.release()
        await startup.value
        #expect(await f.watcher.starts == 0)
        #expect(model.snapshot != nil)
        #expect(!model.canSynchronize)
        await model.resume()
        #expect(model.canSynchronize)
        #expect(await f.watcher.starts == 1)
        await model.stop()
    }

    @Test func sensitiveServerErrorsNeverReachLogsOrManualAlert() async {
        let marker = "TEST-ONLY-SECRET-DO-NOT-LOG"
        let error = NSError(domain: "password=\(marker); Cookie=\(marker); Token=\(marker)", code: 1)
        let client = SchedulerClient([.failure(error), .failure(error)])
        let f = SchedulerFixture(client: client)
        let model = SyncViewModel(cache: f.cache, scheduler: f.scheduler)
        await model.start()
        #expect(await syncEventually { f.clock.deadlines.contains(3) })
        f.clock.advance(3)
        #expect(await syncEventually { @MainActor in model.state == .failed })
        #expect(model.manualErrorMessage == nil)
        await model.synchronize()
        #expect(model.manualErrorMessage == "当前无法连接教务系统，请连接校园网或学校 VPN 后重试")
        #expect(!f.logger.events.map(\.rawValue).joined().contains(marker))
        #expect(!model.state.message.contains(marker))
        await model.stop()
    }
}
