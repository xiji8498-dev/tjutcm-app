// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "XiCampus",
    platforms: [.iOS(.v16), .macOS(.v14)],
    products: [
        .library(name: "XiCampusCore", targets: ["XiCampusCore"]),
        .executable(name: "XiCampus", targets: ["XiCampusApp"])
    ],
    targets: [
        .target(name: "XiCampusCore", path: "XiCampus", exclude: ["App"]),
        .executableTarget(name: "XiCampusApp", dependencies: ["XiCampusCore"], path: "XiCampus/App"),
        .testTarget(name: "XiCampusTests", dependencies: ["XiCampusCore"], path: "XiCampusTests")
    ]
)
