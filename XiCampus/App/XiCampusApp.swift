import SwiftUI
import XiCampusCore
import XiCampusConnectivity

@main
struct XiCampusApp: App {
    private let networkWatcher = NetworkWatcher(configuration: SyncConfiguration.load())
    @StateObject private var model = SyncViewModel(
        cache: CacheStore(scope: CacheScope(accountID: "unconfigured", semesterID: "unconfigured"))
    )

    var body: some Scene {
        WindowGroup {
            ContentView(model: model)
                .task { await networkWatcher.start() }
                .onDisappear { Task { await networkWatcher.stop() } }
        }
    }
}
