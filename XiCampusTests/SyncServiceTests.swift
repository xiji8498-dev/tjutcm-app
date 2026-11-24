import Foundation
import Testing
@testable import XiCampusCore

actor StubClient: AcademicSyncing {
    private(set) var calls = 0
    let result: Result<AcademicData, SimulatedFailure>

    init(_ result: Result<AcademicData, SimulatedFailure>) { self.result = result }

    func fetch(for scope: CacheScope) async throws -> AcademicData {
        calls += 1
        return try result.get()
    }
}

final class SyncServiceTests: @unchecked Sendable {
    @Test func testSuccessCommitsCompleteDataAndSuccessTime() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        let data = AcademicData(courses: [Course(id: "1", name: "课程", time: "周一", location: "101")])
        let client = StubClient(.success(data))
        let service = SyncService(client: client, cache: fixture.cache, now: { Fixture.date })
        let result = try await service.synchronize()
        let loaded = await fixture.cache.load()
        #expect(loaded == result)
        #expect(result.data == data)
        #expect(result.lastSyncAt == Fixture.date)
    }

    @Test func testSyncFailureNeverTouchesCacheBytesOrSuccessTime() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        try await fixture.cache.save(fixture.old)
        let file = await fixture.cache.fileURL
        let bytes = try Data(contentsOf: file)
        let modified = try FileManager.default.attributesOfItem(atPath: file.path)[.modificationDate] as? Date
        let service = SyncService(client: StubClient(.failure(.network)), cache: fixture.cache)
        do {
            _ = try await service.synchronize()
            Issue.record("Fetch must fail")
        } catch SimulatedFailure.network { }
        #expect(try Data(contentsOf: file) == bytes)
        #expect(try FileManager.default.attributesOfItem(atPath: file.path)[.modificationDate] as? Date == modified)
        let loaded = await fixture.cache.load()
        #expect(loaded == fixture.old)
    }

    @Test func testFailedFirstSyncDoesNotCreateCache() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        do {
            _ = try await SyncService(client: StubClient(.failure(.network)), cache: fixture.cache).synchronize()
            Issue.record("Fetch must fail")
        } catch SimulatedFailure.network { }
        let files = try FileManager.default.contentsOfDirectory(atPath: fixture.root.path)
        #expect(files.isEmpty)
    }

    @Test func testDiskFailureIsNotReportedAsSyncSuccess() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        try await fixture.cache.save(fixture.old)
        let cache = CacheStore(scope: Fixture.scope, directory: fixture.root, writer: AtomicFileWriter { _, _ in
            throw SimulatedFailure.interrupted
        })
        let service = SyncService(client: StubClient(.success(AcademicData())), cache: cache)
        do {
            _ = try await service.synchronize()
            Issue.record("Disk failure must propagate")
        } catch SimulatedFailure.interrupted { }
        let loaded = await fixture.cache.load()
        #expect(loaded == fixture.old)
    }

    @Test func testCancelledSyncDoesNotCommit() async throws {
        let fixture = try Fixture()
        defer { fixture.remove() }
        try await fixture.cache.save(fixture.old)
        let task = Task {
            withUnsafeCurrentTask { $0?.cancel() }
            return try await SyncService(client: StubClient(.success(AcademicData())), cache: fixture.cache).synchronize()
        }
        do { _ = try await task.value; Issue.record("Cancelled task must not commit") }
        catch is CancellationError { }
        let loaded = await fixture.cache.load()
        #expect(loaded == fixture.old)
    }
}

struct Fixture: Sendable {
    static let scope = CacheScope(accountID: "student", semesterID: "2026-2027-1")
    static let date = Date(timeIntervalSince1970: 1_795_507_200)
    let root: URL
    let cache: CacheStore
    var old: AcademicSnapshot { AcademicSnapshot(data: AcademicData(), lastSyncAt: Self.date, scope: Self.scope) }

    init() throws {
        root = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try FileManager.default.createDirectory(at: root, withIntermediateDirectories: true)
        cache = CacheStore(scope: Self.scope, directory: root)
    }

    func remove() { try? FileManager.default.removeItem(at: root) }
}
