import Foundation
import Testing
@testable import XiCampusCore

@Suite(.timeLimit(.minutes(1)))
struct ReloginTests {
    @Test func expiredSessionRelogsOnceThenCommits() async throws {
        let client = SchedulerClient([.failure(AcademicSyncError.sessionExpired), .success(AcademicData())])
        let cache = MemoryAcademicCache()
        let logger = RecordingSyncLogger()
        let service = SyncService(client: client, cache: cache, now: { Fixture.date }, logger: logger)
        let result = try await service.synchronize()
        let relogins = await client.relogins
        let fetches = await client.fetches
        let writes = await cache.writes
        #expect(relogins == 1)
        #expect(fetches == 2)
        #expect(writes == [result])
        #expect(logger.events == [.reloginAttempt])
    }

    @Test func secondSessionExpiryRequiresUserLoginAndKeepsCache() async {
        let old = AcademicSnapshot(data: AcademicData(), lastSyncAt: Fixture.date, scope: Fixture.scope)
        let cache = MemoryAcademicCache(snapshot: old)
        let client = SchedulerClient([.failure(AcademicSyncError.sessionExpired), .failure(AcademicSyncError.sessionExpired)])
        let service = SyncService(client: client, cache: cache, logger: RecordingSyncLogger())
        await #expect(throws: AcademicSyncError.loginRequired) { try await service.synchronize() }
        let relogins = await client.relogins
        let fetches = await client.fetches
        let saved = await cache.load()
        let writes = await cache.writes.count
        #expect(relogins == 1)
        #expect(fetches == 2)
        #expect(saved == old)
        #expect(writes == 0)
    }

    @Test func reloginFailureDoesNotFetchAgainOrWrite() async {
        let cache = MemoryAcademicCache()
        let client = SchedulerClient([.failure(AcademicSyncError.sessionExpired)], reloginFailure: SimulatedFailure.network)
        let service = SyncService(client: client, cache: cache, logger: RecordingSyncLogger())
        await #expect(throws: AcademicSyncError.loginRequired) { try await service.synchronize() }
        let fetches = await client.fetches
        let writes = await cache.writes.count
        #expect(fetches == 1)
        #expect(writes == 0)
    }

    @Test func unrelatedFailureDoesNotRelogin() async {
        let cache = MemoryAcademicCache()
        let client = SchedulerClient([.failure(SimulatedFailure.network)])
        await #expect(throws: (any Error).self) {
            try await SyncService(client: client, cache: cache, logger: RecordingSyncLogger()).synchronize()
        }
        let relogins = await client.relogins
        #expect(relogins == 0)
    }

    @Test func ordinaryFetchFailureAfterReloginDoesNotRetryAuthenticationAgain() async {
        let cache = MemoryAcademicCache()
        let client = SchedulerClient([.failure(AcademicSyncError.sessionExpired), .failure(SimulatedFailure.network)])
        await #expect(throws: (any Error).self) {
            try await SyncService(client: client, cache: cache, logger: RecordingSyncLogger()).synchronize()
        }
        let relogins = await client.relogins
        let fetches = await client.fetches
        #expect(relogins == 1)
        #expect(fetches == 2)
    }

    @Test func cancellationBeforeReloginDoesNotAuthenticateOrWrite() async {
        let cache = MemoryAcademicCache()
        let client = SchedulerClient([.failure(AcademicSyncError.sessionExpired)])
        await client.holdFetch()
        let task = Task {
            try await SyncService(client: client, cache: cache, logger: RecordingSyncLogger()).synchronize()
        }
        #expect(await syncEventually { await client.fetches == 1 })
        task.cancel()
        await client.releaseFetch()
        await #expect(throws: CancellationError.self) { try await task.value }
        let relogins = await client.relogins
        let writes = await cache.writes.count
        #expect(relogins == 0)
        #expect(writes == 0)
    }

    @Test func missingReloginImplementationRequiresLogin() async {
        struct MissingLogin: AcademicSyncing {
            func fetch(for scope: CacheScope) async throws -> AcademicData { throw AcademicSyncError.sessionExpired }
        }
        await #expect(throws: AcademicSyncError.loginRequired) {
            try await SyncService(client: MissingLogin(), cache: MemoryAcademicCache(), logger: RecordingSyncLogger()).synchronize()
        }
    }
}
