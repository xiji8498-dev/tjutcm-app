# 教务同步改造设计：离线优先 + 校园网自动更新

## 1. 背景与目标
软件从天津中医药大学教务系统 http://jiaowu.tjutcm.edu.cn/ 同步课表、考试、成绩等数据。这个系统只有在校园网或学校 VPN 下才能访问。
目标：
- 平时打开软件直接显示本地缓存，不用联网，也不报错。
- 连上校园网 Wi-Fi 或开着 VPN 时，软件在后台自动同步。
- 保留手动同步按钮。

## 2. 模块划分（名称按项目已有风格调整）
- CacheStore：本地缓存的读写。
- ReachabilityProbe：判断能否连上教务系统。
- NetworkWatcher：监听网络变化，读取当前 Wi-Fi 名称（SSID）。
- SyncScheduler：决定什么时候自动同步，负责节流、去抖、互斥。
- SyncService：复用项目现有的登录和抓取逻辑，完成一次同步。
- CredentialStore：用系统凭据管理器保存账号密码。
- SyncStatus（界面）：显示上次更新时间和同步状态，提供手动同步按钮。

## 3. 数据流
启动 → CacheStore 读缓存 → 界面立即显示
     → 2～5 秒后 SyncScheduler 发起后台检查
网络变化 / 切换到校园网 SSID → NetworkWatcher 通知 SyncScheduler
SyncScheduler → 检查节流、去抖、互斥 → ReachabilityProbe 确认能连上
  → 能连上：SyncService 同步 → 成功后 CacheStore 原子写入 → 界面刷新
  → 连不上：保留缓存，状态显示"离线使用缓存"

## 4. 同步状态
空闲 / 已是最新 → 同步中 → 成功：已是最新
                         → 失败：同步失败（保留缓存）
连不上教务时显示"离线使用缓存"；从来没同步成功过、也没有缓存时显示"首次使用"。

## 5. 详细规则
R1 本地缓存
- 沿用项目已有的存储方式；没有的话用 JSON 或 SQLite，放在用户数据目录（Windows 上是 %APPDATA%/<应用名>/）。
- 记录：数据内容、last_sync_at、学期标识、数据版本号 schema_version。
- 原子写入：先写临时文件，再重命名覆盖。
- 同步失败时绝不覆盖或清空已有缓存。
- 缓存文件损坏时，备份坏文件，按"无缓存"处理，程序不能崩溃。

R2 可达性检测
- 对 probe_url 发 HTTP HEAD 请求，HEAD 失败就改用 GET，超时 3 秒，不用 ping。
- 收到 HTTP 响应、并且最终 URL 的主机仍是 jiaowu.tjutcm.edu.cn，才算能连上（防止被校园网认证页误判）。
- 返回 true/false，出现任何异常都返回 false，不抛出。

R3 网络监听与 SSID
- Windows 上运行 netsh wlan show interfaces，解析 SSID 行（排除 BSSID），中英文系统的输出都要兼容，命令输出注意编码（GBK/UTF-8）。
- 非 Windows 平台跳过 SSID 检测，只用可达性判断。
- 优先使用系统的网络变化事件；没有就每 network_poll_sec 秒轮询一次。

R4 自动同步调度
- 触发时机：启动后 2～5 秒；网络变化；从非校园网切换到 campus_ssids 中的网络时。
- 开始同步前一律做一次可达性检测。只要能连上（比如开了 VPN），SSID 不在列表里也允许同步。
- 节流：距上次成功同步不到 min_sync_interval（6 小时）时跳过自动同步；手动同步不受这个限制。
- 去抖：10 秒内多次触发只执行一次。
- 互斥：同一时间只运行一个同步任务。
- 同步在后台执行，不能卡住界面。

R5 失败处理
- 自动同步失败：不弹窗，只写日志。
- 手动同步失败：提示"当前无法连接教务系统，请连接校园网或学校 VPN 后重试"。
- 登录失效：自动重新登录一次，仍然失败就提示用户重新登录。
- 没有缓存又连不上：提示"首次使用请连接校园网或 VPN 完成一次同步"。

R6 配置项（沿用项目已有的配置方式）
probe_url = "http://jiaowu.tjutcm.edu.cn/"
probe_timeout_ms = 3000
campus_ssids = []
min_sync_interval = 6h
network_poll_sec = 60
auto_sync_enabled = true

R7 安全
- 密码用系统凭据管理器保存（keyring / Windows Credential Manager / Electron safeStorage 等，按技术栈选择），不能明文。
- 日志里不能出现密码、Cookie、Token。

R8 测试
- 网络请求一律用 mock，测试不依赖真实校园网。
- 运行项目已有的测试和构建，必须全部通过。

## 6. 约束
- 不改动与本任务无关的功能和代码风格。
- 每个阶段单独提交一次 git commit，提交说明用中文。
