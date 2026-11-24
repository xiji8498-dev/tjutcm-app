# 阶段 4：界面状态与安全

日期：2026-11-24。

## 界面与失败提示（R5）

- 新增 SyncStatusView，沿用现有 SwiftUI 列表风格。状态标题分别为“首次使用”“离线使用缓存”“同步中”“已是最新”“同步失败”；需要重新登录时，标题为“同步失败”，下方显示“登录已失效，请重新登录”。
- 首次无缓存时，标题下方显示“首次使用请连接校园网或 VPN 完成一次同步”。
- 更新时间显示 `上次更新：yyyy-MM-dd HH:mm`，使用设备当前时区、公历及固定数字格式；无缓存时显示“上次更新：尚未更新”。失败保留原快照与时间。
- 手动按钮继续调用 SyncScheduler，绕过自动同步的 6 小时限制。同步中显示进度指示，按钮禁用，视图模型也阻止重复进入；完成或失败后恢复按钮。
- 手动普通失败显示“当前无法连接教务系统，请连接校园网或学校 VPN 后重试”；无缓存且离线时使用首次同步说明；重登失败使用需要重新登录的提示。
- 自动失败只更新页面状态及固定类别日志，不设置弹窗消息。仍沿用阶段 3 的一次重新登录、互斥及成功后更新缓存规则。

## 系统凭据与迁移（R7）

新增 CredentialStore actor，提供 `save/load/delete` 和启动迁移准备。账号和密码均编码进系统 Keychain 的 value data；Keychain service 为 `com.xicampus.credentials.v1`，account 元数据为固定的 `teaching-system`，不用真实账号作为元数据。不写入普通文件或新 UserDefaults 项。

使用系统 Security / LocalAuthentication 框架，无第三方依赖。Keychain 项为 generic password，设为 `kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`，关闭 iCloud 同步，不设置共享 access group。该保护等级允许设备首次解锁后后台访问，但不迁移到另一台设备；macOS 使用 Data Protection Keychain。[Apple 访问等级说明](https://developer.apple.com/documentation/security/ksecattraccessibleafterfirstunlockthisdeviceonly)、[macOS 属性说明](https://developer.apple.com/documentation/security/ksecattraccessible)

读取/更新/删除采用禁止交互的 LAContext，Keychain 不可用时返回明确失败，不在自动流程中弹出认证请求，不降级为明文。[Apple 认证上下文](https://developer.apple.com/documentation/security/ksecuseauthenticationcontext)、[禁止交互属性](https://developer.apple.com/documentation/LocalAuthentication/LAContext/interactionNotAllowed)

更新使用 SecItemUpdate，只有不存在时才 SecItemAdd；不会为了更新而先删除旧密码。重复插入竞争仅重试一次更新。凭据对象的普通及调试描述均脱敏；日志接口只接受固定枚举，不接受凭据对象或原始错误。

### 对现有项目的核实

前面阶段没有真实登录客户端，也没有明文密码存储代码或既有凭据格式。本次没有发现或迁移真实用户密码，不能把兼容测试描述成真实账号迁移。

新增兼容迁移器只读取本应用的以下约定键，生产代码不会向这两个键写入：

- `XiCampus.credentials.account`
- `XiCampus.credentials.password`

流程：读取完整旧记录 → Keychain 不存在则保存 → 读回核对账号和密码 → 删除仍与原值一致的两个旧键。Keychain 已有相同记录时直接核对并清理，可恢复“写入后、删除前”中断；没有旧键时不访问 Keychain。

Keychain 不可用、写入失败、核对失败、不完整旧记录或不同凭据冲突时，返回失败并保留记录，避免误删唯一密码或覆盖较新凭据。删除前检查旧值是否变化。启动先发布本地缓存，再执行迁移；失败时暂不启动同步，提供非弹窗说明，返回前台可重试。删除 UserDefaults 项并不等于安全擦除历史备份或设备存储残留。

未扫描或读取 TopSAP、其他应用、任意用户文件或个人钥匙串。未来接入 VPN 登录应使用独立 Keychain 项，不能复用教务身份槽。

### 日志检查

检查了 `XiCampus/`、`Platform/`、`scripts/` 的日志和控制台输出。生产输出仅有 SyncLogger 中的 OSLog 固定事件名及非 OSLog 平台的枚举输出；没有原始账号密码、Cookie、Token、请求响应或原始异常输出。新增迁移成功/失败事件也只记录类别。测试注入带密码/Cookie/Token 哨兵文本的服务端错误，确认日志与用户提示没有这些文本。

## 文件清单

| 文件 | 改动 |
| --- | --- |
| XiCampus/Models/SyncState.swift | 增加独立状态标题，保留详细提示 |
| XiCampus/Models/SyncStatusFormatter.swift | 新增固定更新时间格式 |
| XiCampus/Views/SyncStatusView.swift | 新增状态、说明、进度与手动按钮区域 |
| XiCampus/Views/ContentView.swift | 使用独立状态视图，保留手动提示框 |
| XiCampus/ViewModels/SyncViewModel.swift | 凭据准备与失败提示、按钮门禁、手动忙碌状态发布 |
| XiCampus/App/XiCampusApp.swift | 注入默认系统 CredentialStore |
| XiCampus/Security/CredentialStore.swift | 新增凭据读写删除、验证与可恢复迁移 |
| XiCampus/Security/KeychainCredentialVault.swift | 新增系统 Keychain 调用与可替换测试接口 |
| XiCampus/Security/UserDefaultsLegacyCredentialSource.swift | 新增只读兼容旧键及匹配后清理 |
| XiCampus/Logging/SyncLogger.swift | 新增固定的凭据准备/迁移事件 |
| Package.swift | 调整模块目录归属 |
| XiCampusTests/CredentialStoreTests.swift | 13 项凭据与迁移测试 |
| XiCampusTests/KeychainCredentialVaultTests.swift | 6 项系统调用替身测试 |
| XiCampusTests/SyncStatusTests.swift | 2 项标题/时间格式及 7 项界面状态测试 |
| README.md、docs/codex/STAGE4.md | 使用说明与阶段记录 |

## 验证

| 命令 | 结果 |
| --- | --- |
| `bash scripts/test.sh` | 128 项、14 组测试全部通过；新增 28 项，原有 100 项回归通过 |
| `swift build -c release --cache-path .build/cache --config-path .build/config --security-path .build/security -Xswiftc -module-cache-path -Xswiftc .build/ModuleCache` | macOS Release 构建通过，退出码 0 |
| `xcodebuild -quiet -project XiCampus.xcodeproj -scheme XiCampus -destination 'generic/platform=iOS Simulator' -derivedDataPath .build/ios CODE_SIGNING_ALLOWED=NO build` | iOS 模拟器构建通过，退出码 0 |

所有网络请求仍使用 mock；调度使用假时钟。Keychain 测试用系统调用替身，不读写真实钥匙串。旧设置适配器测试只使用随机命名的独立 UserDefaults suite，结束后清理。测试覆盖：正常读写删除、空值/损坏数据、权限失败、迁移核对失败、清理中断及重试、冲突保护、旧值变更、Keychain 保护属性、更新时间、重复点击、缓存先展示、自动不弹窗与原始错误不泄露。

真实教务客户端和登录页仍未接入，应用入口保留 `service: nil`，手动按钮在未配置状态下禁用。后续客户端应使用这里的 CredentialStore，而不是新增明文密码存储。本阶段不新增虚假登录或 VPN 实现，也没有执行真机钥匙串/校园网认证验收。

本阶段提交说明：`阶段4：界面状态与安全`。完成后停止，不进入下一阶段。
