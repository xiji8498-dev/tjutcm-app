import Foundation
import Testing
@testable import XiCampusConnectivity

final class MemoryConfigurationStorage: ConfigurationStorage {
    var data: Data?
    func read() -> Data? { data }
    func write(_ data: Data) { self.data = data }
}

struct SyncConfigurationTests {
    @Test func allR6Defaults() {
        let value = SyncConfiguration()
        #expect(value.probeURL.absoluteString == "http://jiaowu.tjutcm.edu.cn/")
        #expect(value.probeTimeoutMS == 3000)
        #expect(value.campusSSIDs == [])
        #expect(value.minSyncInterval == 21600)
        #expect(value.networkPollSec == 60)
        #expect(value.autoSyncEnabled)
    }

    @Test func roundTripAllSettingsWithMockStorage() throws {
        let storage = MemoryConfigurationStorage()
        let value = try SyncConfiguration(probeURL: URL(string: "https://jiaowu.tjutcm.edu.cn/probe")!,
            probeTimeoutMS: 2500, campusSSIDs: ["天津校园网"], minSyncInterval: 7200,
            networkPollSec: 17, autoSyncEnabled: false)
        try value.save(storage: storage)
        #expect(SyncConfiguration.load(storage: storage) == value)
        let bytes = try #require(storage.data)
        let json = try #require(JSONSerialization.jsonObject(with: bytes) as? [String: Any])
        #expect(Set(json.keys) == Set(["probe_url", "probe_timeout_ms", "campus_ssids",
                                       "min_sync_interval", "network_poll_sec", "auto_sync_enabled"]))
    }

    @Test func missingOrDamagedSettingsUseDefaults() {
        let storage = MemoryConfigurationStorage()
        #expect(SyncConfiguration.load(storage: storage) == SyncConfiguration())
        storage.data = Data("broken".utf8)
        #expect(SyncConfiguration.load(storage: storage) == SyncConfiguration())
    }

    @Test func invalidSettingsCannotBeDecodedOrLoaded() throws {
        let storage = MemoryConfigurationStorage()
        var json = try #require(JSONSerialization.jsonObject(with: JSONEncoder().encode(SyncConfiguration())) as? [String: Any])
        json["network_poll_sec"] = 0
        let bytes = try JSONSerialization.data(withJSONObject: json)
        storage.data = bytes
        #expect(throws: (any Error).self) { try JSONDecoder().decode(SyncConfiguration.self, from: bytes) }
        #expect(SyncConfiguration.load(storage: storage) == SyncConfiguration())
    }

    @Test func rejectsForeignURLAndInvalidIntervals() {
        #expect(throws: (any Error).self) { try SyncConfiguration(probeURL: URL(string: "http://example.com")!) }
        #expect(throws: (any Error).self) {
            try SyncConfiguration(probeURL: SyncConfiguration().probeURL, probeTimeoutMS: 0)
        }
        #expect(throws: (any Error).self) {
            try SyncConfiguration(probeURL: SyncConfiguration().probeURL, minSyncInterval: -.infinity)
        }
    }
}
