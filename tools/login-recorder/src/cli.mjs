import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { fileURLToPath } from 'node:url';
import { LoginCapture } from './capture.mjs';
import { Redactor } from './redact.mjs';

// 避免继承调试环境后由 Playwright 输出含网络值的协议日志。
delete process.env.DEBUG;
delete process.env.PWDEBUG;
delete process.env.NODE_DEBUG;
const { chromium } = await import('playwright');

const outputRoot = fileURLToPath(new URL('../../../docs/codex/login_capture/', import.meta.url));
const terminal = createInterface({ input: stdin, output: stdout });
let browser;
let stopped = false;

async function askIdentity(prompt) {
  const value = (await terminal.question(prompt)).trim();
  if (value.length < 2 || value.length > 80 || /[<>\r\n]/.test(value)) throw new Error('invalid identity');
  return value;
}

async function main() {
  if (!stdin.isTTY) throw new Error('interactive terminal required');
  console.log('请在校园网或学校 VPN 已连接时运行。这里只输入脱敏用的学号、姓名，不要输入密码。');
  const studentId = await askIdentity('请输入学号（只在内存中用于脱敏）：');
  const name = await askIdentity('请输入姓名（只在内存中用于脱敏）：');
  const capture = new LoginCapture(new Redactor({ studentId, name }));
  browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ acceptDownloads: false, serviceWorkers: 'block', viewport: null });
  await capture.attach(context);
  const page = await context.newPage();
  console.log('浏览器打开后，请手动登录，再依次打开并等待课表、考试、成绩页面加载完成。');
  console.log('不要关闭浏览器。操作完成后，切回此终端按回车结束录制；Ctrl+C 取消且不导出。');
  try {
    await page.goto('http://jiaowu.tjutcm.edu.cn/jsxsd/', { waitUntil: 'domcontentloaded', timeout: 45000 });
  } catch {
    console.log('入口暂未加载完成。请在浏览器检查校园网/VPN并重试，工具仍在记录；不会打印原始错误。');
  }
  await terminal.question('完成全部页面操作后，请按回车：');
  if (stopped) return;
  await capture.stop();
  await context.close();
  const directory = await capture.export(outputRoot);
  console.log(`已保存脱敏结果：${directory}`);
  console.log('请先检查 SUMMARY.md、requests.json、pages/、scripts/，再按 README 的步骤检查和提交。');
}

terminal.on('SIGINT', () => {
  stopped = true;
  console.log('\n已取消录制。如果保存已经开始，请丢弃本次不完整的脱敏结果目录。');
  terminal.close();
  void browser?.close();
  process.exitCode = 130;
});

try {
  await main();
} catch {
  if (!stopped) {
    console.error('录制未完成。请检查输入、校园网及 Chromium 是否已安装（npx playwright install chromium），然后重新运行。原始异常未输出。');
    process.exitCode = 1;
  }
} finally {
  terminal.close();
  await browser?.close().catch(() => {});
}
