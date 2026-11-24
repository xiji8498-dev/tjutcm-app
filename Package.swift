// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "XiCampus",
    platforms: [.iOS(.v16), .macOS(.v14)],
    products: [
        .library(name: "XiCampusCore", targets: ["XiCampusCore"]),
        .library(name: "XiCampusConnectivity", targets: ["XiCampusConnectivity"]),
        .executable(name: "XiCampus", targets: ["XiCampusApp"])
    ],
    targets: [
        .target(name: "CNetworkPlatform", path: "Platform/CNetworkPlatform", publicHeadersPath: "include",
                linkerSettings: [.linkedLibrary("iphlpapi", .when(platforms: [.windows])),
                                 .linkedLibrary("ws2_32", .when(platforms: [.windows]))]),
        .target(name: "XiCampusConnectivity", dependencies: ["CNetworkPlatform"], path: "XiCampus",
                exclude: ["App", "Models", "Storage", "Sync", "Logging", "Security", "ViewModels", "Views", "Resources"],
                sources: ["Networking", "Configuration"]),
        .target(name: "XiCampusCore", dependencies: ["XiCampusConnectivity"], path: "XiCampus",
                exclude: ["App", "Resources", "Networking", "Configuration"]),
        .executableTarget(name: "XiCampusApp", dependencies: ["XiCampusCore", "XiCampusConnectivity"], path: "XiCampus/App"),
        .testTarget(name: "XiCampusTests", dependencies: ["XiCampusCore", "XiCampusConnectivity"], path: "XiCampusTests")
    ]
)
