public enum SyncState: Equatable, Sendable {
    case firstUse
    case cached
    case syncing
    case upToDate
    case failed
    case loginRequired

    public var title: String {
        switch self {
        case .firstUse: "首次使用"
        case .cached: "离线使用缓存"
        case .syncing: "同步中"
        case .upToDate: "已是最新"
        case .failed: "同步失败"
        case .loginRequired: "同步失败"
        }
    }

    public var message: String {
        switch self {
        case .firstUse: "首次使用请连接校园网或 VPN 完成一次同步"
        case .cached: "离线使用缓存"
        case .syncing: "同步中"
        case .upToDate: "已是最新"
        case .failed: "同步失败（保留缓存）"
        case .loginRequired: "登录已失效，请重新登录"
        }
    }
}
