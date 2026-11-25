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
