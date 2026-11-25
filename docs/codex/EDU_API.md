# 阶段 5：真实教务接口与解析

后续启动/性能修复：Mac 日常使用 `npm run ios:preview`，需要开发者开关时使用 `npm run ios`。无校园网仍可打开页面，单次 HTTP 截止时间为 8 秒，查询可取消，列表按需渲染。完整操作与验证见 `PERFORMANCE.md`；下文为阶段 5 的协议依据和验收记录。

## 方案与证据

采用方案 A：Expo SDK 58 的 `expo/fetch` 直接 HTTP 请求，沿用手动 Cookie、重定向、人工验证码与纯 TypeScript 密码编码，HTML 使用已有纯 JavaScript `htmlparser2`。不新增原生模块，兼容 Expo Go。用户已在模拟器人工验证登录成功；录制中数据直接包含在 HTML，无需执行页面脚本或 WebView。没有遇到需要方案 B 的反爬验证。

唯一协议依据为 `login_capture/2026-11-24T15-46-08-409Z-c6069d07/`。更早根目录入口属于另一套系统，不混用。录制器把 `kscj/cjcx_list` 误标为 exams，按 URL 和表头识别其实际为成绩。

## 登录与统一认证

1. GET `/jsxsd/`，读取 Form1、登录脚本和验证码地址，接收 JSESSIONID / SERVERID。录制请求 2，pages/00002-login.html。
2. GET `/jsxsd/js/conwork.js`，读取当前 65 字符编码表。用字符串和打包词典解析，不执行 eval / Function / 网站脚本。账号密码分别按网站 charCodeAt 和位运算编码，组合为 `encodeInp(账号) + "%%%" + encodeInp(密码)`。这属于可逆编码，不是密码学加密。录制脚本 00001-other.js 中长表被脱敏，运行时必须从学校读取。
3. GET `/jsxsd/verifycode.servlet?t=...`，显示图片，用户手工输入；不识别验证码。
4. POST `/jsxsd/xk/LoginToXk`，URL 编码表单只有 encoded、RANDOMCODE（请求 10）。不自动重试凭据。
5. 302/303 手动跳转 GET `/jsxsd/framework/xsMain.jsp`，核对 `#Top1_divLoginName` 的账号与输入一致，才建立会话（请求 11）。

录制显示 `/jsxsd/` 直接登录成功，没有跳到统一身份认证服务器。公共页面中 `loginForm1`、ticket 和 `/Logon.do` 是管理员切换/另一套入口，未用于这次登录，不复制其中隐藏 Token。未来出现未知 SSO 跳转会停止并提示，不能伪造认证或跨域携带 Cookie。详见 `JIAOWU_LOGIN.md`。

入口实际是 GBK，脚本/数据页是 UTF-8；按 HTTP charset / HTML meta 解码，中文旧编码用纯 JS 库。所有请求限制同一学校 HTTP origin 的 `/jsxsd/` 路径；Cookie 只在当前实例内存，注销清除并取消在途任务。响应正文、密码、编码密码、Cookie、验证码不写日志。

## 数据接口

| 数据 | 请求与表单 | 证据与解析 |
| --- | --- | --- |
| 学期 | GET `/jsxsd/xskb/xskb_list.do` | 请求 53；pages/00016-timetable.html，读取 `select[name=xnxq01id]` 的实时 value、文字和 selected |
| 学期课表 | GET 当前页面；切换学期按 Form1 的 POST 规则提交同一路径，字段从实时表单读取，设置 xnxq01id、zc 为“全部”对应的真实值 | GET 已录制；POST 是页面 onchange 调用 Form1.submit 的推断，需要校园网验收。读取 #kbtable，列为星期一至日；只解析 `.kbcontent` 详细层，忽略重复 `.kbcontent1` 简略层。每个 span 课程名配合 title=老师、周次(节次)、教室，拆开同格多课程、周次区间和单双周 |
| 考试查询条件 | GET `/jsxsd/xsks/xsksap_query` | 请求 110；pages/00031-exams.html，ksapQueryForm，实时读取 xnxqid、xqlb、xqlbmc |
| 课程考试安排 | POST `/jsxsd/xsks/xsksap_list`；xnxqid 为匹配学期的实时值，xqlb 默认“请选择”对应值，xqlbmc 对应该类别文字 | 请求 126 的字段名与 queryKsap 脚本；pages/00036-exams.html，#dataList 按表头映射课程名称、考试时间、考场、座位号。时间格式 YYYY-MM-DD HH:mm~HH:mm；空日期或“待定”保留待定，不编造安排 |
| 成绩查询条件 | GET `/jsxsd/kscj/cjcx_query` | 请求 158；pages/00046-grades.html，kscjQueryForm，读取 kksj、kcxz、kcmc、xsfs 的实时值 |
| 学期成绩 | POST `/jsxsd/kscj/cjcx_list`；设置 kksj 为匹配学期值，kcxz 不限、kcmc 空、xsfs 取“显示全部成绩”对应的真实值 | 请求 166；pages/00051-exams.html，#dataList 按课程名称、开课学期、成绩、学分、绩点表头解析；保留“通过”等文字成绩，空绩点为 null，不当作 0，不转换为 GPA。查询结果须属于所选学期 |

`xsdjks/xsdjks_list` 是等级考试报名页面，非课程考试安排，不作为考试列表。不开打印、报名、核查申请或其他写入功能。成绩/考试 POST 是查询，不做业务写操作。HTML 结构不符、分页无法确认完整性或返回其他学期时明确失败；只有匹配的表格确实无记录，才返回空列表。

学期 ID 和学期文字、所有 input/option value 在录制中多被替换成 `<已隐藏>`。生产代码只从当前响应获取；禁止把占位符发往学校。未知学期停止请求。未录到校历，Semester.startDate / endDate / weekCount 允许 null，不从“可选第 1—30 周”猜真实开学日期或学期周数。课表只展示周次/节次，不推算日历日期；备注文本不转换成虚构排课。

## 客户端与应用

- `src/clients/RealEduClient.ts` 复用 JiaowuEduClient 已验证登录；后者继续负责内存认证会话和取消。真实客户端提供学期、课表、考试、成绩读取。
- `src/clients/jiaowu/academic.ts` 包含各个纯解析函数及查询表单处理；`EduDataError.ts` 只提供固定中文类别/编号。
- `src/config.ts` 默认 `useMockClient = false`；“我的”开发者开关可切换演示数据，切换时注销旧客户端并清空显示数据，不自动回退 Mock。
- 所有标签页共享同一客户端；登录后读取学期，各页手动读取/刷新对应数据并显示所选学期。切换账号或模式不复用旧结果。
- 本阶段没有持久化缓存、后台调度或保存密码。刷新应用需要重新登录；失败不自动提交密码，登录失效需手动获取验证码。

## 测试样本与边界

测试从原录制读取 HTML，作为本地请求替身。原始脱敏样本用于验证结构、详细层去重、真实考试格式、文字成绩、缺少学期值时拒绝猜测。需要执行完整查询的样本仅把被隐藏的学期/查询字段替换为明确标注的合成值；登录使用合成账号、密码和编码表，因为录制已隐藏实际秘密。不会恢复任何隐藏值，不访问学校服务器。

后续在此记录测试结果与校园网操作步骤。

## 本地验证结果

- Jest：10 组、84 项通过，包含录制节选解析、登录到三类读取的完整请求替身、实时查询字段、学期和全部周次核对、登录过期、注销取消、共享页面状态、开发模式切换及晚到结果隔离。
- `npx tsc --noEmit`、`npm run lint`、`git diff --check` 通过。
- `CI=1 npx expo export --platform ios --output-dir .build/expo-stage5`：iOS Hermes 导出通过。
- 在本机 iPhone 18 Pro / iOS 27.2 / Expo Go 的真实 Hermes 引擎执行脱敏测试节选，成功解析 33 条排课、5 门考试、26 门成绩，包含三节晚课和文字成绩。只执行本地解析，无学校网络请求。真实模式初始页截图确认正常显示登录引导。
- 数据页现场读取和跨学期查询仍需用户在校园网验证；录制丢失的表单值在测试中使用合成值，不能把本地测试当作真实查询验收。

## 到学校后的完整操作步骤

1. Mac 连上校园网，或连接学校 VPN。先用浏览器确认能打开 `http://jiaowu.tjutcm.edu.cn/jsxsd/`。
2. 打开 macOS「终端」，依次执行：

   ```sh
   cd '/Users/zhuoan/Documents/项目——希校园'
   npm install
   npm run ios -- --localhost --go
   ```

   如果终端提示开发服务器已运行，使用原先的终端，按 `r` 重新加载，或打开已经运行的模拟器项目。该本机预览不需要 ngrok 或 Expo 账号。
3. 在 App 的“我的”确认“演示数据（虚构）”开关关闭。填写学号、密码，点“获取验证码”，手动输入图片字符，再点“登录”。本次升级后需要重新登录。
4. 登录后会读取学期。进入“课表”，核对当前学期，点“读取课表”。需要历史学期时点“切换学期”，选择后再次读取。与教务网页对比课程名、星期、节次、周次、教师和地点，特别检查单双周、同格多课和晚间三节课。
5. 进入“考试”，确认同一学期，点“读取考试”，与网页的课程考试安排对比日期、时间、考场、座位。进入“成绩”，选择已有成绩的学期，点“读取成绩”，对比课程数、学分、成绩及绩点；“通过”和空绩点保留原含义。
6. 再切一个有记录的学期读取，确认没有串学期。没有记录的学期可显示“暂无记录”；D03 / D04 表示校验未通过，不能当成没有数据。需要时点“刷新学期”重试；显示 D02 时到“我的”清除登录，再获取新验证码。
7. 测试完可点“清除本机登录”，确认三个数据页恢复登录引导。开发阶段可以开启演示开关查看虚构样例，再关闭确认旧结果消失。不要把演示结果当成教务结果。

如用 iPhone 的 Expo Go：手机自己也需能访问教务，可让手机和 Mac 处于互通的局域网，运行 `npx expo start --go --lan` 扫码；学校网络隔离设备时，可继续使用 Mac 模拟器。最终免费 Apple ID / Xcode 的真机 Release 安装命令仍是 `npx expo run:ios --device --configuration Release`。

## 出错时提供的信息

发来：发生问题的标签页、选择的学期、刚执行的操作、界面完整错误文字（包括 L01—L06 或 D01—D06 编号），以及终端是否有红色报错。截图请遮住姓名、学号和成绩等个人信息。终端错误先检查并遮住可能的秘密，不要发密码、验证码、Cookie、Token、encoded 字段或原始登录页面。

本阶段提交：`git commit -m "阶段5：接入真实教务"`。原始录制目录保持用户原有状态；测试提交自包含的最小脱敏节选，不把测试用合成字段发往生产。
