import Foundation
import Testing
@testable import XiCampusCore

final class CacheStoreTests: @unchecked Sendable {
    private var directories: [URL] = []

    deinit {
        for url in directories { try? FileManager.default.removeItem(at: url) }
    }

    let scope = CacheScope(accountID: "student/001", semesterID: "2026-2027-1")

    func directory() throws -> URL {
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try FileManager.default.createDirectory(at: url, withIntermediateDirectories: true)
        directories.append(url)
        return url
    }

    func snapshot(_ name: String = "中医基础理论", version: Int = 1) -> AcademicSnapshot {
        AcademicSnapshot(
            data: AcademicData(
                courses: [Course(id: "course-1", name: name, time: "周一 1-2 节", location: "教学楼 101")],
                exams: [Exam(id: "exam-1", courseName: name, time: "2026-12-20 09:00", location: "教学楼 202")],
                grades: [Grade(id: "grade-1", courseName: name, score: "90")]
            ),
            lastSyncAt: Date(timeIntervalSince1970: 1_795_507_200), scope: scope, schemaVersion: version
        )
    }

    @Test func testMissingCacheReturnsNil() async throws {
        let cache = CacheStore(scope: scope, directory: try directory())
        let loaded = await cache.load()
        #expect(loaded == nil)
    }

    @Test func testRoundTripPersistsAllDataAndMetadataAcrossInstances() async throws {
        let root = try directory()
        let cache = CacheStore(scope: scope, directory: root)
        let expected = snapshot()
        try await cache.save(expected)
        let reopened = CacheStore(scope: scope, directory: root)
        let loaded = await reopened.load()
        #expect(loaded == expected)
        let file = await cache.fileURL
        let json = try #require(JSONSerialization.jsonObject(with: Data(contentsOf: file)) as? [String: Any])
        #expect(json["last_sync_at"] != nil)
        #expect(json["schema_version"] as? Int == 1)
        let savedScope = try #require(json["scope"] as? [String: String])
        #expect(savedScope["semesterID"] == scope.semesterID)
    }

    @Test func testSuccessfulAtomicReplacementLeavesNoTemporaryFile() async throws {
        let root = try directory()
        let cache = CacheStore(scope: scope, directory: root)
        try await cache.save(snapshot("旧数据"))
        try await cache.save(snapshot("新数据"))
        let loaded = await cache.load()
        #expect(loaded == snapshot("新数据"))
        #expect(try FileManager.default.contentsOfDirectory(atPath: root.path).count == 1)
    }

    @Test func testOldFileRemainsVisibleUntilCommitThenWholeNewFileAppears() throws {
        let root = try directory()
        let destination = root.appendingPathComponent("snapshot.json")
        let old = Data("old-complete-snapshot".utf8)
        let new = Data(repeating: 42, count: 65_536)
        try old.write(to: destination)
        let writer = AtomicFileWriter { stage, temporary in
            let visible = try Data(contentsOf: destination)
            #expect(visible == old)
            if case .beforeCommit = stage {
                let prepared = try Data(contentsOf: temporary)
                #expect(prepared == new)
                #expect(temporary.deletingLastPathComponent() == destination.deletingLastPathComponent())
            }
        }
        try writer.write(new, to: destination)
        #expect(try Data(contentsOf: destination) == new)
    }

    @Test func testInterruptedHalfWritePreservesOriginalBytesAndTimestamp() async throws {
        let root = try directory()
        let cache = CacheStore(scope: scope, directory: root)
        try await cache.save(snapshot("旧数据"))
        let url = await cache.fileURL
        let before = try Data(contentsOf: url)
        let interrupted = CacheStore(scope: scope, directory: root, writer: AtomicFileWriter { stage, _ in
            if case .afterFirstChunk = stage { throw SimulatedFailure.interrupted }
        })
        do {
            try await interrupted.save(snapshot("新数据"))
            Issue.record("Interrupted write must throw")
        } catch SimulatedFailure.interrupted { }
        #expect(try Data(contentsOf: url) == before)
        let loaded = await cache.load()
        #expect(loaded == snapshot("旧数据"))
        #expect(try FileManager.default.contentsOfDirectory(atPath: root.path).count == 1)
    }

    @Test func testFailureImmediatelyBeforeRenameKeepsOriginal() async throws {
        let root = try directory()
        let cache = CacheStore(scope: scope, directory: root)
        try await cache.save(snapshot("旧数据"))
        let interrupted = CacheStore(scope: scope, directory: root, writer: AtomicFileWriter { stage, _ in
            if case .beforeCommit = stage { throw SimulatedFailure.interrupted }
        })
        do {
            try await interrupted.save(snapshot("新数据"))
            Issue.record("Commit must not succeed")
        } catch SimulatedFailure.interrupted { }
        let loaded = await cache.load()
        #expect(loaded == snapshot("旧数据"))
    }

    @Test func testFailedFirstWriteLeavesNoCache() async throws {
        let cache = CacheStore(scope: scope, directory: try directory(), writer: AtomicFileWriter { _, _ in
            throw SimulatedFailure.interrupted
        })
        do {
            try await cache.save(snapshot())
            Issue.record("Write must fail")
        } catch SimulatedFailure.interrupted { }
        let loaded = await cache.load()
        #expect(loaded == nil)
    }

    @Test func testOrphanFromProcessInterruptionIsNeverLoaded() async throws {
        let root = try directory()
        let cache = CacheStore(scope: scope, directory: root)
        try await cache.save(snapshot("旧数据"))
        try Data("{half-written".utf8).write(to: root.appendingPathComponent(".interrupted.tmp"))
        let reopened = CacheStore(scope: scope, directory: root)
        let loaded = await reopened.load()
        #expect(loaded == snapshot("旧数据"))
    }

    @Test func testMalformedFileIsBackedUpExactlyOnceAndCanRecover() async throws {
        let root = try directory()
        let cache = CacheStore(scope: scope, directory: root)
        let url = await cache.fileURL
        let corrupt = Data("{invalid json".utf8)
        try corrupt.write(to: url)
        let loaded = await cache.load()
        #expect(loaded == nil)
        #expect(!(FileManager.default.fileExists(atPath: url.path)))
        let backups = try FileManager.default.contentsOfDirectory(at: root, includingPropertiesForKeys: nil)
        #expect(backups.count == 1)
        #expect(try #require(backups.first).lastPathComponent.contains(".corrupt-"))
        #expect(try Data(contentsOf: #require(backups.first)) == corrupt)
        let retry = await cache.load()
        #expect(retry == nil)
        try await cache.save(snapshot())
        let recovered = await cache.load()
        #expect(recovered == snapshot())
        #expect(try FileManager.default.contentsOfDirectory(atPath: root.path).count == 2)
    }

    @Test func testDecodableButWrongScopeIsBackedUp() async throws {
        let root = try directory()
        let cache = CacheStore(scope: scope, directory: root)
        let other = CacheStore(scope: CacheScope(accountID: "other", semesterID: scope.semesterID), directory: root)
        try await cache.save(snapshot())
        let source = await cache.fileURL
        let target = await other.fileURL
        try FileManager.default.copyItem(at: source, to: target)
        let loaded = await other.load()
        #expect(loaded == nil)
        #expect(!(FileManager.default.fileExists(atPath: target.path)))
    }

    @Test func testUnsupportedSchemaIsPreservedWithoutCrashing() async throws {
        let root = try directory()
        let cache = CacheStore(scope: scope, directory: root)
        let file = await cache.fileURL
        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .millisecondsSince1970
        let future = try encoder.encode(snapshot(version: 99))
        try future.write(to: file)
        let loaded = await cache.load()
        #expect(loaded == nil)
        #expect(try Data(contentsOf: file) == future)
    }

    @Test func testAccountAndSemesterIsolationAndPathSafety() async throws {
        let root = try directory()
        let cache = CacheStore(scope: scope, directory: root)
        try await cache.save(snapshot())
        for otherScope in [CacheScope(accountID: "other", semesterID: scope.semesterID),
                           CacheScope(accountID: scope.accountID, semesterID: "2026-2027-2")] {
            let other = CacheStore(scope: otherScope, directory: root)
            let loaded = await other.load()
            #expect(loaded == nil)
        }
        let file = await cache.fileURL
        #expect(file.deletingLastPathComponent().path == root.path)
    }

    @Test func testInvalidSnapshotCannotOverwriteGoodCache() async throws {
        let cache = CacheStore(scope: scope, directory: try directory())
        try await cache.save(snapshot())
        do {
            try await cache.save(snapshot(version: 99))
            Issue.record("Unsupported schema must not be saved")
        } catch CacheError.invalidSnapshot { }
        let loaded = await cache.load()
        #expect(loaded == snapshot())
    }

    @Test func testFractionalSuccessTimestampSurvivesRoundTrip() async throws {
        let cache = CacheStore(scope: scope, directory: try directory())
        let date = Date(timeIntervalSince1970: 1_795_507_200.125)
        let expected = AcademicSnapshot(data: AcademicData(), lastSyncAt: date, scope: scope)
        try await cache.save(expected)
        let loaded = await cache.load()
        #expect(loaded == expected)
    }

    @Test func testFutureSchemaCannotBeOverwrittenByOlderApp() async throws {
        let cache = CacheStore(scope: scope, directory: try directory())
        let file = await cache.fileURL
        let encoder = JSONEncoder()
        encoder.dateEncodingStrategy = .millisecondsSince1970
        let future = try encoder.encode(snapshot(version: 99))
        try future.write(to: file)
        do {
            try await cache.save(snapshot())
            Issue.record("Future schema must be retained")
        } catch CacheError.unsupportedExistingSchema { }
        #expect(try Data(contentsOf: file) == future)
    }

    @Test func testFailedBackupPreservesDamagedOriginalAndBlocksOverwrite() async throws {
        let root = try directory()
        let cache = CacheStore(scope: scope, directory: root)
        let file = await cache.fileURL
        let damaged = Data("damaged".utf8)
        try damaged.write(to: file)
        try FileManager.default.setAttributes([.posixPermissions: 0o500], ofItemAtPath: root.path)
        defer { try? FileManager.default.setAttributes([.posixPermissions: 0o700], ofItemAtPath: root.path) }
        let loaded = await cache.load()
        #expect(loaded == nil)
        #expect(try Data(contentsOf: file) == damaged)
        do {
            try await cache.save(snapshot())
            Issue.record("Cannot overwrite damaged cache when backup fails")
        } catch CacheError.damagedCacheCouldNotBeBackedUp { }
        #expect(try Data(contentsOf: file) == damaged)
    }

    @Test func testActualRenameFailurePreservesDestination() throws {
        let root = try directory()
        let destination = root.appendingPathComponent("existing-directory", isDirectory: true)
        try FileManager.default.createDirectory(at: destination, withIntermediateDirectories: true)
        let marker = destination.appendingPathComponent("keep.txt")
        try Data("keep".utf8).write(to: marker)
        #expect(throws: (any Error).self) { try AtomicFileWriter().write(Data("new".utf8), to: destination) }
        #expect(try String(contentsOf: marker, encoding: .utf8) == "keep")
        #expect(try FileManager.default.contentsOfDirectory(atPath: root.path) == ["existing-directory"])
    }

    @Test func testConcurrentReadersOnlySeeWholeOldOrNewSnapshot() async throws {
        let root = try directory()
        let writer = CacheStore(scope: scope, directory: root)
        let reader = CacheStore(scope: scope, directory: root)
        let old = snapshot("旧数据")
        let new = snapshot("新数据")
        try await writer.save(old)
        try await withThrowingTaskGroup(of: Void.self) { group in
            group.addTask {
                for _ in 0..<40 { try await writer.save(new); try await writer.save(old) }
            }
            group.addTask {
                for _ in 0..<160 {
                    let loaded = await reader.load()
                    #expect(loaded == old || loaded == new)
                }
            }
            try await group.waitForAll()
        }
    }
}

enum SimulatedFailure: Error { case interrupted, network }
