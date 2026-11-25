import path from 'node:path';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { fileURLToPath } from 'node:url';
import { LoginCapture } from './capture.mjs';
import { RECORDING_MODES, resolveMode } from './modes.mjs';
import { Redactor, isMobilePhone } from './redact.mjs';

// 避免继承调试环境后由 Playwright 输出含网络值的协议日志。
delete process.env.DEBUG;
delete process.env.PWDEBUG;
delete process.env.NODE_DEBUG;
const { chromium } = await import('playwright');

const outputRoot = fileURLToPath(new URL('../../../docs/codex/login_capture/', import.meta.url));
const terminal = createInterface({ input: stdin, output: stdout });
let browser;
let stopped = false;

async function askMode() {
  console.log('\n请选择要运行的录制模式：');
  for (const mode of RECORDING_MODES) {
    const netTag = mode.requiresCampusNetwork ? '【必须连接校园网或学校 VPN】' : '【公网可用，家里即可运行】';
    console.log(`  ${mode.choice}. ${mode.title} ${netTag}`);
    console.log(`     入口：${mode.entryUrl} → 保存目录：docs/codex/login_capture/${mode.outputSubdir}/`);
  }
  const choice = await terminal.question('\n请输入模式编号（1 / 2 / 3）：');
  return resolveMode(choice);
}

async function askIdentity(prompt) {
  const value = (await terminal.question(prompt)).trim();
  if (value.length < 2 || value.length > 80 || /[<>\r\n]/.test(value)) throw new Error('invalid identity');
  return value;
}

async function askPhone(required) {
  const prompt = required
    ? '请输入学习通登录手机号（必填，只在内存中用于替换成 <手机号>）：'
    : '请输入手机号（可选，若页面含手机号可一并替换成 <手机号>，直接回车跳过）：';
  const value = (await terminal.question(prompt)).trim();
  if (!value && !required) return '';
  if (!isMobilePhone(value)) throw new Error('invalid phone');
  return value;
}

async function main() {
  if (!stdin.isTTY) throw new Error('interactive terminal required');
  const mode = await askMode();
  console.log('');
  if (mode.requiresCampusNetwork) {
    console.log(`已选择「${mode.title}」：请确认当前 Mac 已连接【学校校园网或学校 VPN】。`);
  } else {
    console.log(`已选择「${mode.title}」：公网可直接访问，无需连接校园网。`);
  }
  console.log('以下身份信息只在内存中用于脱敏替换，切勿在终端输入密码！\n');

  const studentId = await askIdentity('请输入学号（只在内存中用于替换成 <学号>）：');
  const name = await askIdentity('请输入姓名（只在内存中用于替换成 <姓名>）：');
  const phone = await askPhone(mode.requiresPhone);

  const capture = new LoginCapture(new Redactor({ studentId, name, phone }), { mode });
  browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({ acceptDownloads: false, serviceWorkers: 'block', viewport: null });
  await capture.attach(context);
  const page = await context.newPage();

  console.log('\n浏览器即将打开，请按顺序手动完成以下操作：');
  mode.steps.forEach((step, index) => console.log(`  ${index + 1}. ${step}`));
  console.log('  * 请不要手动关闭浏览器窗口；全部页面加载完成后，切回此终端按一次回车即可结束录制（按 Ctrl+C 取消且不保存）。\n');

  try {
    await page.goto(mode.entryUrl, { waitUntil: 'domcontentloaded', timeout: 45000 });
  } catch {
    console.log('入口暂未加载完成。请在浏览器检查网络连接并刷新页面后继续，工具仍在记录；不会打印原始错误。');
  }

  await terminal.question('完成上述全部页面操作后，请回到这里按回车结束录制：');
  if (stopped) return;
  await capture.stop();
  await context.close();
  const targetDir = path.join(outputRoot, mode.outputSubdir);
  const directory = await capture.export(targetDir, { direct: true });
  console.log(`\n已保存「${mode.title}」脱敏结果：${directory}`);
  console.log('请查看目录内的 SUMMARY.md、requests.json、pages/、scripts/，并在提交前务必运行 README 中的 grep 自检命令。');
}

terminal.on('SIGINT', () => {
  stopped = true;
  console.log('\n已取消录制，本次未更新目标脱敏目录。');
  terminal.close();
  void browser?.close();
  process.exitCode = 130;
});

try {
  await main();
} catch {
  if (!stopped) {
    console.error('录制未完成。请检查模式编号、学号/姓名/11位手机号输入格式、网络环境及 Chromium 是否已安装（npx playwright install chromium），然后重新运行。原始异常未输出。');
    process.exitCode = 1;
  }
} finally {
  terminal.close();
  await browser?.close().catch(() => {});
}
