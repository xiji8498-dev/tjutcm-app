# iOS 开发环境配置记录

日期：2026-11-24。

## 已完成

- 已确认本机为 Apple Silicon（arm64），macOS 26.7.1，安装前可用磁盘空间约 128 GiB。
- 通过现有 Homebrew 安装 `mas 7.0.0`，用于 App Store 命令行管理；不属于应用运行依赖。
- 已从苹果 App Store 下载并安装 **Xcode 27.2**，路径为 `/Applications/Xcode.app`。
- 已核实应用包内存在 Swift 工具链、iPhoneOS 与 iPhoneSimulator 平台，以及 iPhoneSimulator 27.2 SDK。
- 用户已明确同意《Xcode and Apple SDKs Agreement》并完成系统身份验证；已安装首次启动必需组件，进入 Xcode 欢迎界面。
- 已切换到完整 Xcode 的开发目录，`xcodebuild -checkFirstLaunchStatus` 成功。
- Swift 版本为 Apple Swift 6.4.2；iOS Simulator SDK 为 27.2。
- 已安装并启动 iOS 27.2（24B8117）arm64 模拟器运行时，设备为 iPhone 18 Pro；`simctl bootstatus` 返回 Finished。
- 使用完整 Xcode 的原生 Swift Testing 运行 29 项单元测试，全部通过；macOS Release 构建和 iOS 模拟器构建均通过。
- 已将构建出的希校园安装到 iPhone 18 Pro 模拟器并启动，随后通过模拟器进程列表确认应用仍在运行。

下载来源：[苹果官方 Xcode 页面](https://apps.apple.com/cn/app/xcode/id497799835)。Apple 的开发资源入口见 [Xcode Resources](https://developer.apple.com/xcode/resources)。

## 当前配置

- 开发目录：`/Applications/Xcode.app/Contents/Developer`。
- 验证命令：`bash scripts/test.sh`、`swift build -c release`；iOS 构建命令见 README.md。
- 模拟器设备：`782D1DDE-2F25-47D4-9318-1BDFA7EA58A1`（本机生成的标识，不应硬编码进业务代码）。
- 本次只安装 iOS 所需运行时，其余平台无需额外下载。

下载过程中，`xcodebuild -downloadPlatform iOS` 在安装 24B8117 后，对另一个资源目录条目报告了 MobileAsset 资源加载错误。随后已通过 `simctl list runtimes` 确认运行时可用，并成功启动模拟器；该错误未阻止实际运行时安装和 iOS 构建。

原有 CLT 环境仍可通过 `DEVELOPER_DIR=/Library/Developer/CommandLineTools` 临时选择。真机安装及分发签名尚未配置，不属于阶段 1 的模拟器验证。
