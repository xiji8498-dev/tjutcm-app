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

## 准备清单复核（2026-11-24）

- Xcode 27.2 已安装，首次启动检查成功，iOS 27.2 模拟器运行时可用，无需重复安装。
- `node -v` 返回 `v24.15.0`；`npm -v` 返回 `11.12.1`；`git --version` 返回 `git version 2.54.0 (Apple Git-157)`。本次保留现有安装，未重新下载 Node.js。
- 当前项目使用 SwiftUI / SwiftPM，没有 `package.json` 或 Expo 配置，也没有第三方依赖。`npm install`、Expo Go、`npx expo start`、`npx expo run:ios` 不适用于当前工程。
- 已重新完成 iOS 模拟器 Debug 构建（退出码 0），将构建结果安装到已启动的 iPhone 18 Pro 模拟器，并通过 `simctl launch` 启动成功（返回应用进程号）。
- 已创建空私有仓库：<https://github.com/xiji8498-dev/tjutcm-app>；本地 `origin` 已关联其 HTTPS 地址。GitHub 连接已能读取该私有仓库，并确认具有推送权限。
- GitHub 连接与本机 Git 认证分别管理。初次非交互式 `git ls-remote` 返回 `could not read Username`；随后通过 Homebrew 安装 GitHub CLI `gh 2.105.0`，用户完成官方设备授权，已验证本机 Git 登录账号为 `xiji8498-dev`。
- 已将现有五阶段提交历史推送到远程 `main`，最新代码提交为 `ffd5056`；本次环境说明通过独立分支提交供审查。推送前扫描全部 5 个提交、90 个独立文件对象，未发现常见私钥、GitHub Token、AWS Access Key 或 URL 内凭据格式；模式扫描不保证识别所有类型的秘密。
- Xcode 设备列表仅有模拟器，未检测到实体 iPhone；工程未设置 `DEVELOPMENT_TEAM`，真机签名尚未完成。
- 当前源码没有校园登录录制工具，`docs/codex/login_capture` 目录也不存在。需先实现并验证录制流程，再安排校园网录制，不能直接执行原清单里的录制结果提交命令。

当前工程的模拟器预览和真机安装步骤见 `USER_GUIDE.md` 的“开发预览与真机安装”。
