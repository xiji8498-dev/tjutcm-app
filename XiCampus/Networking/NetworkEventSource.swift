import Foundation
import Dispatch
#if canImport(Network)
import Network
#elseif os(Windows)
import CNetworkPlatform
#endif

public protocol NetworkEventSource: Sendable {
    /// False means the caller must use polling. Callbacks must not block.
    func start(_ handler: @escaping @Sendable (NetworkPathState) -> Void) -> Bool
    func stop()
}

#if canImport(Network)
public final class SystemNetworkEvents: NetworkEventSource, @unchecked Sendable {
    private let lock = NSLock()
    private var monitor: NWPathMonitor?
    public init() {}
    public func start(_ handler: @escaping @Sendable (NetworkPathState) -> Void) -> Bool {
        lock.lock()
        defer { lock.unlock() }
        guard monitor == nil else { return true }
        let monitor = NWPathMonitor()
        monitor.pathUpdateHandler = { path in
            let interfaces = path.availableInterfaces.map { "\($0.name):\($0.type)" }.sorted().joined(separator: ",")
            let fingerprint = "\(path.status)|\(interfaces)|\(path.isExpensive)|\(path.isConstrained)|\(path.supportsIPv4)|\(path.supportsIPv6)|\(path.supportsDNS)"
            handler(NetworkPathState(fingerprint: fingerprint))
        }
        self.monitor = monitor
        monitor.start(queue: DispatchQueue(label: "XiCampus.network.events"))
        return true
    }
    public func stop() {
        lock.lock()
        let monitor = self.monitor
        self.monitor = nil
        lock.unlock()
        monitor?.cancel()
    }
    deinit { stop() }
}
#elseif os(Windows)
private final class WindowsNetworkCallback: Sendable {
    let handler: @Sendable (NetworkPathState) -> Void
    init(_ handler: @escaping @Sendable (NetworkPathState) -> Void) { self.handler = handler }
}

public final class SystemNetworkEvents: NetworkEventSource, @unchecked Sendable {
    private let lock = NSLock()
    private var watch: OpaquePointer?
    private var context: UnsafeMutableRawPointer?
    public init() {}
    public func start(_ handler: @escaping @Sendable (NetworkPathState) -> Void) -> Bool {
        lock.lock()
        defer { lock.unlock() }
        guard watch == nil else { return true }
        let context = Unmanaged.passRetained(WindowsNetworkCallback(handler)).toOpaque()
        let watch = xi_network_watch_start({ context in
            guard let context else { return }
            Unmanaged<WindowsNetworkCallback>.fromOpaque(context).takeUnretainedValue()
                .handler(NetworkPathState(fingerprint: "windows-interface-event"))
        }, context)
        guard let watch else {
            Unmanaged<WindowsNetworkCallback>.fromOpaque(context).release()
            return false
        }
        self.watch = watch
        self.context = context
        return true
    }
    public func stop() {
        lock.lock()
        let watch = self.watch
        let context = self.context
        self.watch = nil
        self.context = nil
        lock.unlock()
        // Cancel outside our lock and outside the native callback thread.
        // If native cancellation fails, retaining the context avoids a dangling callback.
        if xi_network_watch_stop(watch) == 1, let context {
            Unmanaged<WindowsNetworkCallback>.fromOpaque(context).release()
        }
    }
    deinit { stop() }
}
#else
public struct SystemNetworkEvents: NetworkEventSource {
    public init() {}
    public func start(_ handler: @escaping @Sendable (NetworkPathState) -> Void) -> Bool { false }
    public func stop() {}
}
#endif

public protocol NetworkPollScheduling: Sendable {
    func start(interval: TimeInterval, handler: @escaping @Sendable () -> Void)
    func stop()
}

public final class SystemNetworkPoller: NetworkPollScheduling, @unchecked Sendable {
    private let lock = NSLock()
    private var timer: DispatchSourceTimer?
    public init() {}
    public func start(interval: TimeInterval, handler: @escaping @Sendable () -> Void) {
        stop()
        let timer = DispatchSource.makeTimerSource(queue: DispatchQueue(label: "XiCampus.network.poll"))
        timer.schedule(deadline: .now() + interval, repeating: interval)
        timer.setEventHandler(handler: handler)
        lock.lock()
        self.timer = timer
        timer.resume()
        lock.unlock()
    }
    public func stop() {
        lock.lock()
        let timer = self.timer
        self.timer = nil
        lock.unlock()
        timer?.cancel()
    }
    deinit { stop() }
}
