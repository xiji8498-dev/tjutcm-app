import Foundation
import Testing
@testable import XiCampusCore

@MainActor
final class SyncViewModelTests {
    @Test func testStartupDisplaysCacheWithoutCallingNetwork() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        try await fixture.cache.save(fixture.old)
        let client = StubClient(.failure(.network))
        let model = SyncViewModel(cache: fixture.cache, service: SyncService(client: client, cache: fixture.cache))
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
        let model = SyncViewModel(cache: fixture.cache, service: SyncService(client: client, cache: fixture.cache))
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
        let model = SyncViewModel(cache: fixture.cache)
        await model.start()
        #expect(model.snapshot == nil)
        #expect(model.state == .firstUse)
        #expect(model.didLoadCache)
    }

    @Test func testFailedSyncKeepsDisplayedCache() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        try await fixture.cache.save(fixture.old)
        let model = SyncViewModel(cache: fixture.cache,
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
        let model = SyncViewModel(cache: failing,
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
        let model = SyncViewModel(cache: fixture.cache,
                                  service: SyncService(client: StubClient(.success(data)), cache: fixture.cache,
                                                       now: { Fixture.date }))
        await model.start()
        await model.synchronize()
        #expect(model.snapshot?.data == data)
        #expect(model.state == .upToDate)
        let loaded = await fixture.cache.load()
        #expect(loaded == model.snapshot)
    }
}
