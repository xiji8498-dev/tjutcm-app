# 阶段 0：Expo 项目框架

日期：2026-11-24。GitHub 所有者：`xiji8498-dev`。本次仅实现框架、类型、空实现、Mock 和四个占位标签页，后续业务阶段等待用户指令。

## 技术选型与兼容性

- 当前开发入口改为根目录 Expo + TypeScript（strict），导航采用 Expo Router 的 JavaScript 底部标签页。
- 先在临时目录运行 `npx create-expo-app@latest <临时目录>/tjutcm-app --template tabs@sdk-58 --no-install --yes`，再移入模板配置及资源。生成器版本为 5.0.0，tabs 模板为 58.0.35。
- 选择 **Expo SDK 58**，不追逐 canary 或 next。2026-11-24 核对 [App Store Expo Go](https://apps.apple.com/us/app/expo-go/id982107779)：当前版本 58.0.5 的更新说明明确支持 SDK 58；[Expo Go 官方下载页](https://expo.dev/go) 也以 SDK 58 为最新。模板使用 React 19.3、React Native 0.88.1；具体补丁版与完整传递依赖由 `package-lock.json` 固定。
- `app.json`：名称“教务助手”，slug `tjutcm-app`，`ios.bundleIdentifier = com.xiji8498-dev.tjutcmapp`，按仓库所有者用户名全部小写。
- 测试使用 Jest + jest-expo + React Native Testing Library；通过 Expo Router 的测试工具验证实际标签切换，测试不放进路由目录。
- 原 Swift 源码与工程保留为历史实现，不由 Metro/TypeScript 编译，不表示原生缓存、安全或同步能力已自动迁移。根目录 README 已明确区分两个入口。

## 设计对应与范围

用户已确认按现有设计模块建立目录。`DESIGN.md` 的第 4 节实际是“同步状态”，没有目录树；本次以该文档第 2 节模块划分与第 5 节规则映射 TypeScript 模块，并在类型里保留第 4 节的全部状态。

除 `MockEduClient`、演示数据和简单占位界面外，真实模块只定义接口与显式抛出 `NotImplementedError` 的空实现。未实现模块不接入应用启动，不会伪装成缓存读取、凭据保存或同步成功。可达性模块在此阶段也未执行，后续真实实现应按 R2 将异常转换为 false。

## 目录结构

```text
app.json / package.json / package-lock.json / tsconfig.json
src/
  app/
    _layout.tsx
    (tabs)/_layout.tsx
    (tabs)/index.tsx / exams.tsx / grades.tsx / profile.tsx
  types/edu.ts / sync.ts
  clients/EduClient.ts / MockEduClient.ts / JiaowuEduClient.ts
  mock/demoData.ts
  storage/CacheStore.ts
  network/ReachabilityProbe.ts / NetworkWatcher.ts
  sync/SyncService.ts / SyncScheduler.ts
  security/CredentialStore.ts
  config/syncConfiguration.ts
  components/PlaceholderScreen.tsx / SyncStatus.tsx
  shared/NotImplementedError.ts
__tests__/MockEduClient.test.ts / tabs.test.tsx
jest.config.cjs / jest.setup.ts / eslint.config.js
assets/images/
docs/codex/
```

`@/*` 指向 `src/*`；业务和测试文件位于 `src/app` 之外。`ios/`、`android/`、`node_modules/`、`.expo/`、`dist/` 和测试报告均忽略。

## 模块与文件映射

| 模块 | 对应文件 | 本阶段内容 |
| --- | --- | --- |
| 教务领域数据 | `src/types/edu.ts` | 学期、课程及周次/节次、考试、成绩、凭据、会话、账号/学期作用域、快照与缓存元数据 |
| 同步状态与配置类型 | `src/types/sync.ts` | 首次使用、空闲、离线、同步中、最新、失败；上次成功时间、登录失效、触发类型 |
| EduClient | `src/clients/EduClient.ts` | 登录、退出、学期、课表、考试、成绩的统一异步只读接口 |
| MockEduClient | `src/clients/MockEduClient.ts` | 完整本地实现；固定演示会话，不保存凭据；拒绝未知学期；返回副本避免污染共享数据 |
| 演示数据 | `src/mock/demoData.ts` | 2026—2027 第一学期，20 周范围、18 周授课安排，6 门课程（含单双周示例）、3 门考试、4 门成绩；全部虚构 |
| 真实教务客户端 | `src/clients/JiaowuEduClient.ts` | 空实现；不猜测学校 API，不发真实登录请求 |
| CacheStore | `src/storage/CacheStore.ts` | 读写接口和 FileCacheStore 空实现；预留 schemaVersion、作用域和 lastSyncAt |
| ReachabilityProbe | `src/network/ReachabilityProbe.ts` | 接口和 HttpReachabilityProbe 空实现 |
| NetworkWatcher | `src/network/NetworkWatcher.ts` | 状态订阅、取消订阅和空实现；iOS SSID 约定为 null |
| SyncService | `src/sync/SyncService.ts` | 完整快照同步接口和 AcademicSyncService 空实现 |
| SyncScheduler | `src/sync/SyncScheduler.ts` | 启停、触发同步、状态订阅接口及空实现 |
| CredentialStore | `src/security/CredentialStore.ts` | 按账号读取、保存、删除凭据的接口和空实现；尚无实际持久化 |
| 同步默认配置 | `src/config/syncConfiguration.ts` | 保留现有探测地址、3000ms、空 SSID、21600s、60s、自动同步开关；未启动网络任务 |
| SyncStatus | `src/components/SyncStatus.tsx` | 状态值到中文文案的展示接口，尚未接入页面或调度器 |
| 四个标签页 | `src/app/(tabs)/*` | 课表、考试、成绩、我的；共同使用 PlaceholderScreen，明确显示演示/未连接状态 |
| 应用入口 | `src/app/_layout.tsx` | 根导航、系统状态栏与 Router 错误边界 |
| 测试与检查 | `__tests__/*`、`jest.config.cjs`、`jest.setup.ts`、`eslint.config.js` | Mock 数据一致性、无网络访问、未知学期、数据隔离、真实空实现边界与四页切换 |

## 新增依赖与理由

所有新增包通过模板初始化或 `npx expo install` 安装，不添加自定义原生模块。未引入数据库、状态管理、网络请求、VPN、缓存或凭据第三方封装，避免在接口阶段提前实现后续功能。

| 直接运行时依赖 | 理由 |
| --- | --- |
| `expo` | SDK 与开发服务器基础 |
| `react`、`react-native` | 跨平台组件与运行时 |
| `expo-router` | 文件路由与底部标签导航 |
| `expo-constants`、`expo-linking` | Router 所需应用配置、深链接能力 |
| `expo-font` | 模板/Router 的字体依赖基础；当前页面使用系统字体 |
| `expo-splash-screen` | app.json 的启动屏配置插件 |
| `expo-status-bar` | 系统状态栏明暗样式 |
| `expo-symbols` | 模板自带、Expo Go 可用的标签图标 |
| `react-native-safe-area-context` | 刘海、边缘与底部安全区域 |
| `react-native-screens` | 导航屏幕原生支持 |
| `react-dom`、`react-native-web` | 模板保留的 Web 兼容入口；主验收平台仍是 iOS |

删除了未使用的模板依赖 `expo-web-browser`、`react-native-reanimated`、`react-native-worklets`，页面没有外部网页跳转或动画需求。

| 开发依赖 | 理由 |
| --- | --- |
| `typescript`、`@types/react` | strict 类型检查与 React 类型 |
| `jest`、`jest-expo`、`@types/jest` | 测试运行、Expo 原生模块替身、测试类型 |
| `@testing-library/react-native` | 渲染组件、触发标签点击并核验内容；SDK 58 Router 测试要求 14 或更新版本 |
| `eslint`、`eslint-config-expo` | 官方模板 AGENTS.md 要求的 lint；仅允许接口空实现的下划线参数未使用 |

参考：[Expo SDK 58 文档](https://docs.expo.dev/versions/v58.0.0/)、[Jest 配置](https://docs.expo.dev/develop/unit-testing/)、[Router 测试](https://docs.expo.dev/router/reference/testing/)。模板许可证保留在 `EXPO_TEMPLATE_LICENSE`。

## Mac 开发、预览与最终安装

用户使用 **Mac**。开发阶段使用 **Expo Go 和 iOS 模拟器** 查看，不需要云端构建。

首次或依赖变更后，在仓库根目录运行 `npm install`。

- iPhone：安装或更新 App Store 的 Expo Go；运行 `npx expo start --tunnel ngrok`；如提示安装 `@expo/ngrok` 则确认；用相机扫终端二维码打开。普通局域网模式也可使用，但手机和 Mac 必须互通。
- Mac 模拟器：已安装 Xcode 和 iOS 运行时；运行 `npx expo start`，在终端按 `i`。快捷命令 `npm run ios` 的含义是启动 Expo Go 模拟器预览，不是生成并安装 Release 原生工程。
- 最后用 **Xcode + 免费 Apple ID**：在 Xcode Accounts 登录，连接并信任 iPhone、开启开发者模式后运行 `npx expo run:ios --device --configuration Release`。需要签名时，在生成的 `ios/` 工程中选择自己的 Personal Team，按 Xcode 提示处理；无需购买账号或使用 EAS 才能完成此本地工作流。
- `ios/` 和 `android/` 是按需生成的产物，`.gitignore` 已明确包含 `/ios`、`/android`，不手工创建或提交。

## 风险与后续边界

1. Expo Go 在 App Store 更新后支持范围会变化；当前选择已经核对的 SDK 58，后续升级前重新核实，不能只升级 JavaScript 包。官方页面中 React Native 的描述可能滞后，应以明确的 SDK 支持说明及 Expo 依赖检查为准。
2. 四页为占位内容；Mock 的考试、成绩虽属于同一演示学期，但为独立示例，不表示真实数据已发布，也不构成真实登录。没有真实用户数据或密码写入测试样本。
3. 教务协议、验证码、校园网/VPN 和响应样本仍未知。阶段 0 不请求学校服务，不做录制，也不编造接口；真实模块需要后续阶段实现。
4. 缓存原子写入、损坏备份、凭据 Keychain、登录重试、节流去抖和互斥均未实现。原设计默认自动同步开关虽然为 true，但本阶段没有调度器实例，因此不会自动联网。
5. iOS 后台执行受系统限制；Expo Go 也不能代表最终后台刷新、VPN、自定义原生能力或 Release 签名验收。未来添加能力时先确认 Expo Go 支持，再决定是否需要开发构建。
6. 原设计教务地址是 HTTP。后续接入前需核实 HTTPS、ATS 与传输安全；本阶段不放宽 ATS，也不向该地址发送凭据。
7. 本地网络、防火墙和 tunnel 服务可影响扫码连接；SDK 匹配并不保证任意网络下 tunnel 可用。必要时使用同一网络的 LAN 或模拟器。
8. 免费 Apple ID 的签名有效期和设备限制由 Apple 决定；真机安装仍需用户完成账号、信任、开发者模式及签名配置，本阶段不代替真机验收。
9. 仓库里历史 Swift 文档继续保留，README 的“当前 Expo 开发入口”和本计划优先描述现阶段工作流，旧 Swift 的 138 项测试不作为 Expo 测试结果。
10. 安装后 `npm audit` 报告 22 项 moderate（包含传递与开发依赖），没有 high/critical。自动建议包含 Expo/Jest 的跨版本降级，会破坏当前 SDK 或测试兼容性，因此本阶段没有运行 `npm audit fix --force`；后续升级需重新检查 Expo Go、依赖匹配及完整测试。

## 本阶段验收

| 检查 | 执行结果 |
| --- | --- |
| `npm test` | 2 组、6 项测试全部通过，含实际四标签切换、Mock 无网络、数据隔离和未知学期 |
| `npx tsc --noEmit` | 通过；包含应用、测试和 Jest setup 的 strict 类型检查 |
| `npm run lint` | 通过，无错误或警告 |
| `CI=1 npx expo install --check` | Dependencies are up to date |
| `npx --yes expo-doctor` | 20/20 checks passed |
| `CI=1 npx expo export --platform ios --output-dir .build/expo-stage0` | iOS Hermes JavaScript 包生成成功，1138 个模块；产物已忽略 |
| `git check-ignore` | 确认 `/ios`、`/android`、`node_modules/`、`.expo/` 和打包产物被忽略 |
| `git diff --check` | 通过 |

Jest 只替换原生安全区域和图标渲染，保留真实 Expo Router 底部导航与页面组件。没有访问学校服务，也未运行真机 Release 构建；iOS JavaScript 打包成功不等于实体 iPhone 安装成功。

完成后使用指定提交说明 `阶段0：项目框架`，不继续后续阶段。

## 录制后的增量：真实登录

收到 `/jsxsd/` 成功登录录制后，已实现验证码准备、编码脚本数据解析、同会话 Cookie、一次性凭据提交、302 跳转和本人身份核对，在“我的”提供可操作入口。详细协议证据、文件映射和边界见 `JIAOWU_LOGIN.md`。

新增 `src/clients/jiaowu/` 的 AuthError / encoding / protocol / http 模块、`src/features/auth/LoginPanel.tsx` 和 4 份登录相关测试（另含合成 fixture），修改 JiaowuEduClient 与登录答复类型。新增纯 JavaScript 依赖 htmlparser2；Jest 增加其 ESM 转换白名单。iOS 只增加教务单域 HTTP 例外，没有全局放开 ATS。

当前没有持久化密码、没有服务器注销和真实课表/考试/成绩抓取；3 个数据页仍为占位。Mac → Expo Go / 模拟器 → Xcode 免费 Apple ID 真机 Release 的既定工作流保持一致。真实账号联网验证、系统 Cookie/网络缓存与单域 HTTP 配置仍需用户在校园网设备上验收。

2026-11-25 修复模拟器登录准备失败：学校入口实际返回 GBK，而 Hermes 的原生 TextDecoder 不支持 GBK。`src/clients/jiaowu/http.ts` 读取响应编码并用新增纯 JavaScript 依赖 `@kayahr/text-encoding ^2.2.2` 解码 GBK / GB2312 / GB18030；只按需注册编码，代价是增加字符映射表体积。`AuthError.ts` 与 `JiaowuEduClient.ts` 补充固定失败步骤，不包含原始秘密。新增 `__tests__/jiaowu-text.test.ts`、更新登录回归及 Jest ESM 白名单。7 组 54 项测试、类型检查、lint 通过，实际 iOS 模拟器的公开登录准备已取得验证码；真实凭据提交仍由用户操作。详细验证见 `JIAOWU_LOGIN.md`。

## 阶段 5：真实教务读取

方案 A：新增 `src/clients/RealEduClient.ts`，复用已验证登录；`jiaowu/academic.ts` 处理学期、查询表单、课表/考试/成绩 HTML，`EduDataError.ts` 隔离原始错误。新增 `src/config.ts`（默认 useMockClient=false）及 `src/features/edu/EduProvider.tsx`、`AcademicScreen.tsx`，四页共享内存登录和所选学期。开发者开关切换时清空旧登录和结果。没有新增依赖；复用 Expo fetch、htmlparser2 和纯 JS 中文解码。

领域类型支持未知校历、待定考试和文字成绩/空绩点，避免虚构日期或把“通过”换算为数字。测试样本为录制 DOM 节选，登录秘密和缺失的查询元数据使用合成值。风险集中在学校页面改版、学期切换 POST 的现场兼容性、网络与会话过期；具体请求证据、解析约束、验收步骤及测试结果见 `EDU_API.md`。本阶段仍不实现磁盘缓存、后台同步或保存密码；Mac、Expo Go/模拟器、Xcode 免费签名真机的工作流保持一致。

## 启动与卡顿修复

用户反馈项目加载慢和界面卡顿后，新增本机离线启动及生产 JavaScript 预览命令；数据页改为 FlatList 和 memo 卡片，GBK 映射表移到 `src/clients/jiaowu/legacyText.ts` 按需初始化。`EduClient` 和 `RealEduClient` 的数据方法支持可选取消信号，`JiaowuEduClient` 把信号传到会话，`http.ts` 增加 8 秒硬截止时间。学期刷新去重，登录准备、学期和数据读取提供取消入口。无新依赖，未改动全局网络设置，也未新增凭据或数据持久化。92 项测试、类型检查、lint 和 iOS 导出通过；详细证据、模拟器验证范围和使用方法见 `PERFORMANCE.md`。

## 阶段 5.1：登录门禁与新标签结构（文件 8、9）

日期：2026-11-25。先保存用户设计补充为 `DESIGN_V2.md`，与 `DESIGN.md` 同时遵守，冲突以 V2 为准。本节更新上述历史阶段关于“仅内存、没有门禁”的行为描述。此批只实施阶段 5.1，完成提交与 PR 后等待用户，后续文件不提前实现。

### 设计与范围

1. 用户与任务：学生使用 iPhone / Expo Go 查看教务与管理本机账号；主检查视口 390×844。
2. 主角与主动作：登录页以账号表单与登录为中心；“我的”先展示账号、上次同步时间和立即同步，退出使用确认弹窗。
3. 基线与偏离：复用已有蓝灰配色与表单/列表，按 V2 改为课表、学习、学习通、我的；原成绩/考试组件移入学习顶部切换，不重做数据解析。
4. 方向：保留现有蓝灰工具界面，以账号状态与可执行操作为中心。压缩学习页重复说明，使成绩更早进入首屏。
5. 字体与色彩：系统字体，标题 21—28/600—700、正文 16；背景 #F7F8FA、主按钮 #2459A6、主字 #172133、辅助字 #637086；沿用原生控件，不新增图片或图标库。
6. 动效与状态：按钮忙碌/禁用、加载指示、确认框淡入；恢复账号时保留启动画面，覆盖未登录、离线缓存、同步失败、退出和取消。无装饰动画。

### 实现与已有能力的复用

- 根布局上移共享 `EduProvider`，`AuthNavigator` 用 SDK 58 的 `Stack.Protected` 保护整个 `(tabs)`，未登录只允许 `login`。`preventAutoHideAsync` 与本地恢复完成后的 `hideAsync` 避免登录页闪现；恢复过程不等待学校网络。
- `LoginPanel` 复用原验证码、一次性提交、身份核对与取消机制，仅增加成功后的异步持久化/首次同步回调。登录成功后尝试一次完整同步再放行；同步失败显示固定提示，保留已验证的本机登录和已有缓存。取消本次登录也撤销已排队的凭据保存。
- `SecureCredentialStore` 从空实现接入系统钥匙串：同一安全记录保存教务凭据、本人展示信息与受限 Cookie；独立记录保存学习通凭据。退出标记先于删除，安全写入与退出串行化。持久 Cookie 恢复校验名称、路径、有效期和控制字符。没有明文密码文件或 Web localStorage 回退。
- 原 `CacheStore` 是空实现，本次补齐账号隔离的本地 JSON；其中包含学期、按学期分类的数据、上次完整同步时间和课表设置，不保存 Cookie、密码或学习通手机号。异步 IO、同目录临时文件、全新版本号重命名提交后才清理旧版；因为 Expo 的覆盖移动会先删除目标，不使用覆盖旧文件的方式。只读完整提交，损坏文件重命名备份，退出时清理该账号的缓存、临时文件和坏文件备份。
- 原 `RealEduClient` 的登录/只读请求和解析不重写，仅增加钥匙串 Cookie 恢复入口。`AcademicScreen` 保留 FlatList、取消与旧结果隔离，成功读取后保存，失败保留缓存。
- 原 `SyncService`、`SyncScheduler`、`NetworkWatcher` 仍为独立空接口，本次只在共享 provider 补门禁需要的前台协调：恢复后 3 秒、返回前台、前台 60 秒轮询；6 小时成功节流、10 秒触发合并、互斥与退出取消。`HttpReachabilityProbe` 实现 HEAD/GET、3 秒硬截止与最终教务主机校验，探测失败不取数据。首次刚登录成功的同步复用已建立的可达会话。没有系统后台任务，也不读取 iOS SSID。
- “我的”实现教务账号、同步、确认退出；学习通账号仅钥匙串保存/解绑、手机号打码、尚未同步；课表设置按学期保存（默认采用教务日期，未提供可手填），清缓存及版本。周视图后续使用这些设置。
- 学习内复用成绩/考试，图书馆和学习通为明确占位，不发相关真实请求。ATS 例外改为 `tjutcm.edu.cn` + `NSIncludesSubdomains=true`，含 `yuyue.tjutcm.edu.cn`；没有全局放开 HTTP。

### 新依赖与官方文档

通过 `npx expo install expo-secure-store expo-file-system` 安装 SDK 匹配版本，两者均在 Expo Go 内置；未新增 WebView、pager、VPN 或其他自定义原生库。

| 依赖 | 版本 | 用途 |
| --- | --- | --- |
| expo-secure-store | ~58.0.3 | 系统钥匙串，异步方法，WHEN_UNLOCKED_THIS_DEVICE_ONLY；含配置插件 |
| expo-file-system | ~58.0.14 | 使用受支持的 `/legacy` 异步 IO，缓存版本提交/读回/删除 |

实现前读取并核对 [SDK 58](https://docs.expo.dev/versions/v58.0.0/)、[Expo 文档索引](https://docs.expo.dev/llms.txt)、[Protected routes](https://docs.expo.dev/router/advanced/protected.md)、[SecureStore](https://docs.expo.dev/versions/v58.0.0/sdk/securestore.md)、[FileSystem legacy](https://docs.expo.dev/versions/v58.0.0/sdk/filesystem-legacy.md)、[SplashScreen](https://docs.expo.dev/versions/v58.0.0/sdk/splash-screen.md)。本机已实际联网安装依赖并访问 GitHub；没有声称代替用户核实了 Codex 设置里的 Internet access 开关。

### 验证与限制

- 最终本机检查：`npm test` 16 组、125 项通过；`npx tsc --noEmit`、`npm run lint`、`git diff --check` 全部通过；`CI=1 EXPO_OFFLINE=1 npx expo export --platform ios --output-dir .build/expo-stage5-1-final` 成功（1223 模块，产物忽略）。
- 新增实际 Router 门禁测试：各个标签的未登录深链接、钥匙串读取期间无登录页、离线恢复缓存、登录后首次同步结束才进入课表、退出确认/取消、退出后返回/深链接/重启、演示退出回真实登录。
- 新增凭据跨实例恢复、退出标记和删除异常、缓存账号隔离/版本提交/坏文件备份/写入失败/删除排队、同步期间退出与取消首次登录的竞态测试；账号绑定/读回/解绑、设置保存/无效日期、自动同步节流与启动延迟、HEAD/GET 探测截止测试。
- 复用录制脱敏节选与合成秘密；新增 Cookie 恢复测试通过原有客户端和脱敏 HTML 验证读回，不尝试学校真实登录。没有更改周次、节次、成绩或学习通解析。
- 实际界面检查使用本机 Expo Web、390×844。oil-ui 独立视觉评审 `/root/visual_review` 与交互走查 `/root/ux_review` 完成；修复演示退出空白、学习页内容靠后、开关触控范围与 Web 平台提示。Chrome 自动翻译导致的同步时间异常在 IAB 未复现，不当作产品缺陷。评审记录保留于本次工具/子任务消息；原生钥匙串及校园网现场仍需用户实测。
- 会话过期需用户重新获取验证码登录；未实现自动解验证码或后台重试密码。网页登录仅为预览，不支持真实钥匙串。模拟器/真机的真实冷启动、钥匙串权限与离线持久化仍需现场验收；iOS JS 导出不等于原生真机安装验收。

### 看效果

合并 PR 后在项目根目录运行：

```sh
git pull
npm install
npx expo start -c
```

按 `i` 打开 iOS 模拟器，或在 iPhone Expo Go 扫码。开发模式可用登录页“开发预览 · 查看虚构演示”检查新导航；真实首次登录需校园网/VPN。成功同步后关闭再打开，断网应直接看到缓存；“我的”退出时先点取消，再确认退出，确认回登录页。学习通本阶段只测试账号本机保存与解绑。

提交信息：`阶段5.1：登录门禁和新标签结构`。原先已暂存的 `docs/codex/login_capture/` 文件保留原暂存状态，不混入本阶段提交或推送。

## 阶段 5.2：课表周视图

日期：2026-11-25。本阶段基于已获用户授权合并的阶段 5.1（PR #2），不修改登录协议、同步策略或缓存写入机制。

### 开源参考与设计判断

通过 GitHub 搜索 `timetable react native`、`课程表 app`、`WakeUp CourseAdapter`，选取以下三个项目。已阅读各自 README 与 LICENSE，查看公开界面截图和相关模块；仅借鉴思路，所有 TypeScript 和网格代码独立编写，没有复制代码、样式、图片或依赖整套项目，也没有引入 GPL 实现。

| 项目 | 核实的协议 | 参考内容与本项目取舍 |
| --- | --- | --- |
| [Dennitz/Timetable / Clean Timetable](https://github.com/Dennitz/Timetable) | [MIT](https://github.com/Dennitz/Timetable/blob/master/LICENSE) | 查看 README 截图与 TimetableWeek：周范围标题、按天组织、课程名与教室的层级；本项目按 V2 使用七列节次网格，不沿用其列表、Redux、Moment 或旧导航。 |
| [dorkyboi/react-native-calendar-timetable](https://github.com/dorkyboi/react-native-calendar-timetable) | [MIT](https://github.com/dorkyboi/react-native-calendar-timetable/blob/master/LICENSE) | 查看 README 截图、列/时间轴布局说明和 eventsPreparer：时间轴与课程块分离，重叠事件先整理再布局；本项目以节次区间扫描合并重叠组，不按 1440 分钟建表，不复制其算法或组件。 |
| [liuzhenghang/CourseAdapter](https://github.com/liuzhenghang/CourseAdapter) | [MIT](https://github.com/liuzhenghang/CourseAdapter/blob/master/LICENSE) | 经搜索到的 WakeUp 适配器 fork 定位原仓库，读 Parser、Course 与 Common 的模型/接口：学校解析与统一课程模型分离，课程基本信息与上课时段分开；本项目保留已有 `/jsxsd/` 解析，补充可测试的周次兼容函数，不移植 Kotlin/Jsoup 代码，也不输出课程或用户原始数据到日志。 |

六项设计选择：

1. 用户与任务：学生在 iPhone 查看本周排课，主检查视口 390×844，同时检查窄屏、深色模式和大字号。
2. 主角与主动作：首屏直接显示周数、日期和网格；滑动换周，点课程看详情。刷新和设置是次要动作。
3. 基线与偏离：沿用蓝灰导航与系统字体；按周一至周日横排，节次纵排，冲突组以角标进入全部课程，防止块相互遮盖。
4. 方向：以可读的课程块和准确的日期为中心，让一周安排占据首屏。
5. 字体、色彩与视觉：系统字；固定八组柔和色板，课程名称哈希决定索引，深浅模式分别选择高对比文字；非本周使用灰色并标明。无生成图片。
6. 动效与状态：使用原生水平分页 FlatList，只绘制当前与相邻周网格；保留明确的前后周按钮、选周、回到本周；弹窗可关闭，覆盖未同步、空课表、日期缺失和学期范围外状态。

### 数据、校历与时间

- 领域模型继续复用已有 `Course`（名、师、地点、星期、开始/结束节、周次列表），展示适配增加固定名称哈希色与本周标记，不修改已有缓存数据或真实登录、同步、课表查询协议。
- `parseWeeks` 兼容用户五类写法与原录制的 `1-6,8-15(周)`、`3-9,11,13,15,17,18(周)`、`12,14,16(双周)`、`4-10,14-16(双周)` 等，统一去重排序并校验 1—60 周；坏格式不静默生成排课。新增 `week-excerpts.json` 从原 `login_capture/.../pages/00016-timetable.html` 提取全部去重周次，测试自包含，不依赖用户尚未提交的整份录制。
- `Semester.periodTimes` 是向后兼容的可选字段。`parseSemesters` 从同一课表 HTML 读取明确逐节钟点，随后沿已有学期缓存写入；只认编号和时间范围，不从课程块、考试时间或“大节”猜作息。原录制没有钟点。部分缺失时逐节回退到 `src/config/periodTimes.ts`，其 11 节时间为**待核对的通用示例**，不是学校事实；12—20 节没有配置时显示未配置。课程详情显示范围钟点并注明教务/配置来源。
- 日期按北京时间的民用日期运算，用 UTC 日序进行加减以避开设备时区和 DST；第 1 周为开学日期所在的周一至周日。跨年、闰年、周日/周一边界、手动日期与返回前台均有处理。没有开学日期时仍可选周次，但不显示虚构日期；没有结束日/总周数时不从最后排课周断言学期结束。未知总周数默认提供 30 周浏览，按已知排课扩展至最多 60 周，并在选择器注明不是学校校历。
- 过滤后按星期/节次区间分组，传递重叠形成单一角标入口，详情保留全部课程；单/双周不同时上课不判冲突。灰色课程不能触发本周冲突提示；周末隐藏导致空视图时也有明确说明。

### 界面与依赖

- `TimetableScreen` 自绘日期行、节次时间列与 `View` 网格；使用已有 RN 水平分页 `FlatList`，固定页面布局、最多绘制当前及前后周的 `WeekGrid`，其余仅留空壳；分页状态不触发网络。相邻页从无障碍树隐藏，当前日期明确标记为今天。宽度变化重建分页列表并保留周数，修复实测窄屏重排后的空白网格；直接跳周也重建初始窗口，避免旧窗口清空产生瞬态 x=0 回调而跳回第 1 周。系统字体放大时同步增加节次行高和时间列宽。
- 周选择、回到本周、前后周按钮、学期选择、设置入口、刷新、可滚动课程详情均可操作。顶部不重复占用课表导航标题；工具区压缩，320px 教室号保持单行并在原生端允许轻微缩放，完整地点在无障碍标签/详情保留。
- `useAppTheme` 提供深浅主题及八组课程配色，静态文字对比度至少 4.5:1；`app.json` 改为 automatic。为进入“我的”设置、登录与学习时视觉连贯，仅把现有颜色映射到主题，不重写这些页面逻辑；根状态栏自动明暗，导航栏/标签栏同步主题。
- 本阶段没有新增课程表组件库、Moment、Redux 或 pager；新增官方 `expo-system-ui ~58.0.7`，通过 `npx expo install expo-system-ui` 安装，以支持 Android 原生构建的自动主题，属于 Expo SDK 58 配套能力。`CI=1 npx expo install --check` 返回匹配。Expo Go/iOS 模拟器/Xcode 免费 Apple ID 本地 Release 工作流保留，不要求 EAS。
- 实现前阅读 [SDK 58](https://docs.expo.dev/versions/v58.0.0/)、[Expo 文档索引](https://docs.expo.dev/llms.txt)、[颜色主题](https://docs.expo.dev/develop/user-interface/color-themes.md)、[SystemUI](https://docs.expo.dev/versions/v58.0.0/sdk/system-ui.md)、[FlatList](https://reactnative.dev/docs/flatlist)、[useColorScheme](https://reactnative.dev/docs/usecolorscheme)。实际使用 GitHub 连接及联网安装成功；没有声称修改了 Codex Internet access 开关。

### 界面走查与验收边界

- 最终检查：`npm test` 18 组、190 项通过；`npx tsc --noEmit`、`npm run lint`、`git diff --check` 全通过。`CI=1 EXPO_OFFLINE=1 npx expo export --platform ios --output-dir .build/expo-stage5-2-final` 成功（1228 模块、iOS Hermes 包约 2.9 MB），产物忽略；依赖兼容检查通过。
- 主 Agent 在真实本机 Expo Web 的 390×844 与 320×740 检查网格、今天高亮、跨月横向分页、课程冲突详情、宽度切换与教室号。窄屏重排空白已实际复现、修复并加入回归；首次截图约 Y=347 的课程起点通过去重标题、合并工具区提前到约 Y=247（320px）。
- oil-ui 独立评审 `/root/stage52_visual` 在 Chrome 390/320px 评了 8/10，建议教室码不拆行和压缩首屏，均已修正；独立 UX `/root/stage52_ux` 从页面自行选择“查今天何时何地上课”，发现详情缺钟点，已补。Chrome 自动翻译的错误字词不作产品缺陷；主 Agent IAB 使用原始中文复查。评审消息与截图留在本次工具/子任务记录。
- 深色主题已用组件切换与色板对比度测试验证，尚未在真实手机上完成系统深色、字体放大、触摸手势和连续滑动帧率验收；不能把 Web 滚动或 JS 导出当作真机性能证明。学校登录、学校作息和校历仍由用户在校园网设备实测，不提交真实凭据。

### 看效果与手机重点检查

合并本阶段 PR 后运行 `git pull`、`npm install`、`npx expo start -c`，按 `i` 或在 iPhone Expo Go 扫码。开发模式的虚构演示会自动展示周视图；真实账号先按原流程登录/同步，缺开学日期到“我的”填写。重点检查：

1. 连续左右滑动、选任意周、回到本周；跨月/跨年日期与今天高亮是否正确。
2. 周一重叠课点角标后是否两门都在；单双周不应误报冲突，同名颜色不随换周改变。
3. 灰色课、周末开关和开学日期保存后是否立即生效；重开应用后设置/缓存是否保留。
4. 周六第 9—11 节晚课是否完整、教室号与详情可读；窄屏、系统大字号、深色模式以及上下/左右手势是否互相干扰。
5. 按学校真实作息核对并修改 `src/config/periodTimes.ts`，不要把当前配置示例当成学校钟点。

本阶段提交信息：`阶段5.2：课表周视图`。原有 `login_capture` 暂存文件保持不变，本阶段仅提交提取出的无个人信息周次节选。完成提交与 PR 后停止，等待下一条消息。

## 阶段 5.3：扩展登录录制工具

日期：2026-11-25。在 `tools/login-recorder/` 中扩展三种交互式录制模式，供用户分别在校园网/VPN 和家庭公网环境下采集真实页面与接口样本，不改动主应用运行时依赖。

- 新增 `tools/login-recorder/src/modes.mjs`，支持启动时选择三种模式：**教务补充**（`jiaowu_extra`，打开 `http://jiaowu.tjutcm.edu.cn/jsxsd/`）、**图书馆预约**（`library`，打开 `http://yuyue.tjutcm.edu.cn/`）、**学习通**（`chaoxing`，打开 `https://passport2.chaoxing.com/`，覆盖 `chaoxing.com` 及其所有子域名）。
- 沿用阶段 4 脱敏规则，将手机号（原文、`+86`、中间打码、URL 编码、Unicode、HTML 实体、Base64）统一替换为 `<手机号>`，并显式保留图书馆预约请求与记录中的座位号及阅览室名称。
- 保存学习通登录页引用的全部外部与内嵌 JS（含结束前对未命中响应流的 `<script src>` 补抓，并在 `SUMMARY.md` 单独列出登录关联脚本），保留加密函数结构以便核实真实密码加密方式。
- 结果分别保存到 `docs/codex/login_capture/jiaowu_extra/`、`library/`、`chaoxing/`，每个目录采用临时目录写入后原子替换并各生成一份 `SUMMARY.md`。
- 新增 `tools/login-recorder/test/modes.test.mjs`（共 19 项录制工具测试全部通过），更新 `tools/login-recorder/README.md` 操作步骤与密码/手机号 `grep` 检查命令。提交说明：`阶段5.3：录制工具扩展`。
- **录制进度备注（2026-11-25）**：已完成 `jiaowu_extra/`（教务等级考试成绩与课表）和 `chaoxing/`（学习通登录、加密脚本、课程、作业与考试）脱敏录制；**图书馆预约（`http://yuyue.tjutcm.edu.cn/`）实测必须连接学校实地校园网 Wi-Fi 才能访问（仅连接学校 VPN 无法打开）**，因此本次暂未录制 `library/`，留待后续连接校园网 Wi-Fi 时补录。后续实现图书馆内嵌网页时，加载失败提示需注明“需连接学校校园网 Wi-Fi”，且在补录前不猜测其统一身份认证自动填充选择器。

## 阶段 5.4：学习页（成绩与等级考试、考试安排、图书馆预约内嵌页）

日期：2026-11-25。严格按照 `DESIGN_V2.md` 第三节与 `docs/codex/login_capture/` 实测证据实现“学习”标签页的三个子页面（`成绩 / 考试 / 图书馆`）。

### 实现说明

1. **成绩与等级考试（`src/features/study/gpa.ts`、`src/features/study/GradesView.tsx`、`src/clients/jiaowu/academic.ts`）**：
   - `parseGrades` 从教务 `/jsxsd/kscj/cjcx_list` 补充提取 `课程性质` 列；`GradesView` 支持按学期分组（默认在已缓存多学期时展示全部已缓存学期分组，也可切换单学期或一键读取全部学期成绩），每门课展示课程名、学分、成绩、绩点、课程性质。
   - 每学期卡片展示**学分加权平均绩点**与**总学分**，并在页面内明示公式：`平均绩点 = ∑(课程绩点 × 学分) ÷ ∑计入绩点学分`（仅含教务给出数字绩点且学分 > 0 的课程，“通过”类无绩点课程及 0 学分课程不计入平均绩点分母；总学分统计已通过/及格课程学分之和）。
   - 根据 `jiaowu_extra/SUMMARY.md` 与 `pages/00021-level-exams.html` 实测结构，接入只读接口 `/jsxsd/kscj/djkscj_list`，实现 `parseLevelExams` 解析双行表头（`rowspan` / `colspan`）下的分数类与等级类成绩，并在成绩页底部展示**“等级考试”**分组（四六级、计算机等级、体测等）。提取脱敏且替换为合成测试分值的 `__tests__/fixtures/jiaowu/level-exams.html` 编写解析器单元测试。
2. **考试安排（`src/features/study/exams.ts`、`src/features/study/ExamsView.tsx`）**：
   - 统一按北京时间将未结束考试按开考时间升序排列（时间待定排在已知时间之后），展示课程、日期时间、地点、座位号与实时倒计时标签（如“今天 · 还有 X 小时”、“还有 1 天（明天）”、“还有 N 天”、“考试进行中”）。
   - 已结束考试按时间归入底部可折叠分组（默认收起，点击可展开/收起）。
3. **图书馆座位预约内嵌页与保留手动登录的原因说明（`src/features/study/LibraryView.tsx`）**：
   - 通过 `npx expo install react-native-webview` 安装 Expo SDK 58 内置兼容版本 `react-native-webview@14.0.1`（参考 [Expo WebView 官方文档](https://docs.expo.dev/versions/latest/sdk/webview/) 与 [Expo Linking 官方文档](https://docs.expo.dev/versions/latest/sdk/linking/)），无需自定义原生模块即可在 Expo Go 与本地 Xcode 工程运行。
   - 嵌入 `http://yuyue.tjutcm.edu.cn/`，顶部提供**返回**、**刷新**、**在 Safari 打开**工具栏（外部打开前自动剥离查询参数以防潜在会话令牌外泄）；开启 `sharedCookiesEnabled`、`thirdPartyCookiesEnabled`、`domStorageEnabled` 且关闭 `incognito` 实现登录状态 Cookie 持久化；加载失败时展示明确提示（需连接学校校园网 Wi-Fi，仅学校 VPN 可能无法访问）及重试入口。
   - **未实现“自动填写账号”、仅保留手动登录的原因**：核查 `docs/codex/login_capture/library/SUMMARY.md` 可知，7 次 `GET http://yuyue.tjutcm.edu.cn/` 在非实地校园网 Wi-Fi 下均返回 `未收到响应`，捕获到的 HTML 与 JS 数量均为 0，无法证实其是否接入学校统一身份认证、登录跳转域名或输入框选择器结构。若盲猜选择器注入钥匙串密码，存在将教务凭据注入未知页面或跨域泄漏的安全风险，因此按设计补充要求仅保留手动登录并依靠 Cookie 持久化免去重复输入。
4. **ATS 与同步规则核查**：
   - 核查 `app.json`：`expo.ios.infoPlist.NSAppTransportSecurity.NSExceptionDomains["tjutcm.edu.cn"]` 已设置 `NSExceptionAllowsInsecureHTTPLoads: true` 与 `NSIncludesSubdomains: true`，完整覆盖子域名 `yuyue.tjutcm.edu.cn`，且未全局开启 `NSAllowsArbitraryLoads`。
   - 成绩、等级考试与考试安排沿用统一同步策略：校园网可达时自动同步、两次自动同步至少间隔 6 小时（`21600` 秒），同时在“我的”及各子页面支持随时手动同步，失败时保留本地缓存。

提交说明：`阶段5.4：学习页`。原有 `docs/codex/login_capture/` 暂存录制文件保持原状不混入本阶段提交。

## 阶段 5.5：学习通模块（登录加密、限频只读抓取、绑定验证与学习通标签页）

日期：2026-11-25。严格按照 `DESIGN_V2.md` 第四、五、六节与 `docs/codex/login_capture/chaoxing/` 录制证据完成学习通只读模块与标签页。

### 实现说明

1. **模块分层与类型结构（与教务模块保持一致）**：
   - 新增领域模型 `src/types/chaoxing.ts`、只读接口 `src/clients/ChaoxingClient.ts`、虚构演示客户端与数据 `src/clients/MockChaoxingClient.ts` / `src/mock/chaoxingDemoData.ts`、真实实现 `src/clients/RealChaoxingClient.ts`，以及 `src/clients/chaoxing/{ChaoxingError,crypto,http,parser}.ts`。
2. **登录加密、Cookie 隔离与会话过期单次自动重登**：
   - 根据录制保存的 `login.js` 实测实现 AES-128-CBC 加密（UTF-8 `Key = IV = transferKey`，PKCS#7 填充，输出 Base64，默认密钥 `u2oh6Vu^HWe4_AES`，若登录页引用脚本提供新 16 位密钥则优先读取），对手机号 `uname` 与密码 `password` 加密后提交 `/fanyalogin`。
   - 新增纯 JavaScript 依赖 `crypto-js` 与类型定义 `@types/crypto-js`，无原生代码，兼容 Expo Go 与本地 Xcode 构建。
   - `ChaoxingCookieJar` 区分 `.chaoxing.com` 全局认证 Cookie 与各子域（`mooc1-1`、`mooc2-ans`、`mooc1`）的 host-only 路由 Cookie；iOS 端统一走 HTTPS 避免触发非学校域名的 ATS 拦截。
   - 会话过期跳转到登录页时，`RealChaoxingClient` 自动从系统钥匙串读取已绑定的手机号与密码尝试重登**最多一次**；重登成功则更新会话继续读取，仍失败则立即停止并提示用户前往“我的”页重新验证绑定。
3. **只读抓取顺序与限频保护**：
   - 严格遵循先读取课程列表（`/visit/interaction` → `/mooc-ans/visit/courselistdata`），再逐门进行中课程读取导航、作业列表（`/mooc2/work/list`）和考试列表（`/exam-ans/mooc2/exam/exam-list`）。
   - 两门课请求之间强制至少间隔 **1 秒（1000ms）**，`ConcurrencyLimiter` 限制任意时刻最多 **1～2 个并发请求**；单门课读取异常时保留其余成功课程并提示部分课程读取失败。
   - **严格只读**：不包含任何签到、提交作业、在线答题、刷课或学习行为统计写请求。
4. **“我的”页真实登录验证绑定与“学习通”标签页**：
   - “我的”页点击“绑定学习通”时先调用 `chaoxingClient.login` 真实校验账号密码，验证通过后才将凭据存入系统钥匙串（`expo-secure-store`），失败则不保存并提示原因；支持查看打码手机号、上次同步时间与解绑清理。
   - “学习通”标签页覆盖未绑定引导（跳转“我的”）、作业分区（课程名、标题、截止时间、`未交 / 已交 / 已批改` 状态，距离截止 48 小时内的未交作业自动标红显示“快到期”并排在最前）、考试分区（课程名、标题、起止时间、状态）、下拉手动刷新、打开页面 **30 分钟**自动同步节流，以及离线/失败时保留本地缓存并展示上次更新时间。
5. **单元测试与提交**：
   - 新增 `__tests__/fixtures/chaoxing/chaoxingCapture.fixtures.ts`、`__tests__/chaoxing-parser.test.ts`、`__tests__/RealChaoxingClient.test.ts`、`__tests__/ChaoxingScreen.test.tsx` 并更新 `__tests__/ProfileScreen.test.tsx`。提交说明：`阶段5.5：学习通`。
