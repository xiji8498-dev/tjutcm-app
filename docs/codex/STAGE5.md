# 阶段 5：验收与文档

日期：2026-11-24。基于阶段 4 提交 `e6f7b96` 检查；本阶段提交说明为 `阶段5：验收与文档`。

## 结论

代码级验证通过，产品端到端验收未全部通过：验收清单 12 项中，6 项满足、5 项不满足、1 项需要用户实测。没有将 mock 成功等同于真实教务同步。

当前应用没有真实教务登录/抓取客户端，入口仍为 `service: nil`、账号和学期为 `unconfigured`，手动按钮禁用。真实同步缺口不是填写 SSID 或到学校测试就能修复的；先接入真实客户端，再验证校园网与 VPN。内置 VPN 仍未实现，协议/SDK、证书和签名要求保留在既有方案中。

逐项结论见 `ACCEPTANCE_CHECKLIST.md`，普通用户操作见 `USER_GUIDE.md`。

## 审查结果

| 检查 | 结论与证据 |
| --- | --- |
| 无关功能改动 | 未发现无关改动。仓库从空目录建立，现有文件围绕缓存、网络、调度、状态、安全、配置与测试。本阶段新增配置文件入口是为了让要求中的用户可编辑配置路径真实可用，没有扩展课表、成绩、VPN 或登录业务。 |
| 界面线程与网络 | 未发现同步等待网络的主线程路径。SyncViewModel 在 MainActor 发布界面值；调度、缓存与凭据由 actor 管理；HTTP 通过 URLSession delegate/continuation 异步返回。Windows 子进程读取在 Task.detached 内，无主线程 semaphore/wait/sleep 等网络等待。已有挂起抓取测试证明 MainActor 可继续执行。配置启动读写是有 64 KiB 上限的本地文件 IO，不是网络请求；真实设备冷启动流畅度仍需验收。 |
| 敏感日志 | 检查 Swift/C/脚本日志出口，生产日志仅记录固定事件枚举；不接收原始请求、响应、账号密码或异常文本。敏感错误哨兵测试通过。 |
| 仓库与历史凭据 | 扫描当前工作树及已有全部 4 个提交，检查口令字面量、常见访问令牌/私钥格式、URL 内凭据等；命中项均在 CredentialStoreTests 中，人工核对为明确虚拟测试值。没有发现真实密码、私钥或 Token，Git remote URL 也未含凭据。没有读取其他应用或个人钥匙串。模式扫描不是对所有未知编码秘密的穷尽证明。 |
| 配置凭据 | 仓库 JSON 示例和本机新建实际文件仅含六个 R6 设置，没有账号密码/Cookie/Token。密码存储接口使用 Keychain，不降级到普通文件。 |
| 平台和运行边界 | iOS/macOS 不读取 SSID；“一分钟内同步”不能扩展为锁屏/挂起时保证。iOS BGAppRefreshTask、真实客户端、真实 VPN、真机签名及 Windows 原生验证均未完成，不能标为通过。 |

## 配置可用性补齐

此前只有 UserDefaults JSON Data，没有普通用户可编辑的独立配置文件。本阶段新增 FileConfigurationStorage：

- 使用系统 Documents 下的 `XiCampus/sync-config.json`；不硬编码用户或 iOS 沙盒标识。
- 首次启动将原有偏好或默认配置写入文件；有效文件优先；重启时读取修改。
- 文件实际读取和写入均限制为 64 KiB；JSON 及值校验沿用 R6。格式错误、内容过大或权限/目录错误时保留原文件，回退到原偏好或默认值，通过页面非弹窗说明提示。
- 配置写入使用原子文件替换；配置协议允许报告写入失败，不再假装写成功。首次文件不存在时兼容 Foundation 的两类“无此文件”错误码，测试确认自动创建。
- iOS 开启 Documents 文件共享，只向用户提供配置文件位置；学习缓存仍在 Application Support，凭据仍在 Keychain。用户先退出应用再编辑，避免边运行边修改。

本机已通过 Foundation API 核实路径并创建默认实际文件：`/Users/zhuoan/Documents/XiCampus/sync-config.json`。该文件位于运行数据目录，不纳入 Git；如果已有文件会保留，不覆盖。仓库模板为 `/Users/zhuoan/Documents/项目——希校园/docs/codex/sync-config.example.json`，修改模板不会直接改变 App。

iPhone 的完整可见位置是“文件 → 浏览 → 我的 iPhone → 希校园 → XiCampus → sync-config.json”。其磁盘绝对路径由每次安装的沙盒标识决定，不能提供一个固定的跨设备绝对路径。配置目录规则依据 [Apple Documents 说明](https://developer.apple.com/documentation/foundation/url/documentsdirectory)，共享入口依据 [Apple File Provider 说明](https://developer.apple.com/documentation/fileprovider?changes=la_4_3)。

## 全部改动文件

| 仓库文件 | 改动 |
| --- | --- |
| XiCampus/Configuration/FileConfigurationStorage.swift | 新增可编辑配置文件读写、优先级、初始化及安全回退 |
| XiCampus/Configuration/SyncConfiguration.swift | 配置协议允许抛出 IO 错误，JSON 使用易读格式 |
| XiCampus/App/XiCampusApp.swift | 接入文件配置和非弹窗错误说明 |
| XiCampus/Resources/Info.plist | 开启用户 Documents 文件共享 |
| XiCampus/ViewModels/SyncViewModel.swift | 接收配置说明，不影响缓存和手动提示 |
| XiCampus/Views/SyncStatusView.swift | 展示配置错误说明 |
| XiCampusTests/FileConfigurationStorageTests.swift | 新增 9 项配置测试 |
| XiCampusTests/SyncStatusTests.swift | 新增 1 项配置提示不隐藏缓存、不弹窗的测试 |
| docs/codex/sync-config.example.json | 新增六项默认值模板 |
| docs/codex/ACCEPTANCE_CHECKLIST.md | 新增逐项结论、证据和实测安排 |
| docs/codex/USER_GUIDE.md | 新增普通用户说明、完整路径及填写示例 |
| docs/codex/STAGE5.md | 新增本阶段审查与验证记录 |
| README.md | 更新配置入口、验证结果与验收限制 |

另新建运行配置：`/Users/zhuoan/Documents/XiCampus/sync-config.json`，不在仓库内，不包含凭据。

## 测试与构建结果

| 命令/检查 | 结果 |
| --- | --- |
| `bash scripts/test.sh` | 138 项、15 组测试全部通过，新增 10 项、原有 128 项回归通过 |
| `swift build -c release --cache-path .build/cache --config-path .build/config --security-path .build/security -Xswiftc -module-cache-path -Xswiftc .build/ModuleCache` | macOS Release 构建通过，退出码 0 |
| `xcodebuild -quiet -project XiCampus.xcodeproj -scheme XiCampus -configuration Debug -destination 'generic/platform=iOS Simulator' -derivedDataPath .build/ios CODE_SIGNING_ALLOWED=NO build` | iOS 模拟器 Debug 构建通过，退出码 0 |
| 同上，`-configuration Release` | iOS 模拟器 Release 构建通过，退出码 0 |
| Info.plist / project.pbxproj | plutil 校验通过 |
| Git 改动 | diff 空白检查通过 |

Xcode 对“Any iOS Simulator Device”输出占位设备缺少版本字段的提示，但两项构建均成功；没有用这个提示掩盖构建失败。macOS Debug 应用与核心模块由完整测试构建覆盖。没有已配置但被跳过的 XCTest/UI 测试 target；原生 App scheme 本就没有 UI 测试 target。

网络一律使用 mock；调度测试使用假时钟；缓存/配置使用独立临时目录；Keychain 使用系统调用替身，旧 UserDefaults 迁移使用隔离测试 suite。没有真实教学网络请求、真实账号认证或真机钥匙串访问测试。未签名模拟器构建不等于 IPA 发布或上架验收。
