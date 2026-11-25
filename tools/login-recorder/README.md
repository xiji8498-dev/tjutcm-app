# 登录与接口录制工具（阶段 5.3 扩展版）

这是一个独立的 Node.js + Playwright 录制工具，用来把你手动操作网页时的页面结构和接口格式脱敏保存下来，不修改 App 依赖，也不会自动替你登录。

工具会把密码、验证码、Cookie、Token 替换成 `<已隐藏>`，把学号、姓名、手机号分别替换成 `<学号>`、`<姓名>`、`<手机号>`，同时保留图书馆预约记录里的座位号以及学习通登录页引用的加密 JS 文件。

## 网络环境要求（先看这里）

- **必须连接学校校园网（或学校 VPN）才能做的模式**：
  - **模式 1：教务补充**（在学校连校园网，或连学校 VPN 后运行）
  - **模式 2：图书馆预约**（在学校连校园网，或连学校 VPN 后运行）
- **不需要校园网、在家连普通 Wi-Fi / 热点就能做的模式**：
  - **模式 3：学习通**（公网可直接访问）

你可以分两次在不同网络下运行，三种模式的结果各自保存在独立文件夹里，互不干扰：
- 教务补充：`docs/codex/login_capture/jiaowu_extra/`（含 `SUMMARY.md`）
- 图书馆预约：`docs/codex/login_capture/library/`（含 `SUMMARY.md`）
- 学习通：`docs/codex/login_capture/chaoxing/`（含 `SUMMARY.md`）

## 操作步骤

### 第一步：首次准备（只需运行一次）

打开 Mac 的「终端」，复制运行下面三条命令：

```sh
cd "/Users/zhuoan/Documents/项目——希校园/tools/login-recorder"
npm install
npx playwright install chromium
```

### 第二步：分别运行三种录制模式

每次录制一种模式，都在终端运行：

```sh
cd "/Users/zhuoan/Documents/项目——希校园/tools/login-recorder"
npm start
```

注意：**终端里问的学号、姓名、手机号只保存在内存里用来做脱敏替换，千万不要在终端里输入密码！** 密码和验证码一律等浏览器弹出后在网页里输入。

#### 模式 1：教务补充（必须在校园网或学校 VPN 下运行）

1. 运行 `npm start` 后，输入 `1` 并按回车选择「教务补充」。
2. 按提示输入你的学号、姓名（手机号可直接按回车跳过）。
3. 等弹出的 Chromium 浏览器打开 `http://jiaowu.tjutcm.edu.cn/jsxsd/`，手动输入学号、密码、验证码登录教务系统。
4. 登录成功后，按顺序依次点开以下页面，**每打开一页都等表格/内容完全显示出来再点下一页**：
   - **等级考试成绩页面**（例如“等级考试成绩”“社会考试成绩”或名字类似的四六级/计算机成绩页面）
   - **学期课表页面**
   - **节次时间表 / 作息时间页面**（如果教务里有这个页面或弹窗就点开；确实没有就跳过）
5. 不要自己关掉浏览器窗口！切回「终端」窗口，按一次回车结束录制，看到「已保存“教务补充”脱敏结果」即完成。

#### 模式 2：图书馆预约（必须在校园网或学校 VPN 下运行）

1. 运行 `npm start` 后，输入 `2` 并按回车选择「图书馆预约」。
2. 按提示输入你的学号、姓名（如果在图书馆系统绑定过手机号，建议也输入手机号以便自动替换成 `<手机号>`；没有可直接回车跳过）。
3. 等弹出的浏览器打开 `http://yuyue.tjutcm.edu.cn/`，手动完成登录（如果跳转到学校统一身份认证页，同样正常手动登录）。
4. 登录成功后，依次执行以下操作，每一步都等页面加载完成：
   - 打开 **座位列表 / 选座页面**（点进任意一个阅览室/楼层，让座位列表显示出来）
   - 打开 **我的预约**（或预约记录）页面
   - **如果当时系统允许预约且不会造成违约扣分**：随便选一个空闲座位**预约一次，然后再立刻取消预约**，最后刷新一下「我的预约」页面（预约记录里的座位号会被保留，方便核对字段）
5. 不要自己关掉浏览器窗口！切回「终端」窗口，按一次回车结束录制，看到「已保存“图书馆预约”脱敏结果」即完成。

#### 模式 3：学习通（不需要校园网，在家连普通网络即可运行）

1. 运行 `npm start` 后，输入 `3` 并按回车选择「学习通」。
2. 按提示输入你的学号、姓名和**学习通登录手机号（必填）**。
3. 等弹出的浏览器打开 `https://passport2.chaoxing.com/`，**请务必用「手机号 + 密码」手动登录（不要用二维码扫码登录，否则录不到密码加密流程）**。工具会自动把 `chaoxing.com` 及其所有子域名的请求，以及登录页引用的加密 JS 文件保存下来。
4. 登录成功后，依次点开以下页面，每一页都等列表加载出来：
   - **课程列表**页面
   - 点进任意一门课，打开这门课的 **作业列表** 页面
   - 打开这门课（或任意一门有考试的课）的 **考试列表** 页面
5. 不要自己关掉浏览器窗口！切回「终端」窗口，按一次回车结束录制，看到「已保存“学习通”脱敏结果」即完成。

### 第三步：提交前检查有没有残留密码和手机号（直接复制运行）

三种模式全部录完后，先回到项目根目录：

```sh
cd "/Users/zhuoan/Documents/项目——希校园"
```

确认三个目录和各自的 `SUMMARY.md` 都已生成：

```sh
ls -la docs/codex/login_capture/jiaowu_extra/SUMMARY.md \
       docs/codex/login_capture/library/SUMMARY.md \
       docs/codex/login_capture/chaoxing/SUMMARY.md
```

#### 1. 检查有没有残留密码（教务密码、图书馆密码、学习通密码各测一次）

把下面整段命令直接复制进 Mac 终端运行。输入密码时屏幕不会显示字符，也不会写进终端历史记录；如果密码不一样，请重复运行这段命令把用过的密码都查一遍：

```sh
read -r -s "CAPTURE_PASSWORD?请输入刚才登录用过的密码（屏幕不会显示）："
printf '\n'
if [[ -n "$CAPTURE_PASSWORD" ]]; then
  if printf '%s\n' "$CAPTURE_PASSWORD" | grep -RFl -f - docs/codex/login_capture/jiaowu_extra docs/codex/login_capture/library docs/codex/login_capture/chaoxing; then
    printf '⚠️ 警告：上面列出的文件可能含有明文密码，请先不要提交！\n'
  else
    printf '✅ 未检出该明文密码。\n'
  fi
else
  printf '未输入密码，本次未执行检查。\n'
fi
unset CAPTURE_PASSWORD
```

#### 2. 检查有没有残留手机号（同时检查你的手机号和所有 11 位大陆手机号格式）

把下面整段命令直接复制进终端运行：

```sh
read -r "CAPTURE_PHONE?请输入你的 11 位手机号："
if [[ -n "$CAPTURE_PHONE" ]]; then
  if printf '%s\n' "$CAPTURE_PHONE" | grep -RFl -f - docs/codex/login_capture/jiaowu_extra docs/codex/login_capture/library docs/codex/login_capture/chaoxing; then
    printf '⚠️ 警告：上面列出的文件仍有你的手机号残留，请先不要提交！\n'
  else
    printf '✅ 未检出你的明文手机号。\n'
  fi
fi
unset CAPTURE_PHONE

grep -RnE '(^|[^0-9A-Za-z_])(\+?86[- ]?)?1[3-9][0-9]{9}([^0-9A-Za-z_]|$)' \
  docs/codex/login_capture/jiaowu_extra \
  docs/codex/login_capture/library \
  docs/codex/login_capture/chaoxing \
  && printf '⚠️ 请人工核对上面匹配到的 11 位数字是否为未脱敏手机号（时间戳或课程编号可忽略）。\n' \
  || printf '✅ 未发现任何疑似 11 位手机号格式残留。\n'
```

#### 3. 检查有没有残留学号、姓名和常见 Token

把下面整段命令直接复制进终端运行：

```sh
read -r "CAPTURE_STUDENT?请输入你的学号："
read -r "CAPTURE_NAME?请输入你的姓名："
if [[ -n "$CAPTURE_STUDENT" && -n "$CAPTURE_NAME" ]]; then
  if printf '%s\n%s\n' "$CAPTURE_STUDENT" "$CAPTURE_NAME" | grep -RFl -f - docs/codex/login_capture/jiaowu_extra docs/codex/login_capture/library docs/codex/login_capture/chaoxing; then
    printf '⚠️ 警告：上面列出的文件仍有学号或姓名残留，请处理后再提交！\n'
  else
    printf '✅ 未检出学号和姓名残留。\n'
  fi
fi
unset CAPTURE_STUDENT CAPTURE_NAME

grep -RlnE 'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+|Bearer[[:space:]]+[A-Za-z0-9._~-]+' \
  docs/codex/login_capture/jiaowu_extra \
  docs/codex/login_capture/library \
  docs/codex/login_capture/chaoxing \
  && printf '⚠️ 警告：上面列出的文件发现疑似 JWT/Bearer Token，请检查后再提交！\n' \
  || printf '✅ 未检出常见 JWT/Bearer Token 残留。\n'
```

### 第四步：确认脱敏无误后提交到 Git

当上面的检查全部显示 `✅`（或确认匹配到的纯数字只是课程号/时间戳而非手机号），并浏览过三个目录的 `SUMMARY.md` 后，在项目根目录运行：

```sh
cd "/Users/zhuoan/Documents/项目——希校园"
git add docs/codex/login_capture/jiaowu_extra docs/codex/login_capture/library docs/codex/login_capture/chaoxing
git diff --cached --stat
git commit -m "录制结果：教务补充、图书馆、学习通"
git push -u origin HEAD
```

提交完成后告诉我，我再根据你录到的真实页面和加密脚本继续实现后续阶段。

## 开发与单元测试

在 `tools/login-recorder/` 目录运行：

```sh
cd "/Users/zhuoan/Documents/项目——希校园/tools/login-recorder"
npm test
```

测试基于 Node 内置 `node:test` 和本机回环测试服务（`127.0.0.1` / `localhost`），验证三种模式解析与分目录 `SUMMARY.md` 导出、手机号 `<手机号>` 多编码脱敏、图书馆座位号保留、学习通全子域匹配与登录页加密 JS 保存，不连接真实学校或学习通服务器。
