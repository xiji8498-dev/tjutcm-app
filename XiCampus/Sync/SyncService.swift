import Foundation

/// The future live client must return a complete snapshot or throw. No fake login.
public protocol AcademicSyncing: Sendable {
    func fetch(for scope: CacheScope) async throws -> AcademicData
    func relogin(for scope: CacheScope) async throws
}

public enum AcademicSyncError: Error, Equatable {
    case sessionExpired
    case loginRequired
}

public extension AcademicSyncing {
    /// A live client must implement authentication; an absent implementation
    /// reports that the user needs to log in rather than pretending success.
    func relogin(for scope: CacheScope) async throws { throw AcademicSyncError.loginRequired }
}

public protocol SyncPerforming: Sendable {
    func synchronize() async throws -> AcademicSnapshot
}

public struct SyncService: SyncPerforming {
    private let client: any AcademicSyncing
    private let cache: any AcademicCaching
    private let now: @Sendable () -> Date
    private let logger: any SyncLogging

    public init(client: any AcademicSyncing, cache: any AcademicCaching,
                now: @escaping @Sendable () -> Date = { Date() }, logger: any SyncLogging = SyncLogger()) {
        self.client = client
        self.cache = cache
        self.now = now
        self.logger = logger
    }

    public func synchronize() async throws -> AcademicSnapshot {
        try Task.checkCancellation()
        let data: AcademicData
        do {
            data = try await client.fetch(for: cache.scope)
        } catch AcademicSyncError.sessionExpired {
            try Task.checkCancellation()
            logger.record(.reloginAttempt)
            do {
                try await client.relogin(for: cache.scope)
            } catch {
                try Task.checkCancellation()
                throw AcademicSyncError.loginRequired
            }
            try Task.checkCancellation()
            do {
                data = try await client.fetch(for: cache.scope)
            } catch AcademicSyncError.sessionExpired {
                throw AcademicSyncError.loginRequired
            }
        }
        try Task.checkCancellation()
        let snapshot = AcademicSnapshot(data: data, lastSyncAt: now(), scope: cache.scope)
        // Success is published only after durable cache commit succeeds.
        try await cache.save(snapshot)
        return snapshot
    }
}
