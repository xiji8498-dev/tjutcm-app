import Foundation

public enum SyncStatusFormatter {
    public static func lastUpdated(_ date: Date?, timeZone: TimeZone = .autoupdatingCurrent) -> String {
        guard let date else { return "上次更新：尚未更新" }
        let formatter = DateFormatter()
        formatter.locale = Locale(identifier: "en_US_POSIX")
        formatter.calendar = Calendar(identifier: .gregorian)
        formatter.timeZone = timeZone
        formatter.dateFormat = "yyyy-MM-dd HH:mm"
        return "上次更新：\(formatter.string(from: date))"
    }
}
