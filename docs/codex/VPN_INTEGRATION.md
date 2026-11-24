# 校园 VPN 内置接入方案与已核实证据

日期：2026-11-24。目标：在希校园 iOS 应用内完成校外接入，再执行教务同步。

## 已确认

- 用户确认网关为 `https://vpn.tjutcm.edu.cn`。该地址与学校公开指南一致；指南描述了门户账号及短信验证流程，并提供移动端客户端入口。[学校官方指南](https://xjzx.tjutcm.edu.cn/info/1037/1629.htm)
- 本机“安全接入”实际为 `/Applications/TopSAP.app`，标识 `com.topsec.vpn.TopSAP`，版本 `3.5.0.73.3`。窗口显示天融信登录界面，本次未填写或提交认证信息。
- `scutil --nc list` 没有列出该 VPN 的标准连接条目。因此不能用标准 VPN 服务列表或客户端进程是否存在代替教务可达性检测。
- 安装包内没有 `.h` 公开头文件，发现的是 Mac 客户端中的 `libTopSecVPN.framework`；这不足以证明存在可供第三方应用集成的 iOS SDK 或公开隧道协议。
- 对网关做了一次匿名 HTTPS HEAD 诊断，只输出状态及证书验证结果。curl 返回错误 60、验证结果 20，未能在当前环境建立受信任的证书链。这不能单凭一次本机检查断言网关故障；需核实完整证书链及学校/厂商认可的信任配置。未跳过证书校验，未提交账号密码，未输出 Cookie。

当前尚未取得：学校网关的协议/集成文档、兼容的 iOS SDK、授权使用方式、证书校验资料以及真实连接的验收条件。因此本次没有宣称实现了应用内 VPN。

## 可执行的技术路线

| 学校/厂商确认的条件 | iOS 实现路线 | 开始实现前需要的资料 |
| --- | --- | --- |
| 网关开放兼容的 IKEv2 或 IPsec 接入 | 使用 NEVPNManager 配置系统内置协议 | 服务标识、认证方式、证书、路由/DNS 参数及短信认证兼容方式 |
| 接入依赖天融信自定义协议 | 获取兼容学校网关的 iOS SDK，封装为 Packet Tunnel Provider 扩展，由 NETunnelProviderManager 管理 | SDK 二进制/源码与 API 文档、集成许可、网关版本兼容表、认证及短信回调、签名与 Network Extension 配置 |

Apple 明确区分系统内置 IKEv2/IPsec 与自定义隧道协议；网关具有 HTTPS 地址并不能证明它接受系统内置协议。[Apple NetworkExtension 技术说明](https://developer.apple.com/videos/play/wwdc2025/234/?time=1178)

自定义协议需要实际的 Packet Tunnel Provider 实现及对应 entitlement；NETunnelProviderManager 管理的是本应用创建的配置，并不会自动取得另一个 VPN 应用的配置或会话。[NETunnelProviderManager](https://developer.apple.com/documentation/networkextension/netunnelprovidermanager)、[配置 Network Extension](https://developer.apple.com/documentation/xcode/configuring-network-extensions/)

访问学校内网属于 Packet Tunnel Provider 的合理用途，路由和 DNS 应以学校提供的参数为准，确定需要进入隧道的目标网络范围。[Apple TN3120](https://developer.apple.com/documentation/technotes/tn3120-expected-use-cases-for-network-extension-packet-tunnel-providers)

## 拟定的应用流程

1. 启动立即显示本地缓存。
2. 用户选择“连接校园网并同步”时，先检查当前教务是否已可达；已可达时直接走现有调度入口。
3. 需要建立 VPN 时，通过选定的官方协议或 SDK 发起认证；需要短信验证时向用户请求输入，完成后再继续。
4. 隧道连通后重新检测教务地址，确认 DNS、路由和实际 HTTP 访问均可用，再调用 SyncScheduler。
5. VPN 会话恢复和教务会话重新登录分别处理。R5 的“重新登录一次”只对应教务客户端，不能将它当作 VPN 短信认证流程的替代。
6. 接入失败时继续展示缓存。只有用户主动连接/手动同步才显示交互提示，自动后台尝试只更新状态和固定类别日志。

当前缺少 SDK 或标准协议参数时，不能承诺一步实现独立连接或免交互自动认证。后续重点是拿到兼容资料并完成真机验证，而非仅根据桌面登录界面推测协议。

## 取得资料后的拟定文件

以下均为提案，本次未创建虚假 VPN 实现：

| 文件 | 职责 |
| --- | --- |
| XiCampus/VPN/CampusVPNController.swift | 应用内连接状态、用户发起连接和取消 |
| XiCampus/VPN/TopSAPSDKAdapter.swift | 若采用厂商 SDK，封装认证/短信/会话回调 |
| VPNTunnelExtension/PacketTunnelProvider.swift | 若采用自定义协议，实现真实隧道，配置系统路由与 DNS |
| XiCampus/Security/CredentialStore.swift | 系统凭据存储，区分 VPN 与教务用途，不持久化短信验证码 |
| XiCampus/Views/CampusAccessView.swift | 用户连接、需要认证和可达性状态 |
| XiCampusTests/VPN/ | mock 认证与隧道状态测试；另需受控环境的 iOS 真机连接验收 |

若确认学校开放系统内置协议，则不创建自定义隧道扩展，改用系统 VPN 管理 API。签名能力、用户系统授权及 SDK 支持范围需在具体路线确定后配置。

## 本次已经落地的兼容改动

- 不把校园 SSID 或 TopSAP 进程当作放行条件，统一以教务实际可达性决定是否同步。
- 补充从 VPN 应用返回后重新检查的触发点，即使监听器仍在运行、也没有标准 VPN 事件。
- 同一 Wi-Fi 下由不可达到可达时，保留 10 秒合并窗口中的一次待处理检查。
- 两种场景已用 mock VPN 可达性与假时钟加入本阶段 100 项测试，未将它们描述为真实 TopSAP 连接测试。

后续所需输入：与该学校网关兼容的 iOS SDK/协议接入文档链接或资料、可信证书链/验证方式、相应签名配置。账号密码仍应仅在本机受保护的认证流程中输入。
