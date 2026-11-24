import CoreFoundation
import Foundation

public enum SSIDParser {
    /// netsh prints UTF-8 or a system code page such as GBK (compatible with GB18030).
    public static func parse(_ data: Data) -> [String] {
        let gbk = String.Encoding(rawValue: CFStringConvertEncodingToNSStringEncoding(
            CFStringEncoding(CFStringEncodings.GB_18030_2000.rawValue)))
        guard let text = String(data: data, encoding: .utf8) ?? String(data: data, encoding: gbk) else { return [] }
        return parse(text)
    }

    public static func parse(_ text: String) -> [String] {
        var result = Set<String>()
        var ssid: String?
        var connected = false
        func flush() {
            if connected, let ssid, !ssid.isEmpty { result.insert(ssid) }
        }
        for raw in text.replacingOccurrences(of: "\u{feff}", with: "").components(separatedBy: .newlines) {
            let line = raw
            guard let colon = line.firstIndex(where: { $0 == ":" || $0 == "：" }) else { continue }
            let key = line[..<colon].trimmingCharacters(in: .whitespaces).lowercased()
            let value = line[line.index(after: colon)...].trimmingCharacters(in: .whitespaces)
            if key == "name" || key == "名称" {
                flush(); ssid = nil; connected = false
            } else if key == "state" || key == "状态" {
                connected = ["connected", "已连接"].contains(value.lowercased())
            } else if key == "ssid" {
                ssid = value // Exact key match deliberately excludes BSSID and AP BSSID.
            }
        }
        flush()
        return result.sorted()
    }
}
