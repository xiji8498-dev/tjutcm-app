# 根据录制接入 /jsxsd/ 教务登录

阶段 5 已在此登录基础上接入 `RealEduClient` 的学期、课表、考试和成绩读取。以下是最初登录阶段的实现与验证记录；当前数据接口及边界以 `EDU_API.md` 为准。

## 已确认的协议证据

依据用户提供的本地脱敏录制 `login_capture/2026-11-24T15-46-08-409Z-c6069d07/`。较早的 `15-43-15` 录制使用根目录的另一套入口，不能与本次 /jsxsd/ 登录混用。

| 步骤 | 已观察的行为 | 证据 |
| --- | --- | --- |
| 入口 | GET `http://jiaowu.tjutcm.edu.cn/jsxsd/`，响应设置 JSESSIONID、SERVERID | requests.json 请求 2 |
| 登录表单 | Form1，POST `/jsxsd/xk/LoginToXk`；账号输入框 userAccount，密码框 userPassword | pages/00002-login.html |
| 编码 | `encodeInp(账号) + "%%%" + encodeInp(密码)` 写入 encoded | 同页 submitForm1() |
| 编码实现 | conwork.js 的打包词典及 charCodeAt/位运算流程；不是 MD5/RSA | scripts/00001-other.js |
| 验证码 | GET `/jsxsd/verifycode.servlet`，JPEG；刷新函数使用 t 查询参数 | 登录页 ReShowCode()、requests.json 请求 5 |
| 提交字段 | encoded、RANDOMCODE；没有明文学号和密码字段 | requests.json 请求 10 |
| 成功跳转 | POST 返回 302，然后 GET `/jsxsd/framework/xsMain.jsp` 返回 200 | 请求 10、11 的 redirectChain |
| 本人身份 | `#Top1_divLoginName` 中是 姓名(账号) | pages/00003-other.html |

登录页的 onsubmit 事件局部被录制器隐藏，但 submitForm1 函数和表单仍可读取。摘要中的 omitted 不代表整个 HTML 都已丢失。编码表的长字符串被脱敏，不能据此猜测字母顺序。

## 实现方式

- `src/clients/jiaowu/protocol.ts`：解析真实表单与主页账号。只允许原入口的 HTTP origin 和 `/jsxsd/` 路径，登录跳转必须指向已观察的学生主页。
- `encoding.ts`：运行时读取当前 conwork.js。用受限字符串/词典替换解开数据，核对函数关键运算，再读取 65 字符编码表；不执行 eval、Function 或网站脚本。表格缺失、重复、仍含脱敏占位符、算法形状变化时停止登录。
- `http.ts`：Expo SDK 58 的 expo/fetch 适配。使用 `credentials: omit` 禁用系统自动 Cookie 处理、`redirect: manual` 禁止自动跳转；Cookie 只留在当前 SessionHttp 对象中，不交给应用文件或偏好存储。保留 JSESSIONID、SERVERID，支持 Cookie Path/Domain/Secure/过期限制；只在已允许的学校地址发送。
- 响应文字按 HTTP charset 读取；HTML 缺少响应头编码时读取前 2048 字节内的 meta 声明，最后默认 UTF-8。GBK / GB2312 / GB18030 使用纯 JavaScript 解码，避免依赖 Hermes 不支持的原生中文编码。非法字节或不支持的编码停止解析，不使用乱码继续登录。协议失败显示固定步骤编号 L01—L06，不带出响应正文或底层异常。
- `JiaowuEduClient.ts`：先获取表单、编码脚本和验证码，再接受一次人工填写的验证码；同一实例会话提交 encoded 和 RANDOMCODE。302/303 后手动读取主页，必须核对返回账号与输入账号一致。不会把 HTTP 200 或页面标题当作登录成功，也不会失败后自动重试密码。
- `src/features/auth/LoginPanel.tsx`：在“我的”中提供账号、密码、获取/刷新验证码、登录和清除本机登录。首屏不自动联网，提交立即清空密码和验证码；操作期间防止重复提交；错误只显示固定文案。验证码失败或网络失败后需重新获取验证码。

这是复现网站的可逆编码，不是密码学加密。客户端没有恢复被隐藏的密码，也没有使用真实凭据作测试。公开编码表必须从当前学校脚本读取，合成测试表不能当作学校实际表。

## 安全与运行边界

1. 学校提供的入口使用 HTTP。本次只为 `jiaowu.tjutcm.edu.cn` 增加 iOS ATS 的单域 HTTP 例外，不允许子域，不设置全局 NSAllowsArbitraryLoads。页面提示只在可信校园网或学校 VPN 下操作。HTTPS、IP 分流或另一套认证协议需要单独核实后再接入。
2. 账号、密码、验证码、编码结果和 Cookie 不写入应用文件、UserDefaults、AsyncStorage、日志或测试快照。没有“记住密码”，也未实现 CredentialStore；需要跨重启保存时应另行接入 Keychain。
3. 登录会话只在内存中保留；刷新应用或“清除本机登录”后需要重新登录。清除本机登录会取消在途任务并清理当前会话，不声称已经调用服务器注销接口。
4. 学校服务器返回的原始错误不会进入界面或异常原因链。验证码错误只做有限关键词归类，未见过的错误统一提示核对账号、密码和验证码；真实失败页面仍待校园网实测。
5. 当前目标为 iPhone / iOS 模拟器的 Expo Go 与后续原生 Release；浏览器端明确不执行真实登录，以免假设它可以读取 Set-Cookie 或设置 Cookie 头。Android 真机未验证。
6. expo/fetch 的 iOS 实现已从本机 SDK 源码核对支持手动跳转和禁用 Cookie 处理；本机 iOS 模拟器已验证公开登录准备中的 Set-Cookie 可读取，设备网络缓存、真机 ATS 及校园网/VPN 行为仍需实测，不能用单元测试替代。
7. 本次只接入登录。getSemesters / getTimetable / getExams / getGrades 仍明确抛出未实现错误；三个数据标签页仍为占位内容，不显示虚构的“同步成功”。

## 新依赖和验证

新增运行时依赖 `htmlparser2 ^12.0.0`（MIT），用于识别表单、HTML 实体和学生身份标签；纯 JavaScript，无额外原生模块，iOS Hermes 打包通过。完整传递依赖固定在 package-lock.json，Jest 配置允许其 ESM 依赖转换，保留 Expo 预设。

2026-11-25 编码兼容修复新增 `@kayahr/text-encoding ^2.2.2`（MIT），通过 `npx expo install` 安装，仅注册 UTF-8、GBK 和 GB18030；不修改全局 TextDecoder、不添加原生模块。[库的使用说明](https://github.com/kayahr/text-encoding#usage) 支持按需引入编码。风险是额外的字符映射表体积；仅引入所需编码，并通过模拟器和 Hermes 导出验证。

- `npm test`：7 组、54 项通过；全部采用虚构数据和请求替身，不依赖录制中的个人成绩/账号，也不请求学校服务器。
- `npx tsc --noEmit`、`npm run lint`：通过。
- iOS JavaScript/Hermes 导出通过；不是签名安装或真实账号登录验收。
- 密码单次提交、错误隔离、Cookie 同会话与清理、跨域/未知跳转、账号错配、损坏编码脚本、图片字节编码，以及登录页面成功/失败/清除流程均有测试。
- 新增编码回归覆盖：仅支持 UTF-8 的运行环境、GBK 别名、meta 编码、响应头优先级、JS 响应、GB18030 四字节字符、损坏字节及未知编码。
- 2026-11-25 在本机 iPhone 18 Pro / iOS 27.2 模拟器的 Expo Go 58.0.7 验证实际 prepareLogin：入口 `text/html;charset=GBK`、conwork.js `application/javascript;charset=UTF-8`、JPEG 验证码均为 200，取得验证码并建立内存会话。诊断传输层只允许 GET，结束后清除该临时会话；没有提交账号、密码或验证码，没有验证真实登录成功。

参考：[Expo SDK 58 fetch](https://docs.expo.dev/versions/v58.0.0/sdk/expo/#expofetch-api)。对应本机原生源码为 `node_modules/expo/ios/Expo/Fetch/ExpoURLSessionTask.swift`、`NativeResponse.swift`；本文件未复制学校脚本作为生产代码。

## 在 iPhone 或模拟器试登录

在项目根目录运行 `npm install`，再运行 `npx expo start --tunnel ngrok`，在 Expo Go 中打开项目；Mac 模拟器也可以运行 `npm run ios`。

进入“我的”，填写学号、密码，点击“获取验证码”，照图片填写后点击“登录”。成功后会显示本人姓名和账号；如果失败，按固定提示重新获取验证码再试，不要把密码或原始错误页面发给开发者。

手机或模拟器自身必须能访问学校教务；tunnel 只用于加载开发代码，不会把手机的教务访问转发到 Mac。尚未进行真实账号联网登录验证，需用户在校园网或学校 VPN 下实测。
