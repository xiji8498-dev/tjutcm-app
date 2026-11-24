import Foundation
import Dispatch

public struct NetworkPathState: Equatable, Sendable {
    public let fingerprint: String
    public init(fingerprint: String) { self.fingerprint = fingerprint }
}

public struct NetworkSnapshot: Equatable, Sendable {
    public let path: NetworkPathState?
    public let ssids: [String]
    public let isJiaowuReachable: Bool
    public init(path: NetworkPathState?, ssids: [String], isJiaowuReachable: Bool) {
        self.path = path
        self.ssids = Array(Set(ssids)).sorted()
        self.isJiaowuReachable = isJiaowuReachable
    }
}

public protocol NetworkSampling: Sendable {
    func read(path: NetworkPathState?) async -> NetworkSnapshot
}

public protocol SSIDReading: Sendable {
    func read() async -> [String]
}

public struct SystemNetworkSampler: NetworkSampling {
    private let probe: any ReachabilityChecking
    private let ssidReader: any SSIDReading
    private let readSSID: Bool

    public init(probe: any ReachabilityChecking, ssidReader: any SSIDReading = NetshSSIDReader()) {
        self.init(probe: probe, ssidReader: ssidReader, readSSID: Self.isWindows)
    }

    init(probe: any ReachabilityChecking, ssidReader: any SSIDReading, readSSID: Bool) {
        self.probe = probe
        self.ssidReader = ssidReader
        self.readSSID = readSSID
    }

    static var isWindows: Bool {
        #if os(Windows)
        true
        #else
        false
        #endif
    }

    public func read(path: NetworkPathState?) async -> NetworkSnapshot {
        let ssids = readSSID ? await ssidReader.read() : []
        let reachable = await probe.isReachable()
        return NetworkSnapshot(path: path, ssids: ssids, isJiaowuReachable: reachable)
    }
}

public protocol NetshRunning: Sendable {
    func output() async throws -> Data
}

public struct NetshSSIDReader: SSIDReading {
    private let runner: any NetshRunning
    public init(runner: any NetshRunning = SystemNetshRunner()) { self.runner = runner }
    public func read() async -> [String] {
        guard let output = try? await runner.output() else { return [] }
        return SSIDParser.parse(output)
    }
}

public struct SystemNetshRunner: NetshRunning {
    public init() {}
    public func output() async throws -> Data {
        #if os(Windows)
        return try await Task.detached {
            let process = Process()
            let pipe = Pipe()
            // A fixed system path and argument array avoid PATH and shell injection.
            let root = ProcessInfo.processInfo.environment["SystemRoot"] ?? "C:\\Windows"
            process.executableURL = URL(fileURLWithPath: root).appendingPathComponent("System32/netsh.exe")
            process.arguments = ["wlan", "show", "interfaces"]
            process.standardOutput = pipe
            process.standardError = FileHandle.nullDevice
            try process.run()
            let watchdog = DispatchSource.makeTimerSource()
            watchdog.schedule(deadline: .now() + .seconds(3))
            watchdog.setEventHandler { if process.isRunning { process.terminate() } }
            watchdog.resume()
            defer { watchdog.cancel() }
            let data = try pipe.fileHandleForReading.readToEnd() ?? Data()
            process.waitUntilExit()
            guard process.terminationStatus == 0 else { throw URLError(.cannotLoadFromNetwork) }
            return data
        }.value
        #else
        throw URLError(.unsupportedURL)
        #endif
    }
}
