# 录制摘要：学习通

模式：学习通（chaoxing）
入口：https://passport2.chaoxing.com/
开始：2026-11-25T10:53:07.868Z
结束：2026-11-25T10:54:00.086Z

## 范围与脱敏

- 操作由用户手动完成；工具没有替用户自动登录，也不臆测接口协议。
- 请求主清单记录范围：chaoxing.com 及其所有子域名；跨域跳转仅在重定向链中保留脱敏地址和状态。
- 页面引用的外部 JS（含登录页引用的密码加密脚本）一并脱敏保存，用于核实真实加密逻辑。
- 不保存请求体/表单明文值、Cookie 值、Authorization、图片、HAR、trace、截图或浏览器会话导出。
- 学号、姓名、手机号分别替换成 <学号>、<姓名>、<手机号>；密码、Token、Cookie 值、加密密码、验证码和其余 URL 查询值替换成 <已隐藏>；预约记录中的座位号保留。
- HTML 表单输入值默认隐藏（座位号字段除外），无法安全解析的 JSON/JS 不导出原文。
- 自动脱敏与下面的分类仍需人工复核；提交前务必运行 README 中的 grep 检查命令。

## 观察到的登录与跳转步骤

以下按时间列出文档请求和 POST 请求。完整请求和全部重定向链见 requests.json。

| 请求 | 方法 | 状态 | 地址 | 表单字段名 | Cookie 名（请求 / 响应） |
| --- | --- | --- | --- | --- | --- |
| 1 | GET | 302 | https://passport2.chaoxing.com/ |  |  / JSESSIONID, route |
| 2 | GET | 200 | https://passport2.chaoxing.com/login?fid=<已隐藏>&refer=<已隐藏> |  | JSESSIONID, route /  |
| 27 | POST | 200 | https://passport2.chaoxing.com/getauthstatus/v<已隐藏> | enc, uuid, doubleFactorLogin, forbidotherlogin | JSESSIONID, route, retainlogin /  |
| 28 | POST | 200 | https://passport2.chaoxing.com/getauthstatus/v<已隐藏> | enc, uuid, doubleFactorLogin, forbidotherlogin | JSESSIONID, route, retainlogin /  |
| 29 | POST | 200 | https://passport2.chaoxing.com/getauthstatus/v<已隐藏> | enc, uuid, doubleFactorLogin, forbidotherlogin | JSESSIONID, route, retainlogin /  |
| 30 | POST | 200 | https://passport2.chaoxing.com/getauthstatus/v<已隐藏> | enc, uuid, doubleFactorLogin, forbidotherlogin | JSESSIONID, route, retainlogin /  |
| 32 | POST | 200 | https://passport2.chaoxing.com/getauthstatus/v<已隐藏> | enc, uuid, doubleFactorLogin, forbidotherlogin | JSESSIONID, route, retainlogin /  |
| 33 | POST | 200 | https://passport2.chaoxing.com/fanyalogin | fid, uname, password, refer, t, forbidotherlogin, validate, doubleFactorLogin, independentId, independentNameId | JSESSIONID, route, retainlogin / fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG |
| 34 | GET | 301 | http://i.mooc.chaoxing.com/ |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG /  |
| 35 | GET | 302 | https://i.mooc.chaoxing.com/ |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG / source |
| 36 | GET | 302 | https://i.mooc.chaoxing.com/space/index?t=<已隐藏> |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source / spaceFidEnc |
| 37 | GET | 301 | http://i.mooc.chaoxing.com/space/index?ws=<已隐藏>&t=<已隐藏> |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source, spaceFidEnc /  |
| 38 | GET | 302 | https://i.mooc.chaoxing.com/?ws=<已隐藏>&t=<已隐藏> |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source, spaceFidEnc / source |
| 39 | GET | 200 | https://i.mooc.chaoxing.com/space/index?t=<已隐藏> |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source, spaceFidEnc / jrose |
| 59 | GET | 200 | https://mooc1-1.chaoxing.com/visit/interaction?s=<已隐藏> |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source, thirdRegist / k8s, jrose, route |
| 91 | POST | 200 | https://mooc1-1.chaoxing.com/mooc-ans/visit/courselistdata | courseType, courseFolderId, baseEducation, superstarClass, courseFolderSize | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source, thirdRegist, k8s, jrose, route /  |
| 112 | GET | 200 | https://mooc1-1.chaoxing.com/visit/interaction?s=<已隐藏> |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source, thirdRegist, k8s, jrose, route /  |
| 142 | POST | 200 | https://mooc1-1.chaoxing.com/mooc-ans/visit/courselistdata | courseType, courseFolderId, baseEducation, superstarClass, courseFolderSize | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source, thirdRegist, k8s, jrose, route /  |
| 163 | GET | 302 | https://mooc1-1.chaoxing.com/mooc-ans/visit/stucoursemiddle?courseid=<已隐藏>&clazzid=<已隐藏>&vc=<已隐藏>&cpi=<已隐藏>&ismooc<已隐藏>=<已隐藏>&v=<已隐藏> |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source, thirdRegist, k8s, jrose, route /  |
| 164 | GET | 200 | https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/mycourse/stu?courseid=<已隐藏>&clazzid=<已隐藏>&cpi=<已隐藏>&enc=<已隐藏>&t=<已隐藏>&pageHeader=<已隐藏>&v=<已隐藏>&hideHead=<已隐藏> |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source, thirdRegist / k8s, jrose, route |
| 193 | GET | 200 | https://mobilelearn.chaoxing.com/page/active/stuActiveList?courseid=<已隐藏>&clazzid=<已隐藏>&cpi=<已隐藏>&ut=<已隐藏>&t=<已隐藏>&userId=<已隐藏>&enc<已隐藏>=<已隐藏>&stuenc=<已隐藏>&fid=<已隐藏> |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source, thirdRegist / route |
| 236 | GET | 200 | https://mooc1.chaoxing.com/mooc<已隐藏>/work/list?courseId=<已隐藏>&classId=<已隐藏>&cpi=<已隐藏>&ut=<已隐藏>&t=<已隐藏>&stuenc=<已隐藏>&enc=<已隐藏> |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source, thirdRegist / k8s, jrose, route |
| 249 | GET | 200 | https://mooc1.chaoxing.com/exam-ans/mooc<已隐藏>/exam/exam-list?courseid=<已隐藏>&clazzid=<已隐藏>&cpi=<已隐藏>&ut=<已隐藏>&t=<已隐藏>&userId=<已隐藏>&enc<已隐藏>=<已隐藏>&stuenc=<已隐藏>&enc=<已隐藏>&openc=<已隐藏> |  | fid, _uid, _d, UID, vc<已隐藏>, uf, cx_p_token, p_auth_token, xxtenc, DSSTASH_LOG, source, thirdRegist, k8s, jrose, route / k8sexam, jrose |

### 重定向链

- 请求 1：302 https://passport2.chaoxing.com/ → 200 https://passport2.chaoxing.com/login?fid=<已隐藏>&refer=<已隐藏>
- 请求 2：302 https://passport2.chaoxing.com/ → 200 https://passport2.chaoxing.com/login?fid=<已隐藏>&refer=<已隐藏>
- 请求 34：301 http://i.mooc.chaoxing.com/ → 302 https://i.mooc.chaoxing.com/ → 302 https://i.mooc.chaoxing.com/space/index?t=<已隐藏> → 301 http://i.mooc.chaoxing.com/space/index?ws=<已隐藏>&t=<已隐藏> → 302 https://i.mooc.chaoxing.com/?ws=<已隐藏>&t=<已隐藏> → 200 https://i.mooc.chaoxing.com/space/index?t=<已隐藏>
- 请求 35：301 http://i.mooc.chaoxing.com/ → 302 https://i.mooc.chaoxing.com/ → 302 https://i.mooc.chaoxing.com/space/index?t=<已隐藏> → 301 http://i.mooc.chaoxing.com/space/index?ws=<已隐藏>&t=<已隐藏> → 302 https://i.mooc.chaoxing.com/?ws=<已隐藏>&t=<已隐藏> → 200 https://i.mooc.chaoxing.com/space/index?t=<已隐藏>
- 请求 36：301 http://i.mooc.chaoxing.com/ → 302 https://i.mooc.chaoxing.com/ → 302 https://i.mooc.chaoxing.com/space/index?t=<已隐藏> → 301 http://i.mooc.chaoxing.com/space/index?ws=<已隐藏>&t=<已隐藏> → 302 https://i.mooc.chaoxing.com/?ws=<已隐藏>&t=<已隐藏> → 200 https://i.mooc.chaoxing.com/space/index?t=<已隐藏>
- 请求 37：301 http://i.mooc.chaoxing.com/ → 302 https://i.mooc.chaoxing.com/ → 302 https://i.mooc.chaoxing.com/space/index?t=<已隐藏> → 301 http://i.mooc.chaoxing.com/space/index?ws=<已隐藏>&t=<已隐藏> → 302 https://i.mooc.chaoxing.com/?ws=<已隐藏>&t=<已隐藏> → 200 https://i.mooc.chaoxing.com/space/index?t=<已隐藏>
- 请求 38：301 http://i.mooc.chaoxing.com/ → 302 https://i.mooc.chaoxing.com/ → 302 https://i.mooc.chaoxing.com/space/index?t=<已隐藏> → 301 http://i.mooc.chaoxing.com/space/index?ws=<已隐藏>&t=<已隐藏> → 302 https://i.mooc.chaoxing.com/?ws=<已隐藏>&t=<已隐藏> → 200 https://i.mooc.chaoxing.com/space/index?t=<已隐藏>
- 请求 39：301 http://i.mooc.chaoxing.com/ → 302 https://i.mooc.chaoxing.com/ → 302 https://i.mooc.chaoxing.com/space/index?t=<已隐藏> → 301 http://i.mooc.chaoxing.com/space/index?ws=<已隐藏>&t=<已隐藏> → 302 https://i.mooc.chaoxing.com/?ws=<已隐藏>&t=<已隐藏> → 200 https://i.mooc.chaoxing.com/space/index?t=<已隐藏>
- 请求 52：302 https://photo.chaoxing.com/p/<已隐藏>_8<已隐藏> → 200 https://p.cldisk.com/star<已隐藏>/8<已隐藏>_8<已隐藏>c/e7f59<已隐藏><已隐藏><已隐藏>b66<已隐藏><已隐藏><已隐藏>8d68<已隐藏><已隐藏>7b7e49d69dd<已隐藏>.png
- 请求 163：302 https://mooc1-1.chaoxing.com/mooc-ans/visit/stucoursemiddle?courseid=<已隐藏>&clazzid=<已隐藏>&vc=<已隐藏>&cpi=<已隐藏>&ismooc<已隐藏>=<已隐藏>&v=<已隐藏> → 200 https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/mycourse/stu?courseid=<已隐藏>&clazzid=<已隐藏>&cpi=<已隐藏>&enc=<已隐藏>&t=<已隐藏>&pageHeader=<已隐藏>&v=<已隐藏>&hideHead=<已隐藏>
- 请求 164：302 https://mooc1-1.chaoxing.com/mooc-ans/visit/stucoursemiddle?courseid=<已隐藏>&clazzid=<已隐藏>&vc=<已隐藏>&cpi=<已隐藏>&ismooc<已隐藏>=<已隐藏>&v=<已隐藏> → 200 https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/mycourse/stu?courseid=<已隐藏>&clazzid=<已隐藏>&cpi=<已隐藏>&enc=<已隐藏>&t=<已隐藏>&pageHeader=<已隐藏>&v=<已隐藏>&hideHead=<已隐藏>
- 请求 188：302 https://photo.chaoxing.com/p/<已隐藏>_8<已隐藏> → 200 https://p.cldisk.com/star<已隐藏>/8<已隐藏>_8<已隐藏>c/e7f59<已隐藏><已隐藏><已隐藏>b66<已隐藏><已隐藏><已隐藏>8d68<已隐藏><已隐藏>7b7e49d69dd<已隐藏>.png

### 登录页关联 JS 脚本（用于核对密码加密方式）

- `scripts/00002-login.js` ← https://passport2-static.chaoxing.com/js/common/jquery.base64.js (response)
- `scripts/00003-login.js` ← https://passport2-static.chaoxing.com/js/common/commonUtil.js?v=<已隐藏> (response)
- `scripts/00004-login.js` ← https://passport2-static.chaoxing.com/js/common/CXJSBridge.<已隐藏>.<已隐藏>.js (response)
- `scripts/00005-login.js` ← https://passport2-static.chaoxing.com/js/fanya/util.js?v=<已隐藏> (response)
- `scripts/00006-login.js` ← https://passport2-static.chaoxing.com/js/common/crypto-js.min.js (response)
- `scripts/00007-login.js` ← https://passport2-static.chaoxing.com/js/jquery.min.js (response)
- `scripts/00008-login.js` ← https://passport2-static.chaoxing.com/js/fanya/login.js?v=<已隐藏> (response)

## 保存的页面与脚本

分类根据 URL、页面标题和密码框推测；other 不等于无用，请结合自己的操作核对。

| 文件 | 推测分类 | 来源 | 地址 |
| --- | --- | --- | --- |
| pages/00001-login.html | login | response | https://passport2.chaoxing.com/login?fid=<已隐藏>&refer=<已隐藏> |
| scripts/00002-login.js | login | response | https://passport2-static.chaoxing.com/js/common/jquery.base64.js |
| scripts/00003-login.js | login | response | https://passport2-static.chaoxing.com/js/common/commonUtil.js?v=<已隐藏> |
| scripts/00004-login.js | login | response | https://passport2-static.chaoxing.com/js/common/CXJSBridge.<已隐藏>.<已隐藏>.js |
| scripts/00005-login.js | login | response | https://passport2-static.chaoxing.com/js/fanya/util.js?v=<已隐藏> |
| scripts/00006-login.js | login | response | https://passport2-static.chaoxing.com/js/common/crypto-js.min.js |
| scripts/00007-login.js | login | response | https://passport2-static.chaoxing.com/js/jquery.min.js |
| scripts/00008-login.js | login | response | https://passport2-static.chaoxing.com/js/fanya/login.js?v=<已隐藏> |
| pages/00009-login.html | login | rendered-dom | https://passport2.chaoxing.com/login?fid=<已隐藏>&refer=<已隐藏> |
| pages/00010-login.html | login | response | https://passport2.chaoxing.com/getauthstatus/v<已隐藏> |
| pages/00011-login.html | login | response | https://passport2.chaoxing.com/getauthstatus/v<已隐藏> |
| pages/00012-login.html | login | response | https://passport2.chaoxing.com/getauthstatus/v<已隐藏> |
| pages/00013-login.html | login | response | https://passport2.chaoxing.com/getauthstatus/v<已隐藏> |
| pages/00014-login.html | login | response | https://passport2.chaoxing.com/getauthstatus/v<已隐藏> |
| pages/00015-courses.html | courses | response | https://i.mooc.chaoxing.com/space/index?t=<已隐藏> |
| scripts/00016-courses.js | courses | response | https://i.mooc.chaoxing.com/static/space/js/jquery-<已隐藏>.7.<已隐藏>.min.js |
| scripts/00017-courses.js | courses | response | https://i.mooc.chaoxing.com/static/space/js/global.js |
| scripts/00018-courses.js | courses | response | https://i.mooc.chaoxing.com/static/space/staticfile/layui/layui.js |
| scripts/00019-other.js | other | response | https://www.fanya.chaoxing.com/passport/allHead.shtml?t=<已隐藏> |
| scripts/00020-other.js | other | response | https://groupweb.chaoxing.com/res/js/common/form.utils.js |
| pages/00021-courses.html | courses | rendered-dom | https://i.mooc.chaoxing.com/space/index?t=<已隐藏> |
| pages/00022-courses.html | courses | response | https://mooc1-1.chaoxing.com/visit/interaction?s=<已隐藏> |
| scripts/00023-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/static/js/domain.js |
| scripts/00024-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/js/ServerHost.js |
| scripts/00025-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/js/statistic/unnormal/lib/layui-v<已隐藏>.5.4/layui/layui.js |
| scripts/00026-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/iframeResizer.contentWindow.min.js |
| scripts/00027-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/js/jquery.nicescroll.min.js |
| scripts/00028-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/common.js |
| scripts/00029-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/poplayout.js |
| scripts/00030-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/poptoast.js |
| scripts/00031-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/course/course.js?v=<已隐藏> |
| scripts/00032-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/course/pagePopup.js?v=<已隐藏> |
| scripts/00033-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/course/toTop.js?v=<已隐藏> |
| scripts/00034-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/course/pcClientCourse.js?v=<已隐藏> |
| scripts/00035-courses.js | courses | response | https://mooc-res2.chaoxing.com/mooc-ans/js/common/jquery-migrate.min.js |
| scripts/00036-courses.js | courses | response | https://mooc-res2.chaoxing.com/mooc-ans/js/common/jquery.min.js |
| scripts/00037-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/js/lib/cropper/cropper.js |
| pages/00038-courses.html | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/visit/courselistdata |
| scripts/00039-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/js/statistic/unnormal/lib/layui-v<已隐藏>.5.4/layui/lay/modules/layer.js |
| scripts/00040-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/static/js/domain.js |
| pages/00041-courses.html | courses | response | https://mooc1-1.chaoxing.com/visit/interaction?s=<已隐藏> |
| scripts/00042-courses.js | courses | response | https://mooc-res2.chaoxing.com/mooc-ans/js/common/jquery.min.js |
| scripts/00043-courses.js | courses | response | https://mooc-res2.chaoxing.com/mooc-ans/js/common/jquery-migrate.min.js |
| scripts/00044-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/iframeResizer.contentWindow.min.js |
| scripts/00045-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/js/jquery.nicescroll.min.js |
| scripts/00046-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/js/statistic/unnormal/lib/layui-v<已隐藏>.5.4/layui/layui.js |
| scripts/00047-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/js/lib/cropper/cropper.js |
| scripts/00048-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/common.js |
| scripts/00049-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/poplayout.js |
| scripts/00050-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/poptoast.js |
| scripts/00051-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/course/course.js?v=<已隐藏> |
| scripts/00052-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/course/pagePopup.js?v=<已隐藏> |
| scripts/00053-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/course/toTop.js?v=<已隐藏> |
| scripts/00054-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/course/pcClientCourse.js?v=<已隐藏> |
| scripts/00055-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/js/ServerHost.js |
| pages/00056-courses.html | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/visit/courselistdata |
| scripts/00057-courses.js | courses | response | https://mooc1-1.chaoxing.com/mooc-ans/js/statistic/unnormal/lib/layui-v<已隐藏>.5.4/layui/lay/modules/layer.js |
| pages/00058-courses.html | courses | response | https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/mycourse/stu?courseid=<已隐藏>&clazzid=<已隐藏>&cpi=<已隐藏>&enc=<已隐藏>&t=<已隐藏>&pageHeader=<已隐藏>&v=<已隐藏>&hideHead=<已隐藏> |
| scripts/00059-courses.js | courses | response | https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/js/ServerHost.js?<已隐藏><已隐藏><已隐藏><已隐藏>-<已隐藏>9<已隐藏><已隐藏>-<已隐藏>6<已隐藏><已隐藏>=<已隐藏> |
| scripts/00060-courses.js | courses | response | https://mooc2-ans.chaoxing.com/head/passport/all-head-new.shtml?hideOldVersion=<已隐藏>&showOnlineSupport=<已隐藏> |
| scripts/00061-courses.js | courses | response | https://mooc-res2-gray.chaoxing.com/mooc<已隐藏>-ans/js/common/jquery.min.js |
| scripts/00062-courses.js | courses | response | https://mooc-res2-gray.chaoxing.com/mooc<已隐藏>-ans/js/common/jquery.nicescroll.min.js |
| scripts/00063-courses.js | courses | response | https://mooc-res2-gray.chaoxing.com/mooc<已隐藏>-ans/js/common/poptoast.js?v=<已隐藏> |
| scripts/00064-courses.js | courses | response | https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/static/js/domain.js |
| scripts/00065-courses.js | courses | response | https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/js/course-stu.js?v=<已隐藏> |
| scripts/00066-courses.js | courses | response | https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/js/contentLoader.js?v=<已隐藏> |
| scripts/00067-courses.js | courses | response | https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/js/backtop.min.js?v=<已隐藏> |
| scripts/00068-courses.js | courses | response | https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/js/common.js?v=<已隐藏> |
| scripts/00069-courses.js | courses | response | https://mooc2-ans.chaoxing.com/head/template/new-head/common.js?v=<已隐藏> |
| scripts/00070-courses.js | courses | response | https://mooc2-ans.chaoxing.com/head/static/js/jquery-<已隐藏>.6.<已隐藏>.min.js |
| pages/00071-courses.html | courses | rendered-dom | https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/mycourse/stu?courseid=<已隐藏>&clazzid=<已隐藏>&cpi=<已隐藏>&enc=<已隐藏>&t=<已隐藏>&pageHeader=<已隐藏>&v=<已隐藏>&hideHead=<已隐藏> |
| pages/00072-courses.html | courses | response | https://mobilelearn.chaoxing.com/page/active/stuActiveList?courseid=<已隐藏>&clazzid=<已隐藏>&cpi=<已隐藏>&ut=<已隐藏>&t=<已隐藏>&userId=<已隐藏>&enc<已隐藏>=<已隐藏>&stuenc=<已隐藏>&fid=<已隐藏> |
| scripts/00073-other.js | other | response | https://mobilelearn.chaoxing.com/widget/service-domain/serviceDomainScript?DB_STRATEGY=<已隐藏> |
| scripts/00074-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/common/outLinkInterceptor.js?v=<已隐藏> |
| scripts/00075-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/axios-<已隐藏>.<已隐藏>9.<已隐藏>.min.js |
| scripts/00076-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/jquery.min.js |
| scripts/00077-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/jquery.nicescroll.min.js |
| scripts/00078-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/yunpan/popPage/jquery.cookie.js?v=<已隐藏> |
| scripts/00079-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/polyfill/polyfill.min.js |
| scripts/00080-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/vue.js |
| scripts/00081-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/js/widget/jquery.i<已隐藏>8n.properties.js?v=<已隐藏> |
| scripts/00082-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/js/widget/readproperties.js?v=<已隐藏> |
| scripts/00083-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/common/pop.js?v=<已隐藏> |
| scripts/00084-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/common/poplayout.js?v=<已隐藏> |
| scripts/00085-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/language/vue-i<已隐藏>8n.js?v=<已隐藏> |
| scripts/00086-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/common/common.js?v=<已隐藏> |
| scripts/00087-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/common/select.js?v=<已隐藏> |
| scripts/00088-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/version.js?v=<已隐藏> |
| scripts/00089-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/xlPaging.js?v=<已隐藏> |
| scripts/00090-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/viewer-jquery.min.js?v=<已隐藏> |
| scripts/00091-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/language/classroom-i<已隐藏>8n-config.js?v=<已隐藏> |
| scripts/00092-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/polyfill/babel.min.js |
| scripts/00093-other.js | other | response | https://mobilelearn-static.chaoxing.com/mobilelearn/xinfanya/js/common/domain.js?v=<已隐藏> |
| pages/00094-courses.json | courses | response | https://mobilelearn.chaoxing.com/v<已隐藏>/apis/class/getClassDetail?fid=<已隐藏>&courseId=<已隐藏>&classId=<已隐藏> |
| pages/00095-courses.json | courses | response | https://mobilelearn.chaoxing.com/v<已隐藏>/apis/class/getIsIos?DB_STRATEGY=<已隐藏>&fid=<已隐藏>&courseId=<已隐藏> |
| pages/00096-courses.json | courses | response | https://mobilelearn.chaoxing.com/v<已隐藏>/apis/active/student/activelist?fid=<已隐藏>&courseId=<已隐藏>&classId=<已隐藏>&showNotStartedActive=<已隐藏>&_=<已隐藏> |
| pages/00097-courses.json | courses | response | https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/ai-evaluate/v<已隐藏>/answer/activities?courseid=<已隐藏>&clazzid=<已隐藏> |
| pages/00098-courses.json | courses | response | https://mobilelearn.chaoxing.com/v<已隐藏>/apis/active/getData?DB_STRATEGY=<已隐藏>&courseId=<已隐藏>&classId=<已隐藏> |
| pages/00099-homework.html | homework | response | https://mooc1.chaoxing.com/mooc<已隐藏>/work/list?courseId=<已隐藏>&classId=<已隐藏>&cpi=<已隐藏>&ut=<已隐藏>&t=<已隐藏>&stuenc=<已隐藏>&enc=<已隐藏> |
| scripts/00100-courses.js | courses | response | https://mooc-res2.chaoxing.com/mooc-ans/js/common/jquery-migrate.min.js |
| scripts/00101-courses.js | courses | response | https://mooc-res2.chaoxing.com/mooc-ans/js/common/jquery.min.js |
| scripts/00102-courses.js | courses | response | https://mooc1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/poplayout.js |
| scripts/00103-courses.js | courses | response | https://mooc1.chaoxing.com/mooc-ans/mooc<已隐藏>/js/xlPaging.js |
| scripts/00104-courses.js | courses | response | https://mooc1.chaoxing.com/mooc-ans/js/jquery.nicescroll.min.js |
| scripts/00105-courses.js | courses | response | https://mooc1.chaoxing.com/mooc-ans/js/ServerHost.js |
| pages/00106-exams.html | exams | response | https://mooc1.chaoxing.com/exam-ans/mooc<已隐藏>/exam/exam-list?courseid=<已隐藏>&clazzid=<已隐藏>&cpi=<已隐藏>&ut=<已隐藏>&t=<已隐藏>&userId=<已隐藏>&enc<已隐藏>=<已隐藏>&stuenc=<已隐藏>&enc=<已隐藏>&openc=<已隐藏> |
| scripts/00107-exams.js | exams | response | https://mooc1.chaoxing.com/exam-ans/mooc<已隐藏>/js/poptoast.js |
| scripts/00108-exams.js | exams | response | https://mooc1.chaoxing.com/exam-ans/mooc<已隐藏>/js/poplayout.js?v=<已隐藏> |
| scripts/00109-exams.js | exams | response | https://mooc1.chaoxing.com/exam-ans/mooc<已隐藏>/js/xlPaging.js |
| scripts/00110-exams.js | exams | response | https://mooc-res2.chaoxing.com/exam-ans/js/common/jquery-migrate.min.js |
| scripts/00111-exams.js | exams | response | https://mooc-res2.chaoxing.com/exam-ans/js/common/jquery.min.js |
| scripts/00112-exams.js | exams | response | https://mooc1.chaoxing.com/exam-ans/mooc<已隐藏>/js/exam/stu-exam-list.js?v=<已隐藏> |
| scripts/00113-exams.js | exams | response | https://mooc1.chaoxing.com/exam-ans/js/jquery.nicescroll.min.js |
| pages/00114-courses.html | courses | rendered-dom | https://i.mooc.chaoxing.com/space/index?t=<已隐藏> |
| pages/00115-courses.html | courses | rendered-dom | https://mooc1-1.chaoxing.com/visit/interaction?s=<已隐藏> |
| pages/00116-courses.html | courses | rendered-dom | https://mooc2-ans.chaoxing.com/mooc<已隐藏>-ans/mycourse/stu?courseid=<已隐藏>&clazzid=<已隐藏>&cpi=<已隐藏>&enc=<已隐藏>&t=<已隐藏>&pageHeader=<已隐藏>&v=<已隐藏>&hideHead=<已隐藏> |
| pages/00117-exams.html | exams | rendered-dom | https://mooc1.chaoxing.com/exam-ans/mooc<已隐藏>/exam/exam-list?courseid=<已隐藏>&clazzid=<已隐藏>&cpi=<已隐藏>&ut=<已隐藏>&t=<已隐藏>&userId=<已隐藏>&enc<已隐藏>=<已隐藏>&stuenc=<已隐藏>&enc=<已隐藏>&openc=<已隐藏> |

## 完整性检查

- 目标域名请求：264 条；保存正文/DOM/JS：117 份。
- login：14 份（分类仅供定位；0 份时请同时检查 other 和 JSON）。
- courses：70 份（分类仅供定位；0 份时请同时检查 other 和 JSON）。
- homework：1 份（分类仅供定位；0 份时请同时检查 other 和 JSON）。
- exams：9 份（分类仅供定位；0 份时请同时检查 other 和 JSON）。
- 44 份文件因无法安全解析仅保存了占位符：scripts/00003-login.js, scripts/00007-login.js, scripts/00008-login.js, pages/00015-courses.html, scripts/00016-courses.js, scripts/00018-courses.js, scripts/00019-other.js, pages/00021-courses.html, scripts/00025-courses.js, scripts/00026-courses.js, scripts/00027-courses.js, scripts/00035-courses.js, scripts/00036-courses.js, scripts/00042-courses.js, scripts/00043-courses.js, scripts/00044-courses.js, scripts/00045-courses.js, scripts/00046-courses.js, pages/00058-courses.html, scripts/00060-courses.js, scripts/00061-courses.js, scripts/00062-courses.js, scripts/00066-courses.js, scripts/00070-courses.js, pages/00071-courses.html, pages/00072-courses.html, scripts/00075-other.js, scripts/00076-other.js, scripts/00077-other.js, scripts/00079-other.js, scripts/00080-other.js, scripts/00081-other.js, scripts/00085-other.js, scripts/00091-other.js, scripts/00092-other.js, scripts/00100-courses.js, scripts/00101-courses.js, scripts/00104-courses.js, scripts/00110-exams.js, scripts/00111-exams.js, scripts/00112-exams.js, scripts/00113-exams.js, pages/00114-courses.html, pages/00116-courses.html。这些文件不能作为完整协议证据。
- 已发现的外部 JS 引用均有对应响应文件（不保证覆盖运行时动态生成或未执行的分支）。
- 响应 33 的正文读取失败，未输出原始异常。

提交前请按工具 README 运行 grep 命令检查密码、手机号、学号、姓名和未知 Token 残留。
