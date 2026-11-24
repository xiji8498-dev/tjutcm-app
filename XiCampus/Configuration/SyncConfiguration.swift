import Foundation

public protocol ConfigurationStorage {
    func read() throws -> Data?
    func write(_ data: Data) throws
}

public struct UserDefaultsConfigurationStorage: ConfigurationStorage {
    public static let key = "XiCampus.sync.configuration"
    private let defaults: UserDefaults
    public init(defaults: UserDefaults = .standard) { self.defaults = defaults }
    public func read() -> Data? { defaults.data(forKey: Self.key) }
    public func write(_ data: Data) { defaults.set(data, forKey: Self.key) }
}

public struct SyncConfiguration: Codable, Equatable, Sendable {
    public static let teachingHost = "jiaowu.tjutcm.edu.cn"
    public let probeURL: URL
    public let probeTimeoutMS: Int
    public let campusSSIDs: [String]
    /// Durations are stored in seconds; the probe timeout is in milliseconds.
    public let minSyncInterval: TimeInterval
    public let networkPollSec: TimeInterval
    public let autoSyncEnabled: Bool

    public init() {
        probeURL = URL(string: "http://jiaowu.tjutcm.edu.cn/")!
        probeTimeoutMS = 3000
        campusSSIDs = []
        minSyncInterval = 6 * 60 * 60
        networkPollSec = 60
        autoSyncEnabled = true
    }

    public init(probeURL: URL, probeTimeoutMS: Int = 3000, campusSSIDs: [String] = [],
                minSyncInterval: TimeInterval = 21600, networkPollSec: TimeInterval = 60,
                autoSyncEnabled: Bool = true) throws {
        self.probeURL = probeURL
        self.probeTimeoutMS = probeTimeoutMS
        self.campusSSIDs = campusSSIDs
        self.minSyncInterval = minSyncInterval
        self.networkPollSec = networkPollSec
        self.autoSyncEnabled = autoSyncEnabled
        try validate()
    }

    public static func load(storage: any ConfigurationStorage = UserDefaultsConfigurationStorage()) -> Self {
        guard let data = try? storage.read(), let value = try? JSONDecoder().decode(Self.self, from: data),
              (try? value.validate()) != nil else { return Self() }
        return value
    }

    public func save(storage: any ConfigurationStorage = UserDefaultsConfigurationStorage()) throws {
        try validate()
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys, .withoutEscapingSlashes]
        try storage.write(try encoder.encode(self))
    }

    public init(from decoder: any Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        try self.init(probeURL: c.decode(URL.self, forKey: .probeURL),
                      probeTimeoutMS: c.decode(Int.self, forKey: .probeTimeoutMS),
                      campusSSIDs: c.decode([String].self, forKey: .campusSSIDs),
                      minSyncInterval: c.decode(TimeInterval.self, forKey: .minSyncInterval),
                      networkPollSec: c.decode(TimeInterval.self, forKey: .networkPollSec),
                      autoSyncEnabled: c.decode(Bool.self, forKey: .autoSyncEnabled))
    }

    private func validate() throws {
        guard ["http", "https"].contains(probeURL.scheme?.lowercased() ?? ""),
              probeURL.host?.lowercased() == Self.teachingHost,
              probeURL.user == nil, probeURL.password == nil,
              (1...60000).contains(probeTimeoutMS),
              minSyncInterval.isFinite, minSyncInterval >= 0,
              networkPollSec.isFinite, (1...86400).contains(networkPollSec),
              campusSSIDs.allSatisfy({ !$0.isEmpty }) else { throw ConfigurationError.invalidValue }
    }

    enum CodingKeys: String, CodingKey {
        case probeURL = "probe_url", probeTimeoutMS = "probe_timeout_ms", campusSSIDs = "campus_ssids"
        case minSyncInterval = "min_sync_interval", networkPollSec = "network_poll_sec"
        case autoSyncEnabled = "auto_sync_enabled"
    }
}

public enum ConfigurationError: Error { case invalidValue }
