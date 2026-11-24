# 希校园

iOS 优先的教务离线客户端。当前为阶段 1：本地缓存基础，不包含真实教务登录或抓取。

## 当前代码

- `XiCampus/Storage/`：按账号和学期隔离的 JSON 缓存；同目录临时写入、刷盘后原子重命名；损坏文件备份。
- `XiCampus/Models/`：课表、考试、成绩、缓存元数据和同步状态。
- `XiCampus/Sync/SyncService.swift`：接收可注入的完整抓取结果，仅成功时保存快照，保存失败向调用方报告失败。
- `XiCampus/ViewModels/`、`XiCampus/Views/`、`XiCampus/App/`：启动只读取本地缓存并展示；成功落盘后刷新界面。
- `XiCampusTests/`：缓存、同步及启动状态的单元测试；所有数据来自测试替身，无真实网络访问。

## 构建与测试

无第三方依赖。需要 Swift 6 工具链；iOS App 需要完整 Xcode 和 iOS SDK。最低部署版本暂定 iOS 16，macOS 开发验证入口为 macOS 14。

```sh
bash scripts/test.sh
swift build -c release
```

SwiftPM 在 macOS 上构建核心模块、SwiftUI 界面和开发用应用入口。iOS 工程为 `XiCampus.xcodeproj`，复用同一个本地 Swift 包；安装完整 Xcode 后可运行：

```sh
xcodebuild -project XiCampus.xcodeproj -scheme XiCampus \
  -destination 'generic/platform=iOS Simulator' \
  -derivedDataPath .build/ios CODE_SIGNING_ALLOWED=NO build
```

测试使用 Swift 工具链自带的 Swift Testing，由包的 `XiCampusTests` target 管理；可在 Xcode 打开 `Package.swift` 后运行包测试。若仅使用本机原有 CLT，测试脚本会补充框架搜索路径并关闭缺失的可选 Testing/Foundation 覆盖模块；完整 Xcode 下使用原生框架，无需这些兼容参数。原生 App scheme 尚未配置 UI 测试。Bundle ID 暂用 `com.xicampus.app`，真机/分发前需选择自己的签名团队与标识。

当前已在 Xcode 27.2 / Swift 6.4.2 下通过 29 项单元测试、macOS Release 构建、iOS 模拟器构建，以及 iPhone 18 Pro / iOS 27.2 的安装启动检查。完整记录见 `docs/codex/STAGE1.md`，环境信息见 `docs/codex/ENVIRONMENT.md`。

## 使用边界

原始目录没有任何业务代码，阶段 1 新建了同步接入接口和最小离线界面。应用入口暂用保留的 `unconfigured` 账号/学期命名空间，不写入演示数据，不访问网络，手动同步暂不可用。后续接入真实账号/学期时，应以实际 `CacheScope` 同时创建 CacheStore、SyncService 和 SyncViewModel；界面即可读取该作用域上次成功同步的快照。当前不是已经能从教务下载数据的成品。

缓存元数据包含 `last_sync_at`（Unix 毫秒时间戳）、`scope.accountID`、`scope.semesterID` 和 `schema_version`。默认存放于系统 Application Support 目录的 `XiCampus/AcademicCache/` 下；路径由系统 API 获取，文件名由账号/学期的 SHA-256 生成。凭据不进入缓存。

损坏 JSON 或作用域不符时，将原文件重命名为带 UUID 的 `.corrupt-*` 备份，返回无缓存；无法备份时保留原文件，阻止后续写入覆盖。无法读取的文件和不支持的 schema 保留原样，未来 schema 也禁止直接覆盖。写入异常只清理本次临时文件；进程被强制终止时可能留下 `.tmp`，读取始终忽略这些文件。测试通过写入检查点模拟中断，并另行验证遗留临时文件，不声称测试了真实断电。

同目录重命名保证读者看到完整旧文件或完整新文件；文件同步后再提交，不能据此承诺硬件故障下的绝对持久性。CacheStore actor 串行处理单实例访问；同一账号/学期应由应用共享一个实例。

参考：[Apple Application Support 目录说明](https://developer.apple.com/documentation/foundation/url/applicationsupportdirectory)、[SwiftPM 测试命令](https://docs.swift.org/main/documentation/packagemanagerdocs/swifttest/)。
