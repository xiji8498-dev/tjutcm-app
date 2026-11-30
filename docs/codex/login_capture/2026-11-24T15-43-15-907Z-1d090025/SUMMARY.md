# 教务登录录制摘要

开始：2026-11-24T15:38:17.992Z
结束：2026-11-24T15:43:16.050Z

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
| 1 | GET | 200 | http://jiaowu.tjutcm.edu.cn/ |  |  / JSESSIONID, SERVERID |
| 9 | POST | 200 | http://jiaowu.tjutcm.edu.cn/Logon.do?method=<已隐藏>&flag=<已隐藏> |  | JSESSIONID, SERVERID / JSESSIONID |
| 10 | POST | 200 | http://jiaowu.tjutcm.edu.cn/Logon.do?method=<已隐藏> | view, useDogCode, encoded, RANDOMCODE | JSESSIONID, SERVERID / JSESSIONID |
| 18 | POST | 200 | http://jiaowu.tjutcm.edu.cn/Logon.do?method=<已隐藏> | view, useDogCode, encoded, RANDOMCODE | JSESSIONID, SERVERID / JSESSIONID |
| 26 | POST | 200 | http://jiaowu.tjutcm.edu.cn/Logon.do?method=<已隐藏>&flag=<已隐藏> |  | JSESSIONID, SERVERID / JSESSIONID |
| 27 | POST | 200 | http://jiaowu.tjutcm.edu.cn/Logon.do?method=<已隐藏> | view, useDogCode, encoded, RANDOMCODE | JSESSIONID, SERVERID / JSESSIONID |

### 重定向链


## 保存的页面与脚本

分类根据 URL、页面标题和密码框推测；other 不等于无用，请结合自己的操作核对。

| 文件 | 推测分类 | 来源 | 地址 |
| --- | --- | --- | --- |
| pages/00001-login.html | login | response | http://jiaowu.tjutcm.edu.cn/ |
| scripts/00002-other.js | other | response | http://jiaowu.tjutcm.edu.cn/framework/commonJs/jquery.min.js |
| scripts/00003-other.js | other | response | http://jiaowu.tjutcm.edu.cn/js/jspublic.js |
| pages/00004-login.html | login | rendered-dom | http://jiaowu.tjutcm.edu.cn/ |
| pages/00005-other.html | other | response | http://jiaowu.tjutcm.edu.cn/Logon.do?method=<已隐藏>&flag=<已隐藏> |
| scripts/00006-other.js | other | response | http://jiaowu.tjutcm.edu.cn/js/jspublic.js |
| scripts/00007-other.js | other | response | http://jiaowu.tjutcm.edu.cn/framework/commonJs/jquery.min.js |
| pages/00008-login.html | login | response | http://jiaowu.tjutcm.edu.cn/Logon.do?method=<已隐藏> |
| pages/00009-login.html | login | rendered-dom | http://jiaowu.tjutcm.edu.cn/Logon.do?method=<已隐藏> |
| scripts/00010-other.js | other | response | http://jiaowu.tjutcm.edu.cn/js/jspublic.js |
| scripts/00011-other.js | other | response | http://jiaowu.tjutcm.edu.cn/framework/commonJs/jquery.min.js |
| pages/00012-login.html | login | response | http://jiaowu.tjutcm.edu.cn/Logon.do?method=<已隐藏> |
| pages/00013-login.html | login | rendered-dom | http://jiaowu.tjutcm.edu.cn/Logon.do?method=<已隐藏> |
| scripts/00014-other.js | other | response | http://jiaowu.tjutcm.edu.cn/js/jspublic.js |
| scripts/00015-other.js | other | response | http://jiaowu.tjutcm.edu.cn/framework/commonJs/jquery.min.js |
| pages/00016-login.html | login | response | http://jiaowu.tjutcm.edu.cn/Logon.do?method=<已隐藏> |
| pages/00017-login.html | login | rendered-dom | http://jiaowu.tjutcm.edu.cn/Logon.do?method=<已隐藏> |

## 完整性检查

- 学校域名请求：34 条；保存正文/DOM：17 份。
- login：8 份（分类仅供定位；0 份时先检查 other 和 JSON）。
- timetable：0 份（分类仅供定位；0 份时先检查 other 和 JSON）。
- exams：0 份（分类仅供定位；0 份时先检查 other 和 JSON）。
- grades：0 份（分类仅供定位；0 份时先检查 other 和 JSON）。
- 16 份文件因无法安全解析仅保存了占位符：pages/00001-login.html, scripts/00002-other.js, scripts/00003-other.js, pages/00004-login.html, scripts/00006-other.js, scripts/00007-other.js, pages/00008-login.html, pages/00009-login.html, scripts/00010-other.js, scripts/00011-other.js, pages/00012-login.html, pages/00013-login.html, scripts/00014-other.js, scripts/00015-other.js, pages/00016-login.html, pages/00017-login.html。这些文件不能作为完整协议证据。
- 已发现的外部 JS 引用均有对应响应文件（不保证覆盖运行时生成或未执行的分支）。
- 响应 26 的正文读取失败，未输出原始异常。

提交前请按工具 README 再检查密码、学号、姓名和未知 Token 残留。
