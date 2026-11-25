# 教务登录录制工具

这是独立的 Node.js + Playwright 工具，不修改 App 的依赖，也不会自动替你登录。需要 Node.js 22 或更新版本；这台 Mac 已安装 Node.js 24。

只在连接学校校园网或学校 VPN 后运行。工具会打开独立的 Chromium 会话，你自己输入密码、验证码并操作页面。学号、姓名和浏览器里发现的密码、验证码、Cookie、Token 等只在内存里用于脱敏；不会导出浏览器会话、HAR、截图或原始请求体。

## macOS 终端操作步骤

### 1. 安装并启动

打开 macOS「终端」，逐行运行下面四条命令。这台 Mac 的项目路径如下；如果以后移动了项目，只需修改第一条命令里的路径。

```sh
cd "/Users/zhuoan/Documents/项目——希校园/tools/login-recorder"
npm install
npx playwright install chromium
npm start
```

首次安装 Chromium 下载较大，请等命令结束后再运行下一条。

### 2. 在浏览器里手动操作

1. 终端先问学号、姓名，请填写真实信息。这两个值只用于替换成 `<学号>`、`<姓名>`，不要在终端输入密码。
2. 工具会打开 Chromium，进入 `http://jiaowu.tjutcm.edu.cn/jsxsd/`。在浏览器里手动登录，密码、验证码都在浏览器里填写。
3. 登录后，依次打开「课表」「考试」「成绩」，每一页都等到内容加载完成。新窗口和 iframe 也会录制。
4. 如果入口没有加载成功，先检查校园网/VPN，在浏览器里刷新后继续。
5. 不要提前关闭浏览器。全部操作完成后，切回终端，按一次回车结束。等待出现「已保存脱敏结果」。

### 3. 检查录制结果

结果保存在项目的 `docs/codex/login_capture/` 下，每次录制使用新的时间目录，不覆盖旧结果：

```text
docs/codex/login_capture/<时间-随机后缀>/
  SUMMARY.md       登录流程摘要、跳转、缺失文件及分类提示
  requests.json    方法、脱敏网址、重定向链、状态、内容类型、字段名、Cookie 名
  artifacts.json   保存文件与原网址的对应关系
  pages/          登录/课表/考试/成绩等页面 HTML、动态 DOM 或接口 JSON
  scripts/        页面引用并实际取得的 JS
```

先用文本编辑器查看最新目录的 `SUMMARY.md`，再核对 `requests.json`、`pages/` 和 `scripts/`。HTML/JS 是分析材料，请用编辑器看源码，不要当网页运行。

确认自己确实打开了三类页面。文件名里的分类只是根据网址、标题推测；如果某类数量是 0，也要检查 `other` 和 JSON 文件。如果摘要提示 JS 缺失、正文过大、读取失败或只保存占位符，请保留提示，不要把它当作完整录制。

### 4. 用 grep 检查密码、学号、姓名和常见 Token

先回到仓库根目录：

```sh
cd "/Users/zhuoan/Documents/项目——希校园"
```

下面的命令适用于 Mac 默认的 zsh。密码会隐藏输入，不会直接写入命令历史；grep 只显示可能残留的文件名，不显示密码内容。请整段复制运行：

```sh
read -r -s "CAPTURE_PASSWORD?请输入刚才登录使用的密码（不会显示）："
printf '\n'
if [[ -n "$CAPTURE_PASSWORD" ]]; then
  printf '%s\n' "$CAPTURE_PASSWORD" | grep -RFl -f - docs/codex/login_capture
  CAPTURE_GREP_STATUS=$?
  if [[ "$CAPTURE_GREP_STATUS" -eq 0 ]]; then
    printf '发现可能残留密码的文件，先不要提交。\n'
  elif [[ "$CAPTURE_GREP_STATUS" -eq 1 ]]; then
    printf '未检出该明文密码；仍需检查编码值、Token 和 Cookie。\n'
  else
    printf '检查未成功，请确认录制结果目录存在。\n'
  fi
else
  printf '没有输入密码，本次未执行检查。\n'
fi
unset CAPTURE_PASSWORD CAPTURE_GREP_STATUS
```

再检查学号和姓名：

```sh
read -r "CAPTURE_STUDENT?请输入学号："
read -r "CAPTURE_NAME?请输入姓名："
if [[ -n "$CAPTURE_STUDENT" && -n "$CAPTURE_NAME" ]]; then
  printf '%s\n' "$CAPTURE_STUDENT" "$CAPTURE_NAME" | grep -RFl -f - docs/codex/login_capture
fi
unset CAPTURE_STUDENT CAPTURE_NAME
```

再检查常见 JWT 和 Bearer Token：

```sh
grep -RlnE 'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+|Bearer[[:space:]]+[A-Za-z0-9._~-]+' docs/codex/login_capture
```

grep 如果显示文件名，先用编辑器检查对应文件，不要提交或发出可能含秘密的原文。学号/姓名/Token 两段检查没有输出，表示没有匹配到这些字面值或格式；不能证明所有未知编码、短 Token 或加密值都已清除。还要人工检查敏感字段附近，确认值是 `<已隐藏>`、`<学号>`、`<姓名>`（HTML 中可能显示为转义后的占位符）。发现残留时，把对应值替换成占位符或删除该份文件，再重新检查。

### 5. 检查后提交

确认没有残留秘密后，在仓库根目录逐行运行：

```sh
git status --short
git add docs/codex/login_capture
git diff --cached --stat
git commit -m "登录录制结果"
git push -u origin HEAD
```

`git diff --cached --stat` 应只包含这次准备提交的录制结果；如果有其他不想提交的文件，先不要运行后两条命令。提交成功后告诉我「录制结果已提交」，我再根据这些材料实现真实登录。

## 保存范围和限制

- 主请求清单仅收录 `tjutcm.edu.cn` 和它的子域名，按主机边界匹配。记录所有 HTTP/HTTPS 请求事件，包括失败请求；没有响应时状态为 null。跨域重定向会在链中保留脱敏地址和状态。
- 所有 URL 查询值都隐藏，学号/姓名可识别时使用对应身份占位符。请求体只提取字段名，Cookie 只保留名称，认证头不保存。
- 保存学校域名返回的 HTML/JSON、已打开页面的动态 DOM，以及页面实际取得的外部 JS；不额外访问未加载的 JS。验证码图片及其他图片正文不保存，相关请求元数据仍保留。
- 使用 Cheerio 解析 HTML，Acorn 解析 JS；保留加密函数结构、表单字段和脚本路径。无法安全解析的 JSON/JS 只保存提示和占位符；长密文/疑似 Token 会被保守隐藏，因此部分算法常量也可能被隐藏。
- 收尾时先从全部材料发现敏感值，再统一脱敏后写文件，避免较晚出现的 Token 留在早期页面。只保存脱敏内容，不设置原始 HAR、trace、持久浏览器配置或日志输出。
- 单份正文上限 8 MiB，总正文上限 96 MiB；超限或失败在摘要中提示。已阻止 Service Worker 和下载，可能与日常浏览器的加载路径略有差异。
- 自动脱敏不能识别所有未知混淆、加密或编码方式，提交前必须按上面的步骤检查。真实校园网流程尚需你实测，本工具测试使用完全模拟的页面和响应。

## 开发验证

在 `tools/login-recorder/` 安装依赖和 Chromium 后，运行 `npm test`。测试使用 Node 内置测试运行器，包含脱敏单元测试和浏览器模拟录制；浏览器测试只连接 127.0.0.1/localhost 的本机测试服务，不请求学校服务。工具依赖只在本目录的 package.json/package-lock.json 中管理。

本次验证：工具 17 项测试通过，App 原有 6 项测试、根目录 TypeScript 检查和 lint 通过；根目录 package.json/package-lock.json 未修改。真实校园网登录留待用户录制，不将模拟成功当作真实登录成功。

Playwright API 参考：[BrowserContext](https://playwright.dev/docs/api/class-browsercontext)、[Request](https://playwright.dev/docs/api/class-request)、[Response](https://playwright.dev/docs/api/class-response)。
