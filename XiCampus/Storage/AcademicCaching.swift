public protocol AcademicCaching: Sendable {
    var scope: CacheScope { get }
    func load() async -> AcademicSnapshot?
    func save(_ snapshot: AcademicSnapshot) async throws
}
