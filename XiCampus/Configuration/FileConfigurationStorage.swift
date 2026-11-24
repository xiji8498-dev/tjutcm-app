import Foundation

/// Only non-sensitive R6 settings belong here. Credentials stay in Keychain.
public struct FileConfigurationStorage: ConfigurationStorage {
    public static let maximumBytes = 64 * 1024
    public let url: URL

    public static var defaultURL: URL {
        FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
            .appendingPathComponent("XiCampus", isDirectory: true)
            .appendingPathComponent("sync-config.json")
    }

    public init(url: URL = Self.defaultURL) { self.url = url }

    public func read() throws -> Data? {
        do {
            let handle = try FileHandle(forReadingFrom: url)
            defer { try? handle.close() }
            // Bound the actual read too, including a file that grows after open.
            let data = try handle.read(upToCount: Self.maximumBytes + 1) ?? Data()
            guard data.count <= Self.maximumBytes else { throw ConfigurationFileIssue.invalidFile }
            return data
        } catch let error as CocoaError where error.code == .fileNoSuchFile || error.code == .fileReadNoSuchFile {
            return nil
        }
    }

    public func write(_ data: Data) throws {
        guard data.count <= Self.maximumBytes else { throw ConfigurationFileIssue.invalidFile }
        try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
        try data.write(to: url, options: .atomic)
    }
}

public enum ConfigurationFileIssue: Error, Equatable, Sendable {
    case invalidFile, unavailable

    public var message: String {
        switch self {
        case .invalidFile: "配置文件格式有误，暂用原有设置；修改后请重新打开应用"
        case .unavailable: "配置文件暂不可用，暂用原有设置；请检查文件后重新打开应用"
        }
    }
}

public struct LoadedSyncConfiguration: Sendable {
    public let configuration: SyncConfiguration
    public let issue: ConfigurationFileIssue?
}

public extension SyncConfiguration {
    /// A valid file takes priority. On the first launch export the existing
    /// preferences (or defaults); never overwrite an unreadable/invalid file.
    static func loadUserSettings(file: FileConfigurationStorage = .init(),
                                 fallback: any ConfigurationStorage = UserDefaultsConfigurationStorage()) -> LoadedSyncConfiguration {
        let previous = load(storage: fallback)
        do {
            if let data = try file.read() {
                do {
                    let value = try JSONDecoder().decode(Self.self, from: data)
                    return .init(configuration: value, issue: nil)
                } catch {
                    return .init(configuration: previous, issue: .invalidFile)
                }
            }
            try previous.save(storage: file)
            return .init(configuration: previous, issue: nil)
        } catch {
            return .init(configuration: previous,
                         issue: error as? ConfigurationFileIssue ?? .unavailable)
        }
    }
}
