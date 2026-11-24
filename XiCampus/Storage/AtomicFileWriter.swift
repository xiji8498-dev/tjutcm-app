import Darwin
import Foundation

protocol AtomicFileWriting: Sendable {
    func write(_ data: Data, to destination: URL) throws
}

/// The destination is never opened for writing. Commit is a same-directory rename.
struct AtomicFileWriter: AtomicFileWriting {
    enum Checkpoint: Sendable { case afterFirstChunk, beforeCommit }
    var checkpoint: @Sendable (Checkpoint, URL) throws -> Void = { _, _ in }

    func write(_ data: Data, to destination: URL) throws {
        let manager = FileManager.default
        let directory = destination.deletingLastPathComponent()
        try manager.createDirectory(at: directory, withIntermediateDirectories: true)
        let temporary = directory.appendingPathComponent(".\(UUID().uuidString).tmp")
        // A caught failure removes only this write's temporary file. A process killed
        // before rename can leave an orphan; readers never consider .tmp files.
        defer { try? manager.removeItem(at: temporary) }
        var options: Data.WritingOptions = [.withoutOverwriting]
        #if os(iOS)
        options.insert(.completeFileProtectionUntilFirstUserAuthentication)
        #endif
        try Data().write(to: temporary, options: options)
        let handle = try FileHandle(forWritingTo: temporary)
        do {
            let split = max(1, data.count / 2)
            try handle.write(contentsOf: data.prefix(split))
            try checkpoint(.afterFirstChunk, temporary)
            try Task.checkCancellation()
            try handle.write(contentsOf: data.dropFirst(split))
            try handle.synchronize()
            try handle.close()
        } catch {
            try? handle.close()
            throw error
        }
        try checkpoint(.beforeCommit, temporary)
        try Task.checkCancellation()
        // POSIX rename atomically replaces an existing file on this filesystem.
        let result = temporary.withUnsafeFileSystemRepresentation { source in
            destination.withUnsafeFileSystemRepresentation { target in
                Darwin.rename(source!, target!)
            }
        }
        guard result == 0 else { throw POSIXError(POSIXErrorCode(rawValue: errno) ?? .EIO) }
    }
}
