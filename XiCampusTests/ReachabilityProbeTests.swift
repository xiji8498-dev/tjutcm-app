import Foundation
import Testing
@testable import XiCampusConnectivity

actor MockHTTPClient: HTTPResponseClient {
    var results: [Result<HTTPURLResponse, any Error>]
    private(set) var requests: [URLRequest] = []
    let onRequest: @Sendable () -> Void
    init(_ results: [Result<HTTPURLResponse, any Error>], onRequest: @escaping @Sendable () -> Void = {}) {
        self.results = results
        self.onRequest = onRequest
    }
    func response(for request: URLRequest) async throws -> HTTPURLResponse {
        requests.append(request)
        onRequest()
        guard !results.isEmpty else { throw URLError(.unknown) }
        return try results.removeFirst().get()
    }
}

final class MockUptime: @unchecked Sendable {
    private let lock = NSLock()
    private var value: TimeInterval = 0
    func now() -> TimeInterval { lock.lock(); defer { lock.unlock() }; return value }
    func advance(_ seconds: TimeInterval) { lock.lock(); value += seconds; lock.unlock() }
}

@Suite(.timeLimit(.minutes(1)))
struct ReachabilityProbeTests {
    func response(_ host: String = SyncConfiguration.teachingHost, status: Int = 200) -> HTTPURLResponse {
        HTTPURLResponse(url: URL(string: "http://\(host)/")!, statusCode: status, httpVersion: "HTTP/1.1", headerFields: nil)!
    }

    @Test func normalHEADIsReachableWithoutGET() async {
        let client = MockHTTPClient([.success(response())])
        #expect(await ReachabilityProbe(client: client).isReachable())
        let requests = await client.requests
        #expect(requests.map(\.httpMethod) == ["HEAD"])
        #expect(requests.first?.cachePolicy == .reloadIgnoringLocalCacheData)
        #expect(requests.first?.httpShouldHandleCookies == false)
        #expect(requests.first?.timeoutInterval == 1.5)
    }

    @Test func HEADTimeoutFallsBackToGET() async {
        let client = MockHTTPClient([.failure(URLError(.timedOut)), .success(response())])
        #expect(await ReachabilityProbe(client: client).isReachable())
        let methods = await client.requests.map(\.httpMethod)
        #expect(methods == ["HEAD", "GET"])
    }

    @Test func unsupportedHEADFallsBackToGET() async {
        let client = MockHTTPClient([.success(response(status: 405)), .success(response())])
        #expect(await ReachabilityProbe(client: client).isReachable())
        let count = await client.requests.count
        #expect(count == 2)
    }

    @Test func HTTPErrorStillProvesReachabilityAfterGET() async {
        let client = MockHTTPClient([.success(response(status: 500)), .success(response(status: 500))])
        #expect(await ReachabilityProbe(client: client).isReachable())
    }

    @Test func bothRequestsTimeoutReturnsFalse() async {
        let client = MockHTTPClient([.failure(URLError(.timedOut)), .failure(URLError(.timedOut))])
        #expect(!(await ReachabilityProbe(client: client).isReachable()))
    }

    @Test func redirectToForeignDomainIsRejected() async {
        let client = MockHTTPClient([.success(response("portal.example.com"))])
        #expect(!(await ReachabilityProbe(client: client).isReachable()))
        let count = await client.requests.count
        #expect(count == 1)
    }

    @Test func GETRedirectToForeignDomainIsRejected() async {
        let client = MockHTTPClient([.failure(URLError(.badServerResponse)), .success(response("portal.example.com"))])
        #expect(!(await ReachabilityProbe(client: client).isReachable()))
    }

    @Test func hostnameSuffixCannotImpersonateTeachingHost() async {
        let client = MockHTTPClient([.success(response("jiaowu.tjutcm.edu.cn.example.com"))])
        #expect(!(await ReachabilityProbe(client: client).isReachable()))
    }

    @Test func connectionRefusedAndUnexpectedErrorReturnFalse() async {
        let client = MockHTTPClient([.failure(URLError(.cannotConnectToHost)), .failure(SimulatedFailure.network)])
        #expect(!(await ReachabilityProbe(client: client).isReachable()))
    }

    @Test func GETUsesRemainingTotalBudget() async {
        let clock = MockUptime()
        let client = MockHTTPClient([.failure(URLError(.timedOut)), .success(response())], onRequest: { clock.advance(0.5) })
        let probe = ReachabilityProbe(client: client, now: { clock.now() })
        #expect(await probe.isReachable())
        let requests = await client.requests
        #expect(requests[0].timeoutInterval == 1.5)
        #expect(requests[1].timeoutInterval == 2.5)
    }

    @Test func expiredTotalBudgetDoesNotStartAnotherRequest() async {
        let clock = MockUptime()
        let client = MockHTTPClient([.failure(URLError(.timedOut))], onRequest: { clock.advance(3.1) })
        #expect(!(await ReachabilityProbe(client: client, now: { clock.now() }).isReachable()))
        let count = await client.requests.count
        #expect(count == 1)
    }

    @Test func cancelledProbeReturnsFalseWithoutNetwork() async {
        let client = MockHTTPClient([.success(response())])
        let task = Task {
            withUnsafeCurrentTask { $0?.cancel() }
            return await ReachabilityProbe(client: client).isReachable()
        }
        #expect(!(await task.value))
        let count = await client.requests.count
        #expect(count == 0)
    }
}
