import Foundation

/// An account and semester form the cache boundary. No credentials belong here.
public struct CacheScope: Codable, Equatable, Sendable {
    public let accountID: String
    public let semesterID: String

    public init(accountID: String, semesterID: String) {
        self.accountID = accountID
        self.semesterID = semesterID
    }
}

public struct AcademicData: Codable, Equatable, Sendable {
    public var courses: [Course]
    public var exams: [Exam]
    public var grades: [Grade]

    public init(courses: [Course] = [], exams: [Exam] = [], grades: [Grade] = []) {
        self.courses = courses
        self.exams = exams
        self.grades = grades
    }
}

public struct Course: Codable, Equatable, Identifiable, Sendable {
    public let id: String
    public let name: String
    public let time: String
    public let location: String

    public init(id: String, name: String, time: String, location: String) {
        self.id = id
        self.name = name
        self.time = time
        self.location = location
    }
}

public struct Exam: Codable, Equatable, Identifiable, Sendable {
    public let id: String
    public let courseName: String
    public let time: String
    public let location: String

    public init(id: String, courseName: String, time: String, location: String) {
        self.id = id
        self.courseName = courseName
        self.time = time
        self.location = location
    }
}

public struct Grade: Codable, Equatable, Identifiable, Sendable {
    public let id: String
    public let courseName: String
    public let score: String

    public init(id: String, courseName: String, score: String) {
        self.id = id
        self.courseName = courseName
        self.score = score
    }
}

public struct AcademicSnapshot: Codable, Equatable, Sendable {
    public static let currentSchemaVersion = 1
    public let data: AcademicData
    public let lastSyncAt: Date
    public let scope: CacheScope
    public let schemaVersion: Int

    public init(data: AcademicData, lastSyncAt: Date, scope: CacheScope,
                schemaVersion: Int = currentSchemaVersion) {
        self.data = data
        self.lastSyncAt = lastSyncAt
        self.scope = scope
        self.schemaVersion = schemaVersion
    }

    enum CodingKeys: String, CodingKey {
        case data, scope
        case lastSyncAt = "last_sync_at"
        case schemaVersion = "schema_version"
    }
}
