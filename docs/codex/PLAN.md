# 教务同步调研与实施计划（iOS 优先）

调研日期：2026-11-24。

## 调研范围与结论

- 当前目录：`/Users/zhuoan/Documents/项目——希校园`。
- 调研开始时，目录为空，包括隐藏文件在内，没有源码、工程文件、依赖清单、测试、构建脚本或 `.git`，也没有 `AGENTS.md`。
- 已将用户提供的设计文档保存为 `docs/codex/DESIGN.md`，保留原文中的 Windows 规则；本文件单独说明 iOS 适配建议。
- 因此，本次不能定位“已有实现”，也不能确认已有技术栈。下面的文件布局和技术选择均为建议，不代表已经创建或实现。
- 本次仅新增设计和计划两份文档，不创建业务代码、不安装软件、不请求真实教务系统、不使用真实账号。

## 1. 技术栈：现状与建议

| 项目 | 当前核实结果 | 若从零搭建，建议采用 |
| --- | --- | --- |
| 语言 | 无源码，无法识别 | Swift；使用 async/await 与 actor 管理异步同步及共享状态 |
| 界面框架 | 无现有框架 | SwiftUI；同步状态由主线程上的视图模型驱动 |
| 网络 | 无现有实现 | Foundation 的 URLSession；Network 的 NWPathMonitor 监听网络变化 |
| 本地存储 | 无现有存储 | Codable JSON + FileManager；先采用简单的文件快照，不引入数据库 |
| 凭据 | 无现有实现 | Security 框架的系统 Keychain |
| 打包方式 | 无 Xcode 工程、签名配置或流水线 | Xcode 原生 iOS App 工程；模拟器构建用于验证，后续通过签名归档导出 IPA、TestFlight 或 App Store 分发 |
| 运行平台 | 尚无可运行应用 | 首期 iOS；最低版本、Bundle ID、签名团队待建工程阶段确定 |
| 测试 | 无测试工程 | XCTest + URLProtocol 网络替身，时钟、网络事件、缓存目录和凭据接口可注入 |

当前电脑的 `xcode-select -p` 指向 `/Library/Developer/CommandLineTools`，`xcrun --find swift` 能找到 Swift 工具。尚未核实完整 Xcode、iOS SDK、模拟器和签名环境是否可用；不能据此声称已经具备 iOS 构建环境。当前阶段无需下载工具。

## 2. 现有功能分别在哪些文件

| 功能 | 现有文件 | 调研结果 |
| --- | --- | --- |
| 教务登录 | 无 | 未发现登录、验证码、会话或 Cookie 管理代码 |
| 数据抓取 | 无 | 未发现课表、考试、成绩接口、HTML 解析器或响应样本 |
| 数据存储 | 无 | 未发现 JSON、SQLite、Core Data、SwiftData 等实现 |
| 界面刷新 | 无 | 未发现应用入口、页面、状态管理或通知代码 |
| 配置 | 无 | 未发现 Info.plist、配置文件、环境变量说明或默认配置 |

不能直接执行设计中的“复用现有登录和抓取逻辑”。若用户另有原项目，后续需先读取实际源码，再调整此计划；如果确实从零开发，则需要另行完成登录与抓取能力。

## 3. 各模块拟放置的文件及实现边界

以下以 `XiCampus` 为暂定工程目录名；所有业务文件均为**拟新建**，本次没有创建。当前没有可修改的已有业务文件。

| 设计模块 / 配套内容 | 拟定文件 | 新建或修改 | 职责及对应规则 |
| --- | --- | --- | --- |
| CacheStore | `XiCampus/Storage/CacheStore.swift` | 新建 | R1：读取、校验、备份损坏文件、写入同目录临时文件后原子替换；失败保留上一份有效缓存 |
| 缓存与教务数据模型 | `XiCampus/Models/AcademicSnapshot.swift` | 新建 | 定义课表、考试、成绩及数据包；保存 `last_sync_at`、学期标识、`schema_version`；按账号和学期隔离 |
| ReachabilityProbe | `XiCampus/Networking/ReachabilityProbe.swift` | 新建 | R2：HEAD，失败回退 GET，超时控制，核对最终 URL 主机；异常返回 false；禁止用系统响应缓存冒充可达性 |
| NetworkWatcher | `XiCampus/Networking/NetworkWatcher.swift` | 新建 | R3：NWPathMonitor 监听系统网络变化；iOS 按非 Windows 规则跳过 SSID，不执行 netsh，不新增 SSID 权限 |
| SyncScheduler | `XiCampus/Sync/SyncScheduler.swift` | 新建 | R4：启动延迟、网络事件、回到前台、手动触发统一入口；6 小时节流、10 秒去抖、单任务互斥；所有同步先探测 |
| SyncService | `XiCampus/Sync/SyncService.swift` | 新建 | 组织一次登录与全量抓取；会话失效仅重登录一次；返回完整且校验通过的数据包，由调度器提交缓存 |
| 登录与会话 | `XiCampus/Networking/JiaowuClient.swift` | 新建 | 对接真实教务协议，管理会话及登录失效识别；目前没有协议样本，不能编造接口、表单参数或验证码流程 |
| 数据抓取与解析 | `XiCampus/Networking/JiaowuParser.swift` | 新建 | 从实际响应解析课表、考试和成绩；JSON 或 HTML 的具体方式待响应样本核实 |
| CredentialStore | `XiCampus/Security/CredentialStore.swift` | 新建 | R7：用 Keychain 保存、读取和删除账号密码；不写入普通 JSON 或 UserDefaults；限制凭据访问范围 |
| 同步状态模型 | `XiCampus/Models/SyncState.swift` | 新建 | 表达首次使用、离线使用缓存、同步中、已是最新、同步失败，以及上次成功时间和需要重新登录状态 |
| 状态及界面刷新 | `XiCampus/ViewModels/SyncViewModel.swift` | 新建 | 主线程发布状态；启动先加载缓存；同步并成功落盘后再展示新快照；手动失败显示指定提示 |
| SyncStatus 界面 | `XiCampus/Views/SyncStatusView.swift` | 新建 | 显示状态、上次成功时间、手动同步按钮；同步中避免重复操作；自动失败不弹窗 |
| 首屏与入口接线 | `XiCampus/Views/ContentView.swift`、`XiCampus/App/XiCampusApp.swift` | 新建 | 先展示缓存，再安排启动检查；把网络、生命周期、手动操作接入同一个调度器 |
| 系统后台刷新接线 | `XiCampus/Sync/BackgroundRefreshCoordinator.swift` | 新建 | 注册及请求 BGAppRefreshTask；处理系统到期取消并报告任务完成；复用同一个互斥调度入口 |
| 默认配置和偏好 | `XiCampus/Configuration/SyncConfiguration.swift` | 新建 | R6：集中定义默认值；UserDefaults 仅保存非敏感用户设置；校验超时、间隔和 URL |
| 平台配置 | `XiCampus/Resources/Info.plist`、`XiCampus.xcodeproj/project.pbxproj` | 新建 | 配置应用与测试 target、后台刷新能力和任务标识；核实 HTTPS 后再决定是否需要单域 HTTP ATS 例外 |
| 脱敏日志 | `XiCampus/Logging/SyncLogger.swift` | 新建 | R5/R7：记录触发原因、结果和错误类别，不记录密码、Cookie、Token、请求体或敏感页面内容 |
| 网络测试替身 | `XiCampusTests/Support/MockURLProtocol.swift` | 新建 | R8：拦截测试网络请求，返回固定响应、重定向和错误，禁止测试访问真实校园网 |
| 模块测试 | `XiCampusTests/CacheStoreTests.swift`、`ReachabilityProbeTests.swift`、`SyncSchedulerTests.swift`、`SyncServiceTests.swift`、`CredentialStoreTests.swift`、`SyncViewModelTests.swift`（均在 `XiCampusTests/` 下） | 新建 | 覆盖缓存失败、探测回退、节流互斥、重新登录、凭据错误和界面状态 |

### iOS 下的执行约定

- 缓存放在应用沙盒的 Application Support 子目录，通过系统 API 获取路径；不要套用 `%APPDATA%` 或硬编码设备路径。该目录适合应用必需的持久文件，参见 [Apple 文件系统说明](https://developer.apple.com/documentation/foundation/using-the-file-system-effectively)。账号密码不属于缓存数据。
- 冷启动先读本地快照并展示，之后在 2～5 秒安排首轮检查。采用首个事件触发、随后 10 秒合并重复事件的策略，避免再叠加 10 秒启动等待；所有入口共享互斥保护。6 小时仅限制自动同步，时间以成功落盘的 `last_sync_at` 为准。
- 使用 [NWPathMonitor](https://developer.apple.com/documentation/network/nwpathmonitor/) 接收网络变化；网络可用只能作为触发信号，不能代替对教务域名的实际探测。VPN 接通也必须以探测结果为准。
- iOS 不读取 SSID，`campus_ssids` 保留为空，不参与 iOS 的允许同步判断。`network_poll_sec = 60` 保留为配置，但有系统网络事件时不启用轮询；不能承诺锁屏或挂起后每 60 秒运行。
- 前台运行期间，网络请求和解析异步执行，不阻塞 UI。应用挂起后，自动刷新依赖系统分配的后台机会；[后台任务的 earliestBeginDate](https://developer.apple.com/documentation/backgroundtasks/bgtaskrequest/earliestbegindate) 不是保证执行时间。回到前台时补做符合节流规则的检查。
- BGAppRefreshTask 的注册、再次调度、到期取消和任务完成回报，按 [Apple 后台刷新示例](https://developer.apple.com/documentation/uikit/using-background-tasks-to-update-your-app) 接入。后台被终止时不提交不完整快照。
- 任何模块失败都不清空缓存；仅在所需数据全部成功且落盘成功后发布新状态和成功时间。无缓存且不可达时展示设计指定的首次使用提示。
- 自动失败仅记录脱敏日志和更新状态；登录重试失败通过非弹窗状态提示需要重新登录，避免与“自动失败不弹窗”冲突。手动触发再给出相应提示。
- 配置默认值保持原设计：`probe_url = http://jiaowu.tjutcm.edu.cn/`，`probe_timeout_ms = 3000`，`campus_ssids = []`，`min_sync_interval = 21600` 秒，`network_poll_sec = 60`，`auto_sync_enabled = true`。

## 4. 需要新增的依赖和理由

**目前建议新增第三方运行时依赖：0 个；本次实际安装：0 个。**

| 系统能力 / 工具 | 用途 | 是否第三方依赖 |
| --- | --- | --- |
| SwiftUI、Foundation | 界面、异步 HTTP、JSON、文件和配置 | 否，Apple SDK 自带 |
| Network | 网络变化通知 | 否，Apple SDK 自带 |
| Security / Keychain Services | 加密保存账号密码，参见 [Keychain 官方说明](https://developer.apple.com/documentation/security/keychain-services) | 否，Apple SDK 自带 |
| BackgroundTasks | 申请系统允许的后台刷新时机 | 否，Apple SDK 自带 |
| OSLog | 统一脱敏日志 | 否，Apple SDK 自带 |
| XCTest、URLProtocol | 测试和可替换网络层，参见 [URLProtocol 官方说明](https://developer.apple.com/documentation/foundation/urlprotocol) | 否，Apple SDK 自带 |
| 完整 Xcode + iOS SDK / 模拟器 | 后续创建工程、编译和模拟器验证；当前选中的仅是命令行工具路径 | 开发工具，届时核实是否需要安装 |

仅当真实教务页面确认为复杂 HTML、且系统能力无法可靠解析时，再评估一个 HTML 解析库（例如 SwiftSoup）。本次不确定版本、不加入依赖；不能在未见页面结构前假定必须引入。暂不引入 Alamofire、数据库、跨平台框架、Keychain 封装库或常驻后台服务。

## 5. 风险与待核实事项

1. **缺少项目基础。** 当前是空文件夹，任务实际涉及新建 iOS 工程而非改造现有应用；所有“已有逻辑复用”和现有测试、构建验证均无法完成。若之后提供源码，需重新核对技术栈和文件映射。
2. **iOS 无法保证连上校园网就立即在挂起状态同步。** 网络监听不是常驻服务，后台任务也不是定时器。可承诺前台异步同步、回到前台补查以及系统允许时尝试后台刷新；不能承诺锁屏后精确轮询或每 6 小时必定更新。该差异需要在后续实施范围中明确。
3. **教务协议未知。** 登录地址、验证码、统一身份认证、Cookie 生命周期、接口格式、页面编码和学期参数均未核实。真实开发需要学校网络或 VPN 下取得脱敏的协议说明/响应样本；测试仍使用 mock。不能把可达性成功视为登录成功。
4. **原设计使用 HTTP。** [Apple ATS 默认要求安全连接](https://developer.apple.com/documentation/security/preventing-insecure-network-connections)。需先确认教务是否支持可用 HTTPS；若确实只有 HTTP，再考虑仅针对该域名的 ATS 例外及上架说明。Keychain 只解决落盘凭据保护，无法保护明文 HTTP 传输中的密码和会话；校园网或 VPN 也不能代替这一核实。
5. **可达性可能误判。** 跨域认证重定向按 R2 返回 false，但同域错误页或维护页仍可能满足 R2；收到同域 HTTP 错误响应按原规则表示“可达”，不表示能抓取数据。探测避免附带账号密码和业务会话，登录由 SyncService 单独判断。
6. **超时与 HEAD 回退边界。** 原文未明确 3 秒是单次请求还是整次探测总预算，也未定义 HEAD 的哪些 HTTP 状态需要回退。建议探测总预算 3 秒、HEAD 使用部分预算并留时间给 GET；HEAD 被拒绝（如 405/501）或传输失败时回退。具体预算分配在实现前明确并用 mock 验证，避免实际耗时变成 6 秒或重定向后无限延长。
7. **去抖、节流和手动同步的交互。** 启动延迟不应被重复事件不断延长；手动触发绕过 6 小时间隔，但仍遵守单任务互斥并合并重复点击。自动同步关闭后，手动入口仍保留。需注入时钟验证边界，防止设备时间变化造成长期跳过。
8. **缓存一致性与账号隔离。** 课表、考试、成绩中任一部分失败不能把另一部分新数据拼成“完整成功”；切换账号后不得显示上个账号的内容；换学期、版本迁移、磁盘满、原子替换失败和损坏文件备份失败均需降级处理，不能丢弃仍可读的旧缓存。
9. **锁屏数据访问。** Keychain 与缓存文件的保护等级会影响后台读取；应在安全性与后台需求之间选择适当等级。设备尚未首次解锁、凭据不可用或系统取消任务时，保留缓存并等待下次机会，不反复弹窗或重试。
10. **日志与隐私。** URL 查询参数、响应页面、学号和分数也可能泄露个人信息；日志优先记录错误类别，不输出原始请求和响应。缓存应采用系统文件保护，并明确用户退出/切换账号时的处理方式。
11. **真机与分发环境未核实。** 模拟器无法替代校园网/VPN、锁屏与系统后台调度的真机验收。尚无签名团队、Bundle ID、最低 iOS 版本或发布目标，也未验证完整 Xcode 环境。
12. **Git 提交暂不可执行。** 当前没有 `.git`，之前的备份提交及 `feature/offline-sync` 分支未建立。本次不初始化 Git，也未声称已提交。后续建立仓库或接入实际仓库后，再按原设计每阶段使用中文提交说明。

### 后续验证安排（本次不执行）

- 缓存：离线启动、首次无缓存、损坏备份、版本不兼容、写入失败保留旧数据、账号和学期隔离。
- 探测：HEAD 成功、拒绝后 GET 回退、超时、DNS 错误、跨域重定向、同域错误响应；请求不使用旧响应缓存。
- 调度：启动延迟、10 秒事件合并、6 小时边界、手动绕过节流、VPN 场景、自动同步关闭、后台到期取消、同时触发只执行一次。
- 同步：登录失效只重试一次、解析失败、部分抓取失败、落盘失败不更新成功时间；自动失败无弹窗，手动失败和首次使用显示指定中文提示。
- 凭据：使用可替换接口测试错误处理；后续在隔离测试条目上验证 Keychain，不触碰真实账号。
- 工程具备后执行全部测试和模拟器构建；签名配置具备后验证真机归档。当前没有任何现有测试或构建可运行，不能标记“全部通过”。

本次调研到此停止，等待用户下一条消息，不启动实现。
