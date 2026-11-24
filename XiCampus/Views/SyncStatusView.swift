import SwiftUI

public struct SyncStatusView: View {
    @ObservedObject private var model: SyncViewModel

    public init(model: SyncViewModel) { self.model = model }

    public var body: some View {
        Section("同步状态") {
            HStack {
                Text(model.state.title)
                    .accessibilityIdentifier("sync.status")
                if model.state == .syncing { ProgressView() }
            }
            if model.state.message != model.state.title {
                Text(model.state.message).font(.footnote).foregroundStyle(.secondary)
            }
            Text(SyncStatusFormatter.lastUpdated(model.snapshot?.lastSyncAt))
                .accessibilityIdentifier("sync.lastUpdated")
            if let snapshot = model.snapshot { Text("学期：\(snapshot.scope.semesterID)") }
            if let notice = model.credentialNotice {
                Text(notice).font(.footnote)
            }
            if let notice = model.configurationNotice {
                Text(notice).font(.footnote)
            }
            Button("手动同步") { Task { await model.synchronize() } }
                .disabled(!model.canSynchronize)
                .accessibilityIdentifier("sync.manual")
        }
    }
}
