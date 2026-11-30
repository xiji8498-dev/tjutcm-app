# 教务登录录制摘要

开始：2026-11-24T15:43:43.503Z
结束：2026-11-24T15:46:08.691Z

## 范围与脱敏

- 操作由用户手动完成；工具没有判断登录是否成功，也没有猜测真实登录接口。
- 请求主清单仅记录 tjutcm.edu.cn 及其子域名；跨域跳转仅在重定向链中保留脱敏地址和状态。
- 不保存请求体/表单值、Cookie 值、Authorization、图片、HAR、trace、截图或浏览器会话导出。
- 学号、姓名替换成 <学号>、<姓名>；密码、Token、Cookie 值、加密密码、验证码和所有 URL 查询值替换成 <已隐藏>。
- 学号、姓名和发现的敏感值只用于内存脱敏；HTML 表单值全部隐藏，无法解析的 JSON/JS 不导出原文。
- 自动脱敏与下面的分类都需要人工复核；未知混淆/编码可能需要进一步删减，不要直接上传未经检查的结果。

## 观察到的登录与跳转步骤

以下按时间列出文档请求和 POST 请求，不表示已经验证认证协议。完整请求和全部重定向链见 requests.json。

| 请求 | 方法 | 状态 | 地址 | 表单字段名 | Cookie 名（请求 / 响应） |
| --- | --- | --- | --- | --- | --- |
| 1 | GET | 502 | http://jiaowu.tjutcm.edu.cn/jsxsd/ |  |  /  |
| 2 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/ |  |  / JSESSIONID, SERVERID |
| 10 | POST | 302 | http://jiaowu.tjutcm.edu.cn/jsxsd/xk/LoginToXk | encoded, RANDOMCODE | JSESSIONID, SERVERID /  |
| 11 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp |  | JSESSIONID, SERVERID /  |
| 37 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/xkgl/skjhQuery.do?Ves632DSdyV=<已隐藏> |  | JSESSIONID, SERVERID /  |
| 53 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/xskb/xskb_list.do |  | JSESSIONID, SERVERID /  |
| 69 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp |  | JSESSIONID, SERVERID /  |
| 95 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/xsdjks/xsdjks_list?Ves632DSdyV=<已隐藏> |  | JSESSIONID, SERVERID /  |
| 110 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/xsks/xsksap_query |  | JSESSIONID, SERVERID /  |
| 126 | POST | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/xsks/xsksap_list | xqlbmc, xnxqid, xqlb | JSESSIONID, SERVERID /  |
| 141 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/xsxj/xjxxgl.do?Ves632DSdyV=<已隐藏> |  | JSESSIONID, SERVERID /  |
| 158 | GET | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/kscj/cjcx_query |  | JSESSIONID, SERVERID /  |
| 166 | POST | 200 | http://jiaowu.tjutcm.edu.cn/jsxsd/kscj/cjcx_list | kksj, kcxz, kcmc, xsfs | JSESSIONID, SERVERID /  |

### 重定向链

- 请求 10：302 http://jiaowu.tjutcm.edu.cn/jsxsd/xk/LoginToXk → 200 http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp
- 请求 11：302 http://jiaowu.tjutcm.edu.cn/jsxsd/xk/LoginToXk → 200 http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp

## 保存的页面与脚本

分类根据 URL、页面标题和密码框推测；other 不等于无用，请结合自己的操作核对。

| 文件 | 推测分类 | 来源 | 地址 |
| --- | --- | --- | --- |
| scripts/00001-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/conwork.js |
| pages/00002-login.html | login | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/ |
| pages/00003-other.html | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp |
| scripts/00004-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| scripts/00005-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00006-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| pages/00007-other.html | other | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp |
| scripts/00008-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00009-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00010-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00011-other.html | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/xkgl/skjhQuery.do?Ves632DSdyV=<已隐藏> |
| pages/00012-other.html | other | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/xkgl/skjhQuery.do?Ves632DSdyV=<已隐藏> |
| scripts/00013-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00014-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00015-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00016-timetable.html | timetable | response | http://jiaowu.tjutcm.edu.cn/jsxsd/xskb/xskb_list.do |
| pages/00017-timetable.html | timetable | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/xskb/xskb_list.do |
| scripts/00018-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00019-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00020-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00021-other.html | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp |
| pages/00022-other.html | other | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/framework/xsMain.jsp |
| scripts/00023-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00024-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00025-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00026-exams.html | exams | response | http://jiaowu.tjutcm.edu.cn/jsxsd/xsdjks/xsdjks_list?Ves632DSdyV=<已隐藏> |
| pages/00027-exams.html | exams | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/xsdjks/xsdjks_list?Ves632DSdyV=<已隐藏> |
| scripts/00028-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00029-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00030-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00031-exams.html | exams | response | http://jiaowu.tjutcm.edu.cn/jsxsd/xsks/xsksap_query |
| pages/00032-exams.html | exams | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/xsks/xsksap_query |
| scripts/00033-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00034-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00035-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00036-exams.html | exams | response | http://jiaowu.tjutcm.edu.cn/jsxsd/xsks/xsksap_list |
| pages/00037-exams.html | exams | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/xsks/xsksap_list |
| scripts/00038-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00039-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00040-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00041-other.html | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/xsxj/xjxxgl.do?Ves632DSdyV=<已隐藏> |
| pages/00042-other.html | other | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/xsxj/xjxxgl.do?Ves632DSdyV=<已隐藏> |
| scripts/00043-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00044-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00045-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00046-grades.html | grades | response | http://jiaowu.tjutcm.edu.cn/jsxsd/kscj/cjcx_query |
| pages/00047-grades.html | grades | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/kscj/cjcx_query |
| scripts/00048-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/jquery-min.js |
| scripts/00049-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/common.js |
| scripts/00050-other.js | other | response | http://jiaowu.tjutcm.edu.cn/jsxsd/js/iepngfix_tilebg.js |
| pages/00051-exams.html | exams | response | http://jiaowu.tjutcm.edu.cn/jsxsd/kscj/cjcx_list |
| pages/00052-exams.html | exams | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/kscj/cjcx_list |
| pages/00053-grades.html | grades | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/kscj/cjcx_query |
| pages/00054-exams.html | exams | rendered-dom | http://jiaowu.tjutcm.edu.cn/jsxsd/kscj/cjcx_list |

## 完整性检查

- 学校域名请求：173 条；保存正文/DOM：54 份。
- login：1 份（分类仅供定位；0 份时先检查 other 和 JSON）。
- timetable：2 份（分类仅供定位；0 份时先检查 other 和 JSON）。
- exams：9 份（分类仅供定位；0 份时先检查 other 和 JSON）。
- grades：3 份（分类仅供定位；0 份时先检查 other 和 JSON）。
- 13 份文件因无法安全解析仅保存了占位符：pages/00002-login.html, scripts/00006-other.js, scripts/00008-other.js, pages/00011-other.html, pages/00012-other.html, scripts/00013-other.js, scripts/00018-other.js, scripts/00023-other.js, scripts/00028-other.js, scripts/00033-other.js, scripts/00038-other.js, scripts/00043-other.js, scripts/00048-other.js。这些文件不能作为完整协议证据。
- 已发现的外部 JS 引用均有对应响应文件（不保证覆盖运行时生成或未执行的分支）。
- 部分请求或页面读取失败，未输出原始异常。

提交前请按工具 README 再检查密码、学号、姓名和未知 Token 残留。
