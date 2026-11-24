import Foundation
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif

public protocol HTTPResponseClient: Sendable {
    func response(for request: URLRequest) async throws -> HTTPURLResponse
}

public protocol ReachabilityChecking: Sendable {
    func isReachable() async -> Bool
}

public struct ReachabilityProbe: ReachabilityChecking {
    private let configuration: SyncConfiguration
    private let client: any HTTPResponseClient
    private let now: @Sendable () -> TimeInterval

    public init(configuration: SyncConfiguration = .init(),
                client: any HTTPResponseClient = URLSessionHeaderClient(),
                now: @escaping @Sendable () -> TimeInterval = { ProcessInfo.processInfo.systemUptime }) {
        self.configuration = configuration
        self.client = client
        self.now = now
    }

    public func isReachable() async -> Bool {
        guard !Task.isCancelled else { return false }
        let budget = Double(configuration.probeTimeoutMS) / 1000
        let deadline = now() + budget
        do {
            let response = try await request("HEAD", timeout: budget / 2)
            guard !Task.isCancelled, now() <= deadline, sameHost(response) else { return false }
            if response.statusCode < 400 { return true }
            // A HEAD HTTP error may indicate an unsupported method. GET still
            // determines reachability even if its final HTTP status is an error.
        } catch {
            guard !Task.isCancelled else { return false }
        }
        let remaining = deadline - now()
        guard remaining > 0 else { return false }
        do {
            let response = try await request("GET", timeout: remaining)
            return !Task.isCancelled && now() <= deadline && sameHost(response)
        } catch { return false }
    }

    private func request(_ method: String, timeout: TimeInterval) async throws -> HTTPURLResponse {
        var request = URLRequest(url: configuration.probeURL, cachePolicy: .reloadIgnoringLocalCacheData,
                                 timeoutInterval: timeout)
        request.httpMethod = method
        request.httpShouldHandleCookies = false
        return try await client.response(for: request)
    }

    private func sameHost(_ response: HTTPURLResponse) -> Bool {
        response.url?.host?.lowercased() == SyncConfiguration.teachingHost
    }
}
