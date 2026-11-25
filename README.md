# 教务助手：当前 Expo 开发入口

根目录为 **Expo SDK 58 + TypeScript** 项目。当前四个底部标签为“课表、学习、学习通、我的”；学习内有“成绩、考试、图书馆”。未登录只能进入登录页；首次登录需校园网或学校 VPN，人工输入验证码。钥匙串有已验证账号且没有主动退出时，重启先恢复本地缓存，离线也能进入。真实数据查询仍需用户在校园网实测。设计同时遵守 [原设计](docs/codex/DESIGN.md) 和 [设计补充 V2](docs/codex/DESIGN_V2.md)，冲突以 V2 为准。

```sh
cd '/Users/zhuoan/Documents/项目——希校园'
npm install
```

- iPhone：安装/更新 App Store 的 Expo Go，运行 `npx expo start --tunnel ngrok`，用相机扫描终端二维码。如果首次提示安装 `@expo/ngrok`，按提示确认。
- Mac 日常模拟预览：运行 `npm run ios:preview`（本机连接、跳过 Expo CLI 联网、生产 JavaScript）。需要开发调试和演示开关时运行 `npm run ios`。切换前先在原终端按 Control+C，启动后保持终端开启。
- 验证：`npm test`、`npx tsc --noEmit`、`npm run lint`。
- 最后真机安装：配置 Xcode 的 Apple ID 签名、连接并信任 iPhone、开启开发者模式后，运行 `npx expo run:ios --device --configuration Release`。

`ios/`、`android/` 由 Expo 自动生成，已加入忽略规则，不提交。技术选型、文件映射、依赖和风险见 [阶段 0 计划](docs/codex/PLAN.md)。

登录时，设备本身需要接入校园网或学校 VPN。在独立登录页填写学号、密码，获取并填写验证码后登录；先尝试同步一次，再进入课表。教务密码和 Cookie 只保存到系统钥匙串；缓存文件不含这些秘密。HTTP 的 ATS 例外仅覆盖 `tjutcm.edu.cn` 及其子域。原有登录协议证据见 [真实登录说明](docs/codex/JIAOWU_LOGIN.md)，当前行为见 [阶段 5.1 计划](docs/codex/PLAN.md#阶段-51登录门禁与新标签结构文件-89)。

“我的”可立即同步、确认退出、清除缓存、保存课表设置、查看版本，以及验证绑定/解绑学习通账号。绑定学习通时会先通过公网验证手机号与密码，验证成功后才写入系统钥匙串，手机号中间四位打码。阶段 5.2 已加入课表周视图；阶段 5.4 已完成“学习”标签下的成绩（按学期分组、可选学期、学分加权平均绩点与总学分及等级考试成绩）、考试安排（按时间排序、北京时间倒计时、已结束折叠）以及图书馆座位预约内嵌网页（`http://yuyue.tjutcm.edu.cn/`，含返回/刷新/在 Safari 打开、校园网 Wi-Fi 失败提示与 Cookie 持久化）；阶段 5.5 已完成“学习通”标签页，支持在公网只读同步各门进行中课程的作业（快到期未交自动标红）与在线考试、下拉刷新、30 分钟同步节流、会话过期自动重登一次及离线缓存展示。退出会清除教务密码、Cookie、学习通绑定和本地缓存；取消退出则保留账号与数据。

教务数据页保留原读取与取消操作，新增缓存读回；离线/同步失败不覆盖缓存。恢复后延迟 3 秒检查，自动成功间隔 6 小时、前台每 60 秒检查，手动同步绕过时间限制。系统挂起后的后台执行未接入；验证码过期时仍需用户手动重新登录，不自动提交密码。方案 A、请求字段和原解析证据见 [阶段 5 接口说明](docs/codex/EDU_API.md)。

查看本阶段效果：合并 PR 后，在项目目录依次运行 `git pull`、`npm install`、`npx expo start -c`，按 `i` 在 iOS 模拟器中打开，或用 iPhone Expo Go 扫码。未登录会看到登录页；开发模式可点“开发预览 · 查看虚构演示”检查新标签。浏览器仅支持界面预览，真实钥匙串登录与内嵌网页请用原生端；ATS 更改在自建 Release 中需重新生成原生配置。

## 阶段 5.2 & 5.4：看课表周视图与学习页

合并代码后，依次运行 `git pull`、`npm install`、`npx expo start -c`，按 `i` 打开模拟器或用 iPhone Expo Go 扫码。在开发模式点“查看虚构演示”，即可预览课表周视图、学期成绩与等级考试演示数据、考试倒计时与已结束折叠列表。

- 左右滑动或用前后周按钮换周；点周数任选一周，“回到本周”返回今天所在周。今天按北京时间高亮；开学日期缺失时可先按周次浏览。
- 点课程看教师、完整教室、钟点、星期、节次和周次。角标表示该区间有多门课，详情列出全部；只有本周实际重叠才提示冲突。
- 点“设置”进入“我的”，切换非本周灰色课、周末，或填写开学日期；设置按学期保存，返回课表即生效。第 1 周按开学日期所在的周一开始。
- 在“学习”页切换“成绩 / 考试 / 图书馆”：成绩页可查看各学期学分加权平均绩点、总学分、课程性质及“等级考试”分组；考试页查看即将到来的考试倒计时与底部折叠的已结束考试；图书馆页在连接学校校园网 Wi-Fi 时可直接手动登录选座并持久化保存登录 Cookie。
- 请重点在手机检查：快速连续滑动是否流畅且日期不乱；同名课颜色是否固定；灰色课与周末开关；冲突角标是否漏课；晚间三节课是否完整；多学期成绩切换与等级考试读取；校园网 Wi-Fi 下图书馆网页加载与登录保持；窄屏/系统大字号和深色模式下文字、教室号、弹窗是否可读。

录制未提供学校实际节次钟点，当前回退到 [独立时间配置](src/config/periodTimes.ts) 中明确标注的通用示例，不能把它当成学校作息。请按实际学校时间修改该文件；若教务页面有明确的逐节时间映射，则优先读取并随学期缓存。没有钟点的第 12—20 节显示未配置，不猜测。缺失学期结束信息时不拿最后排课周冒充放假日期。

GitHub 开源参考、协议和验证记录见 [PLAN.md](docs/codex/PLAN.md#阶段-52课表周视图)。完整网格与周分页均自行实现，没有添加课程表组件库或 pager 依赖。新增官方 `expo-system-ui` 用于 Android 原生构建的自动深色模式；所有依赖仍兼容 Expo Go，本地 Xcode 免费 Apple ID 安装流程不变。

## 以下为历史 Swift 工程说明

以下构建命令、配置路径和阶段 1—5 记录仅适用于保留的 Swift 工程，不代表已移植到 Expo。当前开发请使用上面的 Expo 入口。

# 希校园（历史 Swift 实现）

iOS 优先的教务离线客户端。当前已实现本地缓存、可达性检测、网络通知、自动同步调度、状态界面和 Keychain 凭据存储；真实教务登录/抓取客户端及应用内 VPN 尚未接入。

## 当前代码

- `XiCampus/Storage/`：按账号和学期隔离的 JSON 缓存；同目录临时写入、刷盘后原子重命名；损坏文件备份。
- `XiCampus/Models/`：课表、考试、成绩、缓存元数据和同步状态。
- `XiCampus/Sync/SyncService.swift`：接收可注入的完整抓取结果，会话失效时重新登录一次，仅成功时保存快照。
- `XiCampus/Sync/SyncScheduler.swift`、`SyncClock.swift`：启动 3 秒检查、网络/前台触发、6 小时自动节流、10 秒合并与单任务互斥。
- `XiCampus/Logging/SyncLogger.swift`：仅记录固定类别，避免凭据和原始错误进入日志。
- `XiCampus/Security/`：系统 Keychain 保存账号密码；迁移时先保存并读回核对，再清理匹配的旧明文记录；失败不回退到明文存储。
- `XiCampus/ViewModels/`、`XiCampus/Views/`、`XiCampus/App/`：缓存优先展示、调度生命周期及手动失败提示；自动失败不弹窗。
- `XiCampusTests/`：缓存、同步及启动状态的单元测试；所有数据来自测试替身，无真实网络访问。
- `XiCampus/Networking/`：HEAD/GET 可达性探测、系统网络变化通知、Windows netsh SSID 解析；属于独立的 XiCampusConnectivity 库。
- `XiCampus/Configuration/`：全部 R6 默认值及校验；从系统 Documents 下的 `XiCampus/sync-config.json` 读取可编辑配置。首次运行从原 UserDefaults 偏好或默认值生成文件；有效文件优先，错误时保留原文件并提示、回退到原偏好。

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

当前已在 Xcode 27.2 / Swift 6.4.2 下通过 138 项单元测试、macOS Release 构建及 iOS 模拟器 Debug/Release 构建。调度使用 mock 与假时钟，Keychain 使用系统调用替身，不读写个人钥匙串；完整记录见 `docs/codex/STAGE5.md`。验收清单为 `docs/codex/ACCEPTANCE_CHECKLIST.md`，用户说明为 `docs/codex/USER_GUIDE.md`。真实教务客户端缺失，端到端验收尚未全部通过。本机未执行 Windows 原生构建、iOS 真机或分发验证。

## 使用边界

应用入口暂用保留的 `unconfigured` 账号/学期命名空间，调度器明确为未配置客户端状态，手动按钮保持不可用。接入真实客户端时，应以实际账号/学期创建同一份 CacheStore，并将 `SyncService(client:cache:)` 注入 SyncScheduler，再交给 SyncViewModel。客户端须以 `AcademicSyncError.sessionExpired` 表示会话失效，并实现 `relogin(for:)`；没有实现时返回需要用户登录，不会伪装成功。

同步状态区显示“首次使用 / 离线使用缓存 / 同步中 / 已是最新 / 同步失败”，首次使用和登录失效另有说明。更新时间按设备时区固定显示 `上次更新：yyyy-MM-dd HH:mm`，无缓存时显示“上次更新：尚未更新”。手动同步通过调度器执行，不受 6 小时限制，同步中禁用按钮；手动普通失败显示校园网/VPN 重试提示，自动失败不弹窗。

`CredentialStore.save/load/delete` 是后续真实登录客户端的凭据入口，账号密码放在应用私有 Keychain 数据项中，禁止新增 JSON / UserDefaults 密码写入。启动先展示缓存，再做凭据迁移准备；迁移未完成时暂不启动同步，页面显示非弹窗说明。项目历史没有明文凭据存储格式；兼容迁移器只检查本应用的 `XiCampus.credentials.account` / `XiCampus.credentials.password` 两个明确约定键，成功核对 Keychain 内容后删除它们，不扫描其他应用、任意文件或无关设置。Keychain 不可用、内容冲突或核对失败时保留记录并等待重试，不能声称这些异常情况下已经清理明文。

默认配置为 `probe_url = http://jiaowu.tjutcm.edu.cn/`、`probe_timeout_ms = 3000`、`campus_ssids = []`、`min_sync_interval = 21600` 秒、`network_poll_sec = 60`、`auto_sync_enabled = true`。iOS / macOS 跳过 SSID，Windows 读取并解析 netsh 输出。调度器通过 `NetworkWatcher.subscribe()` 接收可独立取消的通知，统一重新探测后执行同步；手动同步绕过自动时间限制。配置变更后需要重建调度器或重启应用。

本机 macOS 开发入口的配置完整路径为 `/Users/zhuoan/Documents/XiCampus/sync-config.json`；已创建默认文件。iPhone 安装运行后，在“文件 → 浏览 → 我的 iPhone → 希校园 → XiCampus → sync-config.json”修改。沙盒实际绝对路径由设备分配，不硬编码。iOS 不需要填写校园 SSID，保持 `[]` 即可。完整 JSON 模板见 `docs/codex/sync-config.example.json`；模板自身不会被 App 当作配置读取。配置仅保存非敏感同步设置，账号密码仍由 Keychain 管理。

本机“安全接入”为天融信 TopSAP；用户确认网关 `https://vpn.tjutcm.edu.cn`。已支持相同 SSID 下 VPN 恢复可达性、以及从 VPN 应用返回时再次检查。真正的应用内 VPN 还需要兼容网关的协议/SDK和证书校验资料，具体证据与拟定接入步骤见 `docs/codex/VPN_INTEGRATION.md`。当前后台执行指异步、不阻塞界面；进入系统后台停止任务，返回前台恢复，尚未接入 iOS 系统后台刷新任务。

缓存元数据包含 `last_sync_at`（Unix 毫秒时间戳）、`scope.accountID`、`scope.semesterID` 和 `schema_version`。默认存放于系统 Application Support 目录的 `XiCampus/AcademicCache/` 下；路径由系统 API 获取，文件名由账号/学期的 SHA-256 生成。凭据不进入缓存。

损坏 JSON 或作用域不符时，将原文件重命名为带 UUID 的 `.corrupt-*` 备份，返回无缓存；无法备份时保留原文件，阻止后续写入覆盖。无法读取的文件和不支持的 schema 保留原样，未来 schema 也禁止直接覆盖。写入异常只清理本次临时文件；进程被强制终止时可能留下 `.tmp`，读取始终忽略这些文件。测试通过写入检查点模拟中断，并另行验证遗留临时文件，不声称测试了真实断电。

同目录重命名保证读者看到完整旧文件或完整新文件；文件同步后再提交，不能据此承诺硬件故障下的绝对持久性。CacheStore actor 串行处理单实例访问；同一账号/学期应由应用共享一个实例。

参考：[Apple Application Support 目录说明](https://developer.apple.com/documentation/foundation/url/applicationsupportdirectory)、[SwiftPM 测试命令](https://docs.swift.org/main/documentation/packagemanagerdocs/swifttest/)。
