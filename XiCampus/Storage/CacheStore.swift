import CryptoKit
import Foundation

public enum CacheError: Error {
    case invalidSnapshot
    case damagedCacheCouldNotBeBackedUp
    case unsupportedExistingSchema
}

public actor CacheStore: AcademicCaching {
    public nonisolated let scope: CacheScope
    let fileURL: URL
    private let writer: any AtomicFileWriting

    public init(scope: CacheScope, directory: URL? = nil) {
        self.init(scope: scope, directory: directory, writer: AtomicFileWriter())
    }

    init(scope: CacheScope, directory: URL?, writer: any AtomicFileWriting) {
        self.scope = scope
        let root = directory ?? FileManager.default.urls(for: .applicationSupportDirectory,
                                                       in: .userDomainMask)[0]
            .appendingPathComponent("XiCampus", isDirectory: true)
            .appendingPathComponent("AcademicCache", isDirectory: true)
        // Length-safe, stable and path-safe, including account IDs containing '/'.
        let identity = Data("\(scope.accountID.utf8.count):\(scope.accountID)\(scope.semesterID)".utf8)
        let name = SHA256.hash(data: identity).map { String(format: "%02x", $0) }.joined()
        self.fileURL = root.appendingPathComponent(name).appendingPathExtension("json")
        self.writer = writer
    }

    /// Missing, unreadable, unsupported and damaged caches all leave startup usable.
    /// Unreadable files and future schemas are preserved for a later retry/upgrade.
    public func load() -> AcademicSnapshot? {
        guard let bytes = try? Data(contentsOf: fileURL) else { return nil }
        guard let snapshot = try? Self.decoder().decode(AcademicSnapshot.self, from: bytes) else {
            _ = backupDamagedFile()
            return nil
        }
        guard snapshot.schemaVersion == AcademicSnapshot.currentSchemaVersion else { return nil }
        guard isValid(snapshot) else {
            _ = backupDamagedFile()
            return nil
        }
        return snapshot
    }

    public func save(_ snapshot: AcademicSnapshot) throws {
        guard isValid(snapshot), snapshot.schemaVersion == AcademicSnapshot.currentSchemaVersion else {
            throw CacheError.invalidSnapshot
        }
        try Task.checkCancellation()
        // Preserve malformed data even when synchronization is the first operation.
        if FileManager.default.fileExists(atPath: fileURL.path) {
            let bytes = try Data(contentsOf: fileURL)
            let existing = try? Self.decoder().decode(AcademicSnapshot.self, from: bytes)
            if let existing, existing.schemaVersion != AcademicSnapshot.currentSchemaVersion {
                throw CacheError.unsupportedExistingSchema
            }
            let damaged = existing.map { !isValid($0) } ?? true
            if damaged, !backupDamagedFile() {
                throw CacheError.damagedCacheCouldNotBeBackedUp
            }
        }
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.sortedKeys]
        encoder.dateEncodingStrategy = .millisecondsSince1970
        let bytes = try encoder.encode(snapshot)
        try Task.checkCancellation()
        try writer.write(bytes, to: fileURL)
    }

    private func isValid(_ snapshot: AcademicSnapshot) -> Bool {
        snapshot.scope == scope && !scope.accountID.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
            && !scope.semesterID.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty
            && snapshot.lastSyncAt.timeIntervalSince1970.isFinite
    }

    private func backupDamagedFile() -> Bool {
        let backup = fileURL.deletingLastPathComponent()
            .appendingPathComponent("\(fileURL.lastPathComponent).corrupt-\(UUID().uuidString)")
        do {
            try FileManager.default.moveItem(at: fileURL, to: backup)
            return true
        } catch {
            // Do not delete the original when backup is unavailable.
            return false
        }
    }

    private static func decoder() -> JSONDecoder {
        let decoder = JSONDecoder()
        decoder.dateDecodingStrategy = .millisecondsSince1970
        return decoder
    }
}
