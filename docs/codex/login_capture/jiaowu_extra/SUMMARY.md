# 录制摘要：教务补充

模式：教务补充（jiaowu_extra）
入口：http://jiaowu.tjutcm.edu.cn/jsxsd/
开始：2026-11-25T10:44:02.138Z
结束：2026-11-25T10:46:20.389Z

## 范围与脱敏

- 操作由用户手动完成；工具没有替用户自动登录，也不臆测接口协议。
- 请求主清单记录范围：tjutcm.edu.cn 及其所有子域名；跨域跳转仅在重定向链中保留脱敏地址和状态。
- 页面引用的外部 JS（含登录页引用的密码加密脚本）一并脱敏保存，用于核实真实加密逻辑。
- 不保存请求体/表单明文值、Cookie 值、Authorization、图片、HAR、trace、截图或浏览器会话导出。
- 学号、姓名、手机号分别替换成 <学号>、<姓名>、<手机号>；密码、Token、Cookie 值、加密密码、验证码和其余 URL 查询值替换成 <已隐藏>；预约记录中的座位号保留。
- HTML 表单输入值默认隐藏（座位号字段除外），无法安全解析的 JSON/JS 不导出原文。
- 自动脱敏与下面的分类仍需人工复核；提交前务必运行 README 中的 grep 检查命令。

## 观察到的登录与跳转步骤

以下按时间列出文档请求和 POST 请求。完整请求和全部重定向链见 requests.json。

| 请求 | 方法 | 状态 | 地址 | 表单字段名 | Cookie 名（请求 / 响应） |
| --- | --- | --- | --- | --- | --- |
| 1 | GET | 502 | http://jiaowu.tjutcm.edu.cn/jsxsd/ |  |  /  |
| 2 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/ |  |  / JSESSIONID, SERVERID |
| 10 | POST | 302 | http://jiaowu.tjutcm.edu.cn/jsxsd/xk/LoginToXk | encoded, RANDOMCODE | JSESSIONID, SERVERID /  |
| 11 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp |  | JSESSIONID, SERVERID /  |
| 37 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/xsdjks/xsdjks_list?Ves632DSdyV=<已隐藏> |  | JSESSIONID, SERVERID /  |
| 52 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/xsxj/xjxxgl.do?Ves632DSdyV=<已隐藏> |  | JSESSIONID, SERVERID /  |
| 69 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/kscj/djkscj_list |  | JSESSIONID, SERVERID /  |
| 84 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp |  | JSESSIONID, SERVERID /  |
| 110 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/xkgl/skjhQuery.do?Ves632DSdyV=<已隐藏> |  | JSESSIONID, SERVERID /  |
| 126 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/xskb/xskb_list.do |  | JSESSIONID, SERVERID /  |

### 重定向链

- 请求 10：302 http://jiaowu.tjutcm.edu.cn/jsxsd/xk/LoginToXk → 200 http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp
- 请求 11：302 http://jiaowu.tjutcm.edu.cn/jsxsd/xk/LoginToXk → 200 http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp

### 登录页关联 JS 脚本（用于核对密码加密方式）

- `scripts/00001-login.js` ← http://jiaowu.tjutcm.edu.cn/jsxsd/js/conwork.js (response)

## 保存的页面与脚本

分类根据 URL、页面标题和密码框推测；other 不等于无用，请结合自己的操作核对。

| 文件 | 推测分类 | 来源 | 地址 |
| --- | --- | --- | --- |
| scripts/00001-login.js | login | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/conwork.js |
| pages/00002-login.html | login | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/ |
| pages/00003-other.html | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp |
| scripts/00004-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| scripts/00005-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00006-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| pages/00007-other.html | other | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp |
| scripts/00008-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00009-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00010-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00011-level-exams.html | level-exams | response | http://jiaowu.tjutcm.edu.cn/jsxsd/xsdjks/xsdjks_list?Ves632DSdyV=<已隐藏> |
| pages/00012-level-exams.html | level-exams | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/xsdjks/xsdjks_list?Ves632DSdyV=<已隐藏> |
| scripts/00013-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00014-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00015-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00016-other.html | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/xsxj/xjxxgl.do?Ves632DSdyV=<已隐藏> |
| pages/00017-other.html | other | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/xsxj/xjxxgl.do?Ves632DSdyV=<已隐藏> |
| scripts/00018-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00019-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00020-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00021-level-exams.html | level-exams | response | http://jiaowu.tjutcm.edu.cn/jsxsd/kscj/djkscj_list |
| pages/00022-level-exams.html | level-exams | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/kscj/djkscj_list |
| scripts/00023-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00024-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00025-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00026-other.html | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp |
| pages/00027-other.html | other | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp |
| scripts/00028-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00029-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00030-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00031-other.html | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/xkgl/skjhQuery.do?Ves632DSdyV=<已隐藏> |
| pages/00032-other.html | other | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/xkgl/skjhQuery.do?Ves632DSdyV=<已隐藏> |
| scripts/00033-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00034-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00035-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00036-timetable.html | timetable | response | http://jiaowu.tjutcm.edu.cn/jsxsd/xskb/xskb_list.do |
| pages/00037-timetable.html | timetable | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/xskb/xskb_list.do |
| pages/00038-timetable.html | timetable | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/xskb/xskb_list.do |

## 完整性检查

- 目标域名请求：141 条；保存正文/DOM/JS：38 份。
- login：2 份（分类仅供定位；0 份时请同时检查 other 和 JSON）。
- level-exams：4 份（分类仅供定位；0 份时请同时检查 other 和 JSON）。
- timetable：3 份（分类仅供定位；0 份时请同时检查 other 和 JSON）。
- period-times：0 份（分类仅供定位；0 份时请同时检查 other 和 JSON）。
- grades：0 份（分类仅供定位；0 份时请同时检查 other 和 JSON）。
- 10 份文件因无法安全解析仅保存了占位符：pages/00002-login.html, scripts/00006-other.js, scripts/00008-other.js, scripts/00013-other.js, scripts/00018-other.js, scripts/00023-other.js, scripts/00028-other.js, pages/00031-other.html, pages/00032-other.html, scripts/00033-other.js。这些文件不能作为完整协议证据。
- 已发现的外部 JS 引用均有对应响应文件（不保证覆盖运行时动态生成或未执行的分支）。
- 部分请求或页面读取失败，未输出原始异常。

提交前请按工具 README 运行 grep 命令检查密码、手机号、学号、姓名和未知 Token 残留。
