import Foundation

public protocol SyncClock: Sendable {
    func now() -> Date
    func uptime() -> TimeInterval
    func sleep(until uptime: TimeInterval) async throws
}

public struct SystemSyncClock: SyncClock {
    public init() {}
    public func now() -> Date { Date() }
    public func uptime() -> TimeInterval { ProcessInfo.processInfo.systemUptime }
    public func sleep(until deadline: TimeInterval) async throws {
        try Task.checkCancellation()
        let remaining = deadline - uptime()
        if remaining > 0 { try await Task.sleep(for: .seconds(remaining)) }
        try Task.checkCancellation()
    }
}
