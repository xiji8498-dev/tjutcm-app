import Foundation
import Testing
@testable import XiCampusConnectivity

private struct MockHTTPRule: Sendable {
    var response: URLResponse?
    var error: URLError?
}

private final class MockHTTPRules: @unchecked Sendable {
    let lock = NSLock()
    var rules: [String: MockHTTPRule] = [:]
    var visits: [String: Int] = [:]
    func set(_ rule: MockHTTPRule, for url: URL) { lock.lock(); rules[url.path] = rule; lock.unlock() }
    func get(_ url: URL?) -> MockHTTPRule? { lock.lock(); defer { lock.unlock() }; return rules[url?.path ?? ""] }
    func remove(_ url: URL) { lock.lock(); rules.removeValue(forKey: url.path); lock.unlock() }
    func visit(_ url: URL?) { lock.lock(); visits[url?.path ?? "", default: 0] += 1; lock.unlock() }
    func count(_ url: URL) -> Int { lock.lock(); defer { lock.unlock() }; return visits[url.path, default: 0] }
}

private final class MockHeaderURLProtocol: URLProtocol, @unchecked Sendable {
    static let rules = MockHTTPRules()
    override class func canInit(with request: URLRequest) -> Bool { true }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        Self.rules.visit(request.url)
        guard let rule = Self.rules.get(request.url) else {
            client?.urlProtocol(self, didFailWithError: URLError(.unsupportedURL)); return
        }
        if let error = rule.error { client?.urlProtocol(self, didFailWithError: error) }
        else if let response = rule.response {
            client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
            client?.urlProtocol(self, didLoad: Data([0]))
            client?.urlProtocolDidFinishLoading(self)
        }
    }
    override func stopLoading() {}
}

@Suite(.timeLimit(.minutes(1)))
struct URLSessionHeaderClientTests {
    func client() -> URLSessionHeaderClient {
        URLSessionHeaderClient {
            let config = URLSessionConfiguration.ephemeral
            config.protocolClasses = [MockHeaderURLProtocol.self]
            return config
        }
    }

    @Test func returnsHTTPResponseFromMockSession() async throws {
        let url = URL(string: "http://jiaowu.tjutcm.edu.cn/\(UUID().uuidString)")!
        MockHeaderURLProtocol.rules.set(MockHTTPRule(response: HTTPURLResponse(url: url, statusCode: 200,
            httpVersion: nil, headerFields: nil)), for: url)
        defer { MockHeaderURLProtocol.rules.remove(url) }
        var request = URLRequest(url: url, timeoutInterval: 1)
        request.httpMethod = "GET"
        let response = try await client().response(for: request)
        #expect(response.statusCode == 200)
        #expect(MockHeaderURLProtocol.rules.count(url) == 1)
    }

    @Test func rejectsNonHTTPResponse() async {
        let url = URL(string: "http://jiaowu.tjutcm.edu.cn/\(UUID().uuidString)")!
        MockHeaderURLProtocol.rules.set(MockHTTPRule(response: URLResponse(url: url, mimeType: nil,
            expectedContentLength: 0, textEncodingName: nil)), for: url)
        defer { MockHeaderURLProtocol.rules.remove(url) }
        await #expect(throws: (any Error).self) { try await client().response(for: URLRequest(url: url)) }
    }

    @Test func propagatesMockConnectionError() async {
        let url = URL(string: "http://jiaowu.tjutcm.edu.cn/\(UUID().uuidString)")!
        MockHeaderURLProtocol.rules.set(MockHTTPRule(error: URLError(.cannotConnectToHost)), for: url)
        defer { MockHeaderURLProtocol.rules.remove(url) }
        await #expect(throws: (any Error).self) { try await client().response(for: URLRequest(url: url)) }
    }

    @Test func cancellationBeforeStartDoesNotHang() async {
        let client = client()
        let task = Task {
            withUnsafeCurrentTask { $0?.cancel() }
            return try await client.response(for: URLRequest(url: URL(string: "http://jiaowu.tjutcm.edu.cn/")!))
        }
        await #expect(throws: (any Error).self) { try await task.value }
    }
}
