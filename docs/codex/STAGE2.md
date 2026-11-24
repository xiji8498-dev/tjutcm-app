# 阶段 2：可达性检测与校园网识别

日期：2026-11-24。

## 实现结果

### R2：ReachabilityProbe

先发 HEAD；传输异常或 HEAD HTTP 状态码不小于 400 时回退 GET。总预算默认 3 秒，HEAD 最多使用一半预算（1.5 秒），GET 使用剩余时间；使用单调时钟核对总期限。取消、超时、连接拒绝、非 HTTP 响应等错误均以 false 返回，不向调用方抛出。

响应最终 URL 的主机必须严格等于 `jiaowu.tjutcm.edu.cn`，忽略主机名大小写，不接受相似域名、子域名或域名后缀伪装。HEAD 已返回其他主机时直接返回 false；GET 也核对最终主机。按 R2，“可达”不代表登录或抓取成功：GET 即使返回同域 HTTP 错误状态，仍证明收到教务主机的 HTTP 响应。

HTTP 客户端使用每次请求独立的临时 URLSession，不读写响应缓存、Cookie 或系统凭据；在响应头回调处完成并取消后续内容下载。请求与资源都设置超时，因为 [Apple 的请求超时会在收到数据时重置](https://developer.apple.com/documentation/foundation/urlsessionconfiguration/timeoutintervalforrequest)，不能仅依赖请求超时实现总时限。

iOS 工程的 `Info.plist` 只对教务域名添加 HTTP ATS 例外，使 R6 指定的 HTTP 地址可用；已检查构建出的应用中包含该配置。采用 [Apple 的单域名例外配置方式](https://developer.apple.com/documentation/security/preventing-insecure-network-connections)。

### R3：NetworkWatcher

- iOS / macOS 使用 NWPathMonitor 系统网络事件，跳过 SSID 读取；实际教务连通性由 ReachabilityProbe 判断，不以系统“网络已连接”代替。
- Windows 使用 C 桥接的 NotifyIpInterfaceChange 监听接口变化；注册失败时进入轮询。取消通知在原生回调线程外进行，遵循 [Microsoft 的取消约束](https://learn.microsoft.com/en-us/windows/win32/api/netioapi/nf-netioapi-cancelmibchangenotify2)。
- Windows 通过系统路径下的 `netsh.exe` 及固定参数 `wlan show interfaces` 读取 SSID，不启动命令解释器；命令最长运行 3 秒。读取命令对应 [Microsoft 的 netsh wlan 文档](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/netsh-wlan)。
- SSID 解析支持中英文名称/状态行、UTF-8 与 GBK/GB18030、CRLF、BOM 和全角分隔符；仅精确匹配 SSID 键，忽略 BSSID / AP BSSID；断开连接时不返回旧 SSID，多接口结果去重排序。
- Windows 保留 `network_poll_sec` 定时采样以捕获未产生接口事件的 SSID 切换；非 Windows 使用系统事件，不周期读取 SSID。无系统事件时，按配置周期重新采样可达性和平台允许的 SSID。
- 网络系统事件会发通知；轮询仅在采样结果变化时发通知。首次启动发布基线通知。重复 start、stop 和重启后的旧回调通过状态与代次隔离处理；过时的异步采样不发布。

通知接口为 `NetworkWatcher.changes`（AsyncStream，单个消费者，最多缓存最新 16 条），内容为 `NetworkChange`：

- `snapshot.path`：系统网络路径指纹。
- `snapshot.ssids`：当前连接的 Wi-Fi 名称列表；iOS / macOS 为空。
- `snapshot.isJiaowuReachable`：教务是否可达。
- `isCampusSSID`：是否命中配置的校园网 SSID；不作为允许同步的条件。
- `reason`：initial / networkEvent / poll。

应用入口已接入监听生命周期。缓存展示仍走原来的本地启动流程，网络监听在独立异步任务中运行。网络库没有 SyncService 依赖，本阶段没有自动触发登录、抓取、写缓存或同步；通知供后续阶段订阅。

### R6：配置位置与全部默认值

配置源码位于 **`XiCampus/Configuration/SyncConfiguration.swift`**。完整默认值如下：

| 持久化字段 | 默认值 | 单位 |
| --- | --- | --- |
| probe_url | http://jiaowu.tjutcm.edu.cn/ | URL |
| probe_timeout_ms | 3000 | 毫秒 |
| campus_ssids | [] | SSID 字符串列表 |
| min_sync_interval | 21600 | 秒，即 6 小时 |
| network_poll_sec | 60 | 秒 |
| auto_sync_enabled | true | 布尔值 |

通过 `SyncConfiguration.load()` 读取、`.save()` 保存；非敏感偏好以 JSON Data 保存在系统 UserDefaults 的 **`XiCampus.sync.configuration`** 键下，不是项目内的独立用户配置文件。未保存、损坏或不合法的配置安全回退全部默认值；可注入 ConfigurationStorage，测试不写真实偏好。

配置校验限制教务 URL 的主机及 HTTP/HTTPS 协议，禁止 URL 内嵌账号密码；超时、同步间隔和轮询间隔均进行范围检查。`min_sync_interval`、`auto_sync_enabled` 此阶段只提供配置，后续 SyncScheduler 再执行同步策略。

例如在后续设置入口保存校园网名称：

```swift
let configuration = try SyncConfiguration(
    probeURL: SyncConfiguration().probeURL,
    campusSSIDs: ["实际校园网名称"]
)
try configuration.save()
```

## 文件改动

| 文件 | 改动 |
| --- | --- |
| XiCampus/Configuration/SyncConfiguration.swift | 新增全部 R6 默认值、校验及 UserDefaults 存储适配 |
| XiCampus/Networking/ReachabilityProbe.swift | 新增 HEAD/GET 探测、域名核对及总时限 |
| XiCampus/Networking/URLSessionHeaderClient.swift | 新增响应头客户端及取消处理 |
| XiCampus/Networking/SSIDParser.swift | 新增中英文、UTF-8/GBK 解析 |
| XiCampus/Networking/NetworkSampling.swift | 新增平台采样、可替换的 netsh 执行器 |
| XiCampus/Networking/NetworkEventSource.swift | 新增 Apple / Windows 系统事件与轮询适配 |
| XiCampus/Networking/NetworkWatcher.swift | 新增网络变化通知及监听生命周期 |
| Platform/CNetworkPlatform/NetworkPlatform.c、include/CNetworkPlatform.h | 新增 Windows 网络接口事件桥接；其他平台使用空实现 |
| XiCampus/Resources/Info.plist | 新增教务 HTTP 单域 ATS 配置 |
| XiCampus/App/XiCampusApp.swift | 接入配置与网络监听，不接入同步 |
| Package.swift、XiCampus.xcodeproj/project.pbxproj | 新增独立 XiCampusConnectivity 库并接入应用 |
| XiCampusTests/ReachabilityProbeTests.swift | 新增 12 项探测测试 |
| XiCampusTests/URLSessionHeaderClientTests.swift | 新增 4 项 URLProtocol 会话测试 |
| XiCampusTests/SSIDParserTests.swift | 新增 9 项 SSID / netsh mock 测试 |
| XiCampusTests/NetworkWatcherTests.swift | 新增 9 项网络事件、轮询及生命周期测试 |
| XiCampusTests/SyncConfigurationTests.swift | 新增 5 项默认配置、存储与校验测试 |
| README.md、docs/codex/STAGE2.md | 更新使用说明与验证记录 |

新增第三方依赖为 0。独立的 XiCampusConnectivity 库只包含网络与配置代码，避免 Windows 网络实现依赖现有的 SwiftUI 和 Apple 缓存代码；Windows 链接系统自带的 iphlpapi、ws2_32。

## 验证结果

- `bash scripts/test.sh`：8 个测试组、68 项测试全部通过，包括阶段 1 的 29 项回归测试及本阶段新增 39 项。
- `swift build -c release --cache-path .build/cache --config-path .build/config --security-path .build/security -Xswiftc -module-cache-path -Xswiftc .build/ModuleCache`：macOS arm64 Release 构建通过。
- `xcodebuild -quiet -project XiCampus.xcodeproj -scheme XiCampus -destination 'generic/platform=iOS Simulator' -derivedDataPath .build/ios CODE_SIGNING_ALLOWED=NO build`：iOS 模拟器构建通过，退出码 0。
- Info.plist 与 Xcode 工程语法检查通过；已确认构建产物仅包含教务域名 HTTP 例外。

本阶段测试使用 mock HTTP、URLProtocol、网络事件、定时器、netsh 输出和偏好存储，不访问真实教务系统，也不读取本机真实 Wi-Fi 名称。没有为验证而启动包含真实探测器的新应用。

当前验证环境为 macOS / Xcode 27.2。Windows 分支的 SSID 解析、通知和轮询逻辑已使用 mock 覆盖；Windows 原生 API 注册、实际 netsh 运行和完整 Windows 工具链构建尚未在 Windows 机器上验证。网络库可单独选择 `XiCampusConnectivity` target，当前应用界面仍面向 Apple 平台。

本阶段提交说明：`阶段2：可达性检测与校园网识别`。完成本阶段后停止，不进入同步调度阶段。
