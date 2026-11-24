#if canImport(OSLog)
import OSLog
#endif

/// Only fixed categories enter the log. Never accept a raw server error,
/// account, URL query, response body, password, Cookie or Token.
public enum SyncLogEvent: String, Sendable {
    case automaticStarted, automaticSucceeded, automaticOffline, automaticFailed
    case automaticLoginRequired, automaticUnavailable, reloginAttempt
    case automaticThrottled
    case manualJoinedInFlight
    case credentialMigrationSucceeded, credentialPreparationFailed
}

public protocol SyncLogging: Sendable {
    func record(_ event: SyncLogEvent)
}

public struct SyncLogger: SyncLogging {
    public init() {}
    public func record(_ event: SyncLogEvent) {
        #if canImport(OSLog)
        let logger = Logger(subsystem: "com.xicampus.app", category: "Sync")
        logger.info("\(event.rawValue, privacy: .public)")
        #else
        print(event.rawValue)
        #endif
    }
}
