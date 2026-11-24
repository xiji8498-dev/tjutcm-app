import Foundation

/// The future live client must return a complete snapshot or throw. No fake login.
public protocol AcademicSyncing: Sendable {
    func fetch(for scope: CacheScope) async throws -> AcademicData
}

public struct SyncService: Sendable {
    private let client: any AcademicSyncing
    private let cache: CacheStore
    private let now: @Sendable () -> Date

    public init(client: any AcademicSyncing, cache: CacheStore,
                now: @escaping @Sendable () -> Date = { Date() }) {
        self.client = client
        self.cache = cache
        self.now = now
    }

    public func synchronize() async throws -> AcademicSnapshot {
        let data = try await client.fetch(for: cache.scope)
        try Task.checkCancellation()
        let snapshot = AcademicSnapshot(data: data, lastSyncAt: now(), scope: cache.scope)
        // Success is published only after durable cache commit succeeds.
        try await cache.save(snapshot)
        return snapshot
    }
}
