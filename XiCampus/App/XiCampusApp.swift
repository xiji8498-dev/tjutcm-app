import SwiftUI
import XiCampusCore

@main
struct XiCampusApp: App {
    @StateObject private var model = SyncViewModel(
        cache: CacheStore(scope: CacheScope(accountID: "unconfigured", semesterID: "unconfigured"))
    )

    var body: some Scene {
        WindowGroup { ContentView(model: model) }
    }
}
