import SwiftUI
import XiCampusCore
import XiCampusConnectivity

@main
struct XiCampusApp: App {
    @Environment(\.scenePhase) private var scenePhase
    @StateObject private var model: SyncViewModel

    init() {
        let loaded = SyncConfiguration.loadUserSettings()
        let configuration = loaded.configuration
        let cache = CacheStore(scope: CacheScope(accountID: "unconfigured", semesterID: "unconfigured"))
        // Supply SyncService(client: authenticatedClient, cache: cache) here when
        // the real teaching-system client is available. Unconfigured is not success.
        let scheduler = SyncScheduler(configuration: configuration, cache: cache, service: nil,
            probe: ReachabilityProbe(configuration: configuration), watcher: NetworkWatcher(configuration: configuration))
        _model = StateObject(wrappedValue: SyncViewModel(cache: cache, scheduler: scheduler,
            credentials: CredentialStore(), configurationNotice: loaded.issue?.message))
    }

    var body: some Scene {
        WindowGroup {
            ContentView(model: model)
                .onDisappear { Task { await model.stop() } }
                .task(id: scenePhase) {
                    if scenePhase == .active { await model.resume() }
                    else if scenePhase == .background { await model.stop() }
                }
        }
    }
}
