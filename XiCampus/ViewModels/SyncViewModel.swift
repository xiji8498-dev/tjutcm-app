import Combine
import Foundation

@MainActor
public final class SyncViewModel: ObservableObject {
    @Published public private(set) var snapshot: AcademicSnapshot?
    @Published public private(set) var state: SyncState = .firstUse
    @Published public private(set) var didLoadCache = false
    private let cache: CacheStore
    private let service: SyncService?
    private var isLoadingCache = false

    public var canSynchronize: Bool { service != nil && didLoadCache && state != .syncing }

    public init(cache: CacheStore, service: SyncService? = nil) {
        self.cache = cache
        self.service = service
    }

    /// Startup does no network work. Cache IO runs on CacheStore's actor.
    public func start() async {
        guard !didLoadCache, !isLoadingCache else { return }
        isLoadingCache = true
        defer { isLoadingCache = false }
        snapshot = await cache.load()
        state = snapshot == nil ? .firstUse : .cached
        didLoadCache = true
    }

    public func synchronize() async {
        guard canSynchronize, let service else { return }
        state = .syncing
        do {
            snapshot = try await service.synchronize()
            state = .upToDate
        } catch {
            state = .failed
        }
    }
}
