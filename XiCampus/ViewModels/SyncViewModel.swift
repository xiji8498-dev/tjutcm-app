import Combine
import Foundation
import XiCampusConnectivity

@MainActor
public final class SyncViewModel: ObservableObject {
    @Published public private(set) var snapshot: AcademicSnapshot?
    @Published public private(set) var state: SyncState = .firstUse
    @Published public private(set) var didLoadCache = false
    @Published public private(set) var manualErrorMessage: String?
    @Published public private(set) var credentialNotice: String?
    public let configurationNotice: String?
    @Published private var credentialsReady: Bool
    private let cache: any AcademicCaching
    private let scheduler: SyncScheduler
    private let credentials: (any CredentialPreparing)?
    private var isLoadingCache = false
    @Published private var manualInProgress = false
    private var lifecycleGeneration = 0
    private var lastSequence: UInt64 = 0
    private var observationTask: Task<Void, Never>?
    private var activationToken: Int?

    public var canSynchronize: Bool {
        scheduler.isConfigured && didLoadCache && credentialsReady && state != .syncing && !manualInProgress
    }

    public init(cache: any AcademicCaching, scheduler: SyncScheduler,
                credentials: (any CredentialPreparing)? = nil, configurationNotice: String? = nil) {
        self.cache = cache
        self.scheduler = scheduler
        self.credentials = credentials
        self.configurationNotice = configurationNotice
        credentialsReady = credentials == nil
    }

    public convenience init(cache: any AcademicCaching, service: SyncService? = nil,
                            configuration: SyncConfiguration = .init(),
                            probe: (any ReachabilityChecking)? = nil,
                            watcher: (any NetworkWatching)? = nil,
                            clock: any SyncClock = SystemSyncClock(), logger: any SyncLogging = SyncLogger()) {
        self.init(cache: cache, scheduler: SyncScheduler(configuration: configuration, cache: cache,
            service: service, probe: probe, watcher: watcher, clock: clock, logger: logger))
    }

    /// Publish the local snapshot before arming any network or startup work.
    public func start() async {
        guard !didLoadCache, !isLoadingCache else { return }
        let token = lifecycleGeneration
        isLoadingCache = true
        defer { isLoadingCache = false }
        snapshot = await cache.load()
        state = snapshot == nil ? .firstUse : .cached
        didLoadCache = true
        await activate(token: token)
    }

    public func resume() async {
        guard didLoadCache else { await start(); return }
        let token = lifecycleGeneration
        if let saved = await cache.load() { snapshot = saved }
        await activate(token: token)
        // A proprietary VPN can change routes without changing the Wi-Fi SSID
        // or generating a standard VPN-service event. Returning to the app checks again.
        if token == lifecycleGeneration { await scheduler.triggerAutomatically(.foreground) }
    }

    public func stop() async {
        lifecycleGeneration += 1
        observationTask?.cancel()
        observationTask = nil
        await scheduler.stop()
        if state == .syncing { state = snapshot == nil ? .firstUse : .cached }
    }

    private func activate(token: Int) async {
        guard token == lifecycleGeneration, activationToken != token else { return }
        activationToken = token
        defer { if activationToken == token { activationToken = nil } }
        if !credentialsReady {
            do {
                try await credentials?.prepare()
            } catch {
                guard token == lifecycleGeneration else { return }
                credentialNotice = "账号信息暂不可用，请解锁设备后重新打开应用；仍有问题请重新登录"
                return
            }
            guard token == lifecycleGeneration else { return }
            credentialsReady = true
            credentialNotice = nil
        }
        if observationTask == nil {
            let stream = await scheduler.subscribe()
            let task = Task { [weak self] in
                for await update in stream {
                    guard !Task.isCancelled else { return }
                    self?.apply(update)
                }
            }
            guard token == lifecycleGeneration else { task.cancel(); return }
            observationTask = task
        }
        guard token == lifecycleGeneration else { return }
        await scheduler.start()
    }

    public func synchronize() async {
        guard canSynchronize else { return }
        manualInProgress = true
        defer { manualInProgress = false }
        manualErrorMessage = nil
        state = .syncing
        let update = await scheduler.synchronizeManually()
        apply(update)
        if case .finished(let outcome) = update.activity {
            switch outcome {
            case .offline where snapshot == nil:
                manualErrorMessage = SyncState.firstUse.message
            case .offline, .failed:
                manualErrorMessage = "当前无法连接教务系统，请连接校园网或学校 VPN 后重试"
            case .loginRequired:
                manualErrorMessage = SyncState.loginRequired.message
            case .unavailable:
                manualErrorMessage = "请先登录教务账号"
            case .success, .cancelled: break
            }
        }
    }

    public func dismissManualError() { manualErrorMessage = nil }

    private func apply(_ update: SyncUpdate) {
        guard update.sequence > lastSequence else { return }
        lastSequence = update.sequence
        switch update.activity {
        case .syncing: state = .syncing
        case .finished(let outcome):
            switch outcome {
            case .success(let saved): snapshot = saved; state = .upToDate
            case .offline, .cancelled, .unavailable: state = snapshot == nil ? .firstUse : .cached
            case .failed: state = .failed
            case .loginRequired: state = .loginRequired
            }
        }
    }

    deinit {
        observationTask?.cancel()
        let scheduler = self.scheduler
        Task { await scheduler.stop() }
    }
}
