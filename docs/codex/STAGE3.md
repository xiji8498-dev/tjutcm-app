# 阶段 3：自动同步调度

日期：2026-11-24。

## 实现结果

新增 SyncScheduler actor，将网络通知、独立可达性检测、SyncService 和缓存成功时间串联起来。自动与手动入口共用同一个任务槽，检查网络、重新登录、抓取和落盘均在互斥范围内。

### R4：触发与时间规则

- 先由界面读取并发布本地缓存，再启动调度与网络监听；启动检查固定延迟 3 秒，属于设计要求的 2～5 秒范围。
- 网络变化、进入配置中的校园 SSID 都会通知调度器。初始网络通知只建立基线，冷启动早期的事件合并进 3 秒检查。
- 返回应用前台也重新请求检查，覆盖从 TopSAP 返回后 Wi-Fi 名称未变、系统未报告标准 VPN 服务事件的情况。重新检查仍遵守自动节流、去抖和互斥。
- 每一次真正开始的同步都先重新调用 ReachabilityProbe，不信任 NetworkWatcher 先前的可达性提示；即使 SSID 不在校园列表，只要教务可达就允许继续。
- 从缓存的 `last_sync_at` 恢复上次成功时间；不足 `min_sync_interval`（默认 6 小时）跳过自动同步，恰好到边界时允许。只有 SyncService 成功落盘后才更新成功时间。
- 10 秒内的自动触发合并：首次可执行触发立即运行，期间保留至多一个待处理触发，在下个允许时刻重查，避免“刚离线检查完就接通 VPN”被永久忽略。校园网进入事件优先保留。
- 运行期间的自动触发合并等待；不会排队启动多个同步。手动请求可绕过自动时间限制，正在运行时加入同一个任务，返回同一完成结果。
- `auto_sync_enabled = false` 时不安排启动同步，网络或前台事件也不触发同步，手动入口仍可用。网络监听本身仍可提供可达性通知。
- 停止时取消计时器、订阅和未完成任务；任务尚未退出时继续占用互斥槽，防止不及时响应取消的客户端与新任务并行。重新启动会建立新的订阅和 3 秒检查。
- 时间窗口使用单调时钟，持久化成功时间使用 Date；设备墙上时钟回拨时允许重新检查，避免长期被未来的旧时间戳阻塞。

### R5：失败与界面

- 自动离线、普通失败和重新登录失败仅记录固定类别日志，更新页面状态，不设置弹窗消息。
- 手动失败显示设计指定的“当前无法连接教务系统，请连接校园网或学校 VPN 后重试”。首次无缓存且离线时显示首次同步说明。
- AcademicSyncing 新增 `relogin(for:)`。客户端用 `AcademicSyncError.sessionExpired` 表示会话失效，SyncService 只重新登录一次，再重试一次抓取；登录失败或再次失效返回 loginRequired。
- 普通网络、解析或落盘错误不触发重新登录。重新登录及抓取期间不修改缓存；取消与失败均保留上次有效缓存。
- 仍需用户登录时，页面显示“登录已失效，请重新登录”；只有手动操作会弹出提示。
- 调度、网络和缓存 IO 位于 actor / async 流程中，界面仅在 MainActor 接收值更新；同步完成后的序号保护可防止较早的“同步中”通知覆盖新的成功状态。
- 日志 API 仅接受枚举类别，不接受账号、密码、Cookie、Token 或原始服务端错误，避免异常内容泄露凭据。

## 真实客户端与 iOS 生命周期边界

项目目前仍没有真实教务登录/抓取客户端。应用入口明确保留 `service: nil` 的未配置状态，手动按钮保持不可用；不会返回演示数据或将未配置状态当作同步成功。接入真实客户端时，用同一个缓存实例创建 `SyncService(client:cache:)` 并注入调度器；本次测试已用 mock 客户端验证完整串联流程和重登重试。

本阶段的“后台执行”指异步执行、不阻塞界面。应用进入系统后台会停止监听与未完成任务，返回前台恢复；尚未实现由 iOS 系统调度的 BGAppRefreshTask，也没有承诺锁屏或挂起后持续运行。

用户提出将 TopSAP 的接入能力集成进 iOS 软件。已识别本机客户端，并增加“相同 SSID 下 VPN 可达性改变”和“返回前台无网络事件”测试；真正内置 VPN 的协议/SDK 依赖及方案见 `docs/codex/VPN_INTEGRATION.md`，它尚未作为可运行 VPN 功能实现。

## 文件清单

| 文件 | 改动 |
| --- | --- |
| XiCampus/Sync/SyncScheduler.swift | 新增调度、节流、合并触发、互斥、通知和停止/恢复 |
| XiCampus/Sync/SyncClock.swift | 新增可注入的时间与异步等待接口 |
| XiCampus/Logging/SyncLogger.swift | 新增固定类别日志 |
| XiCampus/Storage/AcademicCaching.swift | 新增缓存协议，支持内存 mock |
| XiCampus/Storage/CacheStore.swift | 实现缓存协议，原有格式与原子写入逻辑不变 |
| XiCampus/Sync/SyncService.swift | 新增会话失效分类和一次重新登录重试 |
| XiCampus/Networking/NetworkWatcher.swift | 新增可替换监听协议、独立可取消订阅，支持恢复 |
| XiCampus/Models/SyncState.swift | 新增需要重新登录的状态 |
| XiCampus/ViewModels/SyncViewModel.swift | 缓存优先、订阅调度状态、手动提示、前台恢复与序号保护 |
| XiCampus/Views/ContentView.swift | 接入手动操作的原生提示框 |
| XiCampus/App/XiCampusApp.swift | 组装调度依赖，接入场景生命周期 |
| Package.swift | Core 依赖 Connectivity，保持网络库独立 |
| XiCampusTests/SchedulerTestSupport.swift | 假时钟、内存缓存、客户端/网络/日志 mock |
| XiCampusTests/SyncSchedulerTests.swift | 16 项调度测试 |
| XiCampusTests/ReloginTests.swift | 7 项重新登录测试 |
| XiCampusTests/SyncViewModelTests.swift | 原有 6 项更新为 mock 探测/假时钟，新增 8 项界面及前台恢复测试 |
| XiCampusTests/NetworkWatcherTests.swift | 新增取消后重新订阅测试 |
| README.md、docs/codex/STAGE3.md、docs/codex/VPN_INTEGRATION.md | 更新行为、验证与应用内 VPN 接入说明 |

新增第三方依赖：0。

## 验证结果

| 检查 | 结果 |
| --- | --- |
| `bash scripts/test.sh` | 10 组、100 项测试全部通过，新增 32 项，原有 68 项回归通过 |
| `swift build -c release --cache-path .build/cache --config-path .build/config --security-path .build/security -Xswiftc -module-cache-path -Xswiftc .build/ModuleCache` | macOS arm64 Release 构建通过 |
| `xcodebuild -quiet -project XiCampus.xcodeproj -scheme XiCampus -destination 'generic/platform=iOS Simulator' -derivedDataPath .build/ios CODE_SIGNING_ALLOWED=NO build` | iOS 模拟器构建通过，退出码 0 |

调度与重新登录测试使用假时钟、内存缓存及全部 mock 客户端，不等待真实的 3 秒、10 秒或 6 小时，不访问教务或 VPN，不依赖校园网。已验证：启动延迟、6 小时边界、手动绕过、10 秒合并、探测与同步互斥、取消期间互斥、VPN/SSID 场景、自动开关、写入失败、重新登录次数、自动不弹窗及界面可响应。

上述通过结果不代表已验证真实教务认证或真实 VPN 隧道。另行开展的公开 VPN 资料调研与匿名 HTTPS 诊断记录在接入方案中，不属于单元测试。

本阶段提交说明：`阶段3：自动同步调度`。不进入下一开发阶段。
