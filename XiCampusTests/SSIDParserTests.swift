import Foundation
import Testing
@testable import XiCampusConnectivity

struct MockNetsh: NetshRunning {
    let result: Result<Data, URLError>
    func output() async throws -> Data { try result.get() }
}

struct SSIDParserTests {
    @Test func chineseUTF8Output() {
        let output = "名称 : WLAN\r\n状态 : 已连接\r\nSSID : 天津校园网\r\nBSSID : 11:22:33:44:55:66\r\n"
        #expect(SSIDParser.parse(Data(output.utf8)) == ["天津校园网"])
    }

    @Test func englishOutputExcludesBSSID() {
        let output = "Name : Wi-Fi\nState : connected\nBSSID : aa:bb:cc:dd:ee:ff\nSSID : Campus\nAP BSSID : 12:34:56:78:90:ab"
        #expect(SSIDParser.parse(output) == ["Campus"])
    }

    @Test func chineseGBKOutput() throws {
        let bytes = try #require(Data(base64Encoded: "w/uzxiA6IFdMQU4NCte0zKwgOiDS0cGsvdMNClNTSUQgOiDM7L3y0KPUsM34DQpCU1NJRCA6IDExOjIyOjMzOjQ0OjU1OjY2DQo="))
        #expect(SSIDParser.parse(bytes) == ["天津校园网"])
    }

    @Test func disconnectedEnglishAndChineseDoNotUseStaleSSID() {
        #expect(SSIDParser.parse("State : disconnected\nSSID : OldCampus") == [])
        #expect(SSIDParser.parse("状态 : 已断开连接\nSSID : 旧校园网") == [])
        #expect(SSIDParser.parse("系统上没有无线接口。") == [])
    }

    @Test func BSSIDAloneIsNotAnSSID() {
        #expect(SSIDParser.parse("State : connected\nBSSID : Campus\nAP BSSID : aa:bb") == [])
    }

    @Test func preservesSSIDColonsAndHandlesBOMAndFullWidthDelimiter() {
        #expect(SSIDParser.parse("\u{feff}状态：已连接\nSSID：天津：校园:WiFi") == ["天津：校园:WiFi"])
    }

    @Test func multipleInterfacesAreIsolatedSortedAndDeduplicated() {
        let output = "Name : Wi-Fi\nState : connected\nSSID : Z\nName : Wi-Fi 2\nState : disconnected\nSSID : Old\nName : Wi-Fi 3\nState : connected\nSSID : A"
        #expect(SSIDParser.parse(output) == ["A", "Z"])
    }

    @Test func netshFailureReturnsEmptyList() async {
        let reader = NetshSSIDReader(runner: MockNetsh(result: .failure(URLError(.cannotLoadFromNetwork))))
        #expect(await reader.read() == [])
    }

    @Test func netshReaderUsesMockBytes() async {
        let bytes = Data("State : connected\nSSID : Campus".utf8)
        #expect(await NetshSSIDReader(runner: MockNetsh(result: .success(bytes))).read() == ["Campus"])
    }
}
