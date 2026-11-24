# 阶段 1：本地缓存实现与验证记录

日期：2026-11-24。

## 实现情况

原目录只有 DESIGN.md 和 PLAN.md，没有可改造的现有同步流程或启动流程。因此本阶段新建可供 iOS 使用的 Swift 核心模块、同步接入接口和最小 SwiftUI 应用入口。

- CacheStore：按账号和学期隔离 JSON 文件，默认位于应用的 Application Support 目录；记录完整数据、`last_sync_at`（Unix 毫秒）、学期标识和 `schema_version`。
- AtomicFileWriter：在目标文件同一目录写入独立临时文件，完成后刷盘并用 POSIX rename 原子替换。写入中断、取消或重命名失败均不覆盖旧缓存。
- 损坏缓存：备份为 `.corrupt-UUID` 文件，返回无缓存；备份失败保留原件并禁止覆盖。未知版本保留原文件，禁止旧程序直接覆盖未来版本。
- SyncService：由注入的 AcademicSyncing 接口获取完整数据，成功后保存缓存；抓取失败不执行缓存写入，落盘失败向上报告失败。
- SyncViewModel / ContentView：启动只读取并展示本地缓存，不发网络请求；同步成功且落盘后才更新展示数据，失败保留旧展示内容。
- 本次不实现真实教务协议、自动同步调度、网络探测或密码存储。应用入口尚未连接真实账号/学期，不提供虚假同步数据；这些不属于本阶段缓存实现。

## 新增文件清单

| 文件 | 用途 |
| --- | --- |
| `.gitignore` | 排除构建产物和个人 Xcode 状态 |
| `Package.swift` | 核心模块、开发入口和测试 target；不引入第三方依赖 |
| `README.md` | 使用方式、测试方式、缓存格式及当前边界 |
| `XiCampus/Models/AcademicSnapshot.swift` | 缓存作用域、完整数据及元数据模型 |
| `XiCampus/Models/SyncState.swift` | 首次使用、缓存、同步中、成功和失败状态 |
| `XiCampus/Storage/AtomicFileWriter.swift` | 临时文件写入及原子提交 |
| `XiCampus/Storage/CacheStore.swift` | 缓存读写、校验、隔离及损坏备份 |
| `XiCampus/Sync/SyncService.swift` | 可替换的抓取接口，成功后写缓存 |
| `XiCampus/ViewModels/SyncViewModel.swift` | 缓存优先启动及同步后的界面状态管理 |
| `XiCampus/Views/ContentView.swift` | 展示缓存课表、考试、成绩及同步状态 |
| `XiCampus/App/XiCampusApp.swift` | 最小应用入口 |
| `XiCampus.xcodeproj/project.pbxproj` | iOS App 工程，复用本地 Swift 包 |
| `XiCampus.xcodeproj/xcshareddata/xcschemes/XiCampus.xcscheme` | 共享的应用构建 scheme |
| `XiCampusTests/CacheStoreTests.swift` | 18 项缓存单元测试 |
| `XiCampusTests/SyncServiceTests.swift` | 5 项同步单元测试 |
| `XiCampusTests/SyncViewModelTests.swift` | 6 项启动与展示状态单元测试 |
| `scripts/test.sh` | 运行完整 Swift Testing 测试，兼容本机 CLT 的缺失辅助模块 |
| `docs/codex/STAGE1.md` | 本记录 |
| `docs/codex/ENVIRONMENT.md` | 已安装的 Xcode、SDK、模拟器及验证记录 |

原有 DESIGN.md、PLAN.md 未修改。

## 验证结果

| 验证 | 实际结果 |
| --- | --- |
| `bash scripts/test.sh` | 通过：完整 Xcode 27.2 / Swift 6.4.2 环境，macOS 上 3 个测试组、29 项测试、0 失败 |
| `swift build -c release --cache-path .build/cache --config-path .build/config --security-path .build/security -Xswiftc -module-cache-path -Xswiftc .build/ModuleCache` | 通过：完整 Xcode 工具链下，macOS arm64 的核心代码、SwiftUI 界面及开发应用入口构建成功 |
| `plutil -lint XiCampus.xcodeproj/project.pbxproj` | 通过：工程文件语法检查 |
| 共享 scheme 的 XML 解析、`bash -n scripts/test.sh` | 通过：XML 和脚本语法检查 |
| `xcodebuild -project XiCampus.xcodeproj -scheme XiCampus -destination 'generic/platform=iOS Simulator' -derivedDataPath .build/ios CODE_SIGNING_ALLOWED=NO build` | 通过：iOS Simulator 27.2 SDK，arm64 与 x86_64 构建成功，输出 BUILD SUCCEEDED |
| 模拟器安装与启动 | 通过：iPhone 18 Pro / iOS 27.2（24B8117）；simctl install、launch 均成功，随后 launchctl 查询确认应用进程仍在运行 |

缓存测试覆盖正常读写和元数据、完整旧/新文件可见性、半写入中断、提交前中断、真实重命名失败、孤立临时文件、损坏文件原样备份、备份失败、作用域隔离、未来版本保护及并发读写。同步测试验证失败时缓存字节、成功时间和文件修改时间不变，落盘失败不报告成功，取消不提交。启动测试确认展示缓存前不调用网络。

所有同步数据来自内存测试替身，不访问真实校园网。中断通过真实写入过程中的故障检查点模拟，未做真实断电或强杀进程测试。

最初仅有的 CLT 不提供 XCTest，Swift Testing 的可选 Foundation 覆盖模块也不完整，因此本阶段采用工具链自带 Swift Testing，并在测试脚本中保留 CLT 兼容参数。当前完整 Xcode 下使用原生测试框架，不启用这些兼容参数，不新增依赖。模拟器验证为安装、启动及进程存活检查，未声称运行了 iOS UI 自动化测试或真机测试。

## 验收与提交

- 已初始化本地 Git 仓库，当前分支为 `feature/offline-sync`；作者信息仅配置在本项目中。
- 已从 App Store 安装 Xcode 27.2，完成协议确认、系统授权、必需组件及 iOS 模拟器安装。环境详见 `docs/codex/ENVIRONMENT.md`。
- 单元测试、Release 构建、iOS 模拟器构建与启动检查均已通过，达到本阶段提交条件。
- 阶段提交说明为 `阶段1：本地缓存`；具体提交标识以 `git log` 为准。

当前不进入下一阶段。
