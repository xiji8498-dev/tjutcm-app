import Foundation
import Testing
@testable import XiCampusConnectivity

struct FileConfigurationStorageTests {
    private func fixture() -> (root: URL, storage: FileConfigurationStorage) {
        let root = FileManager.default.temporaryDirectory.appendingPathComponent("XiCampus-Config-\(UUID().uuidString)")
        return (root, FileConfigurationStorage(url: root.appendingPathComponent("XiCampus/sync-config.json")))
    }

    @Test func defaultPathIsInsideSystemDocumentsAndContainsNoHardcodedUserOrContainer() {
        let documents = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask)[0]
        #expect(FileConfigurationStorage.defaultURL == documents.appendingPathComponent("XiCampus/sync-config.json"))
    }

    @Test func firstLaunchCreatesReadableDefaultFileWithOnlyR6Keys() throws {
        let f = fixture()
        defer { try? FileManager.default.removeItem(at: f.root) }
        let result = SyncConfiguration.loadUserSettings(file: f.storage, fallback: MemoryConfigurationStorage())
        #expect(result.issue == nil)
        #expect(result.configuration == SyncConfiguration())
        let bytes = try #require(try f.storage.read())
        #expect(try JSONDecoder().decode(SyncConfiguration.self, from: bytes) == SyncConfiguration())
        let json = try #require(JSONSerialization.jsonObject(with: bytes) as? [String: Any])
        #expect(Set(json.keys) == Set(["probe_url", "probe_timeout_ms", "campus_ssids", "min_sync_interval",
                                       "network_poll_sec", "auto_sync_enabled"]))
    }

    @Test func existingPreferencesAreExportedOnceWithoutLosingSettings() throws {
        let f = fixture()
        defer { try? FileManager.default.removeItem(at: f.root) }
        let preferences = MemoryConfigurationStorage()
        let value = try SyncConfiguration(probeURL: SyncConfiguration().probeURL,
            campusSSIDs: ["测试校园网"], autoSyncEnabled: false)
        try value.save(storage: preferences)
        let result = SyncConfiguration.loadUserSettings(file: f.storage, fallback: preferences)
        #expect(result.issue == nil)
        #expect(result.configuration == value)
        #expect(SyncConfiguration.load(storage: f.storage) == value)
    }

    @Test func editedFileTakesPriorityAndIsReloadedOnNextLaunch() throws {
        let f = fixture()
        defer { try? FileManager.default.removeItem(at: f.root) }
        let preferences = MemoryConfigurationStorage()
        try SyncConfiguration().save(storage: preferences)
        let value = try SyncConfiguration(probeURL: SyncConfiguration().probeURL, campusSSIDs: ["Campus-Example"],
            autoSyncEnabled: false)
        try value.save(storage: f.storage)
        #expect(SyncConfiguration.loadUserSettings(file: f.storage, fallback: preferences).configuration == value)
        try SyncConfiguration().save(storage: f.storage)
        #expect(SyncConfiguration.loadUserSettings(file: f.storage, fallback: preferences).configuration == SyncConfiguration())
    }

    @Test func invalidJSONOrValuesPreserveFileAndUsePreviousSettingsWithNotice() throws {
        let f = fixture()
        defer { try? FileManager.default.removeItem(at: f.root) }
        let preferences = MemoryConfigurationStorage()
        let previous = try SyncConfiguration(probeURL: SyncConfiguration().probeURL, autoSyncEnabled: false)
        try previous.save(storage: preferences)
        let invalidValues = Data(#"{"probe_url":"https://example.com/","probe_timeout_ms":3000,"campus_ssids":[],"min_sync_interval":21600,"network_poll_sec":60,"auto_sync_enabled":true}"#.utf8)
        for invalid in [Data("{broken}".utf8), invalidValues] {
            try f.storage.write(invalid)
            let result = SyncConfiguration.loadUserSettings(file: f.storage, fallback: preferences)
            #expect(result.issue == .invalidFile)
            #expect(result.configuration == previous)
            #expect(try f.storage.read() == invalid)
        }
    }

    @Test func oversizedFileIsBoundedPreservedAndReportedInvalid() throws {
        let f = fixture()
        defer { try? FileManager.default.removeItem(at: f.root) }
        try FileManager.default.createDirectory(at: f.storage.url.deletingLastPathComponent(), withIntermediateDirectories: true)
        let data = Data(repeating: 32, count: FileConfigurationStorage.maximumBytes + 1)
        try data.write(to: f.storage.url)
        let result = SyncConfiguration.loadUserSettings(file: f.storage, fallback: MemoryConfigurationStorage())
        #expect(result.issue == .invalidFile)
        #expect(try Data(contentsOf: f.storage.url) == data)
    }

    @Test func unwritableDestinationFallsBackWithoutCrashingOrReplacingObstacle() throws {
        let f = fixture()
        defer { try? FileManager.default.removeItem(at: f.root) }
        try FileManager.default.createDirectory(at: f.root, withIntermediateDirectories: true)
        let parent = f.storage.url.deletingLastPathComponent()
        let obstacle = Data("test-obstacle".utf8)
        try obstacle.write(to: parent)
        let result = SyncConfiguration.loadUserSettings(file: f.storage, fallback: MemoryConfigurationStorage())
        #expect(result.issue == .unavailable)
        #expect(result.configuration == SyncConfiguration())
        #expect(try Data(contentsOf: parent) == obstacle)
    }

    @Test func writeErrorsPropagateAndAtomicReplacementLeavesCompleteJSON() throws {
        let f = fixture()
        defer { try? FileManager.default.removeItem(at: f.root) }
        try SyncConfiguration().save(storage: f.storage)
        let value = try SyncConfiguration(probeURL: SyncConfiguration().probeURL, autoSyncEnabled: false)
        try value.save(storage: f.storage)
        #expect(SyncConfiguration.load(storage: f.storage) == value)
        let names = try FileManager.default.contentsOfDirectory(atPath: f.storage.url.deletingLastPathComponent().path)
        #expect(names == ["sync-config.json"])
        #expect(throws: ConfigurationFileIssue.invalidFile) {
            try f.storage.write(Data(repeating: 32, count: FileConfigurationStorage.maximumBytes + 1))
        }
        #expect(SyncConfiguration.load(storage: f.storage) == value)
    }

    @Test func shippedExampleDecodesAndMatchesRuntimeDefaults() throws {
        let example = URL(fileURLWithPath: #filePath).deletingLastPathComponent().deletingLastPathComponent()
            .appendingPathComponent("docs/codex/sync-config.example.json")
        #expect(try JSONDecoder().decode(SyncConfiguration.self, from: Data(contentsOf: example)) == SyncConfiguration())
    }
}
