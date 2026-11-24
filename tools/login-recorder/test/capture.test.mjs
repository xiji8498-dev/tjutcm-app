import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createServer } from 'node:http';
import { chromium } from 'playwright';
import { LoginCapture } from '../src/capture.mjs';
import { Redactor } from '../src/redact.mjs';

const identity = { studentId: '202699990001', name: '测试同学' };

async function allFiles(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await allFiles(file));
    else files.push(file);
  }
  return files;
}

test('最终导出先发现全部秘密，再写早期文件，重复录制不覆盖旧目录', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'recorder-export-test-'));
  try {
    for (let run = 0; run < 2; run++) {
      const capture = new LoginCapture(new Redactor(identity));
      capture.retain({ url: 'http://jiaowu.tjutcm.edu.cn/login', kind: 'html', source: 'response', contentType: 'text/html', encoding: 'utf-8', text: '<title>登录</title><p>DiscoveredLaterSecret123 NestedStaticSecret987</p>' });
      capture.retain({ url: 'http://jiaowu.tjutcm.edu.cn/api', kind: 'json', source: 'response', contentType: 'application/json', encoding: 'utf-8', text: '{"token":"DiscoveredLaterSecret123"}' });
      capture.retain({ url: 'http://jiaowu.tjutcm.edu.cn/config.js', kind: 'javascript', source: 'response', contentType: 'application/javascript', encoding: 'utf-8', text: `const config='{"token":"NestedStaticSecret987"}';` });
      await capture.export(root);
    }
    assert.equal((await readdir(root)).length, 2);
    for (const file of await allFiles(root)) {
      const text = await readFile(file, 'utf8');
      for (const secret of ['DiscoveredLaterSecret123', 'NestedStaticSecret987']) assert.equal(text.includes(secret), false);
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('模拟浏览器录制覆盖登录、跨域 JS、重定向、Cookie、iframe 和三类教务数据，落盘无测试秘密', { timeout: 60000 }, async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'recorder-browser-test-'));
  let capture;
  let browser;
  let port;
  const served = [];
  const server = createServer((request, response) => {
    request.resume();
    served.push({ host: request.headers.host, url: request.url });
    const url = new URL(request.url, `http://${request.headers.host}`);
    const send = (status, contentType, body = '', headers = {}) => {
      response.writeHead(status, { 'content-type': contentType, ...headers });
      response.end(body);
    };
    const html = (body) => send(200, 'text/html; charset=utf-8', body);
    const json = (body, contentType = 'application/json') => send(200, contentType, JSON.stringify(body), { 'access-control-allow-origin': '*' });
    const displayJson = (url) => `<script>fetch('${url}').then(response => response.json()).then(data => { document.body.append(JSON.stringify(data)); window.dataLoaded = true; });</script>`;
    if (url.hostname === 'localhost') return send(200, 'application/javascript', "function encryptPassword(value) { return 'EncryptedPasswordFixture123'; }");
    if (url.hostname !== '127.0.0.1') return send(404, 'text/plain');
    if (url.pathname === '/auth/status') return json({ access_token: 'LateServerToken987' });
    if (url.pathname === '/') return html(`<title>教务登录</title>
      <script src="http://localhost:${port}/login.js"></script><p>LateServerToken987</p>
      <form method="post" action="/login" onsubmit="document.querySelector('#encrypted').value=encryptPassword(document.querySelector('#password').value)">
        <input name="username" id="student"><input type="password" id="password">
        <input id="captcha" name="captcha"><input type="hidden" name="encryptedPassword" id="encrypted">
        <img src="/captcha?code=ImageTicketFixture123"><button type="submit">登录</button>
      </form>`);
    if (url.pathname === '/captcha') return send(200, 'image/png', 'ImagePayloadNotSaved123');
    if (url.pathname === '/login') return send(302, 'text/plain', '', { location: '/bridge?ticket=TicketFixture123', 'set-cookie': 'JSESSIONID=SessionCookieFixture123; Path=/; HttpOnly' });
    if (url.pathname === '/bridge') return send(302, 'text/plain', '', { location: '/dashboard' });
    if (url.pathname === '/dashboard') return html(`<title>首页</title><p>${identity.name}</p>${displayJson('/auth/status')}`);
    if (url.pathname === '/timetable') return html(`<title>课表</title><body>${displayJson('/api/timetable')}</body>`);
    if (url.pathname === '/api/timetable') return json({ xh: identity.studentId, studentName: identity.name, courses: [{ name: '中药学', weekday: 1 }] });
    if (url.pathname === '/exams') return html(`<title>考试</title><iframe src="/exams-frame"></iframe>${displayJson('/api/exams')}`);
    if (url.pathname === '/exams-frame') return html(`<title>考试安排</title><p>${identity.name}</p>${displayJson('/api/exams')}`);
    if (url.pathname === '/api/exams') return json({ exams: [{ courseName: '中药学', location: '演示教室' }], token: 'LateServerToken987' });
    if (url.pathname === '/grades') return html(`<title>成绩</title><body>${displayJson('/api/grades')}</body>`);
    if (url.pathname === '/api/grades') return json({ studentId: Number(identity.studentId), grades: [{ courseName: '中药学', score: 88 }] }, 'application/vnd.school+json');
    return send(404, 'text/plain');
  });
  const secrets = [identity.studentId, identity.name, 'PlainPasswordFixture123', 'EncryptedPasswordFixture123',
    'CaptchaFixture123', 'SessionCookieFixture123', 'TicketFixture123', 'LateServerToken987', 'ImagePayloadNotSaved123'];
  try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    port = server.address().port;
    const origin = `http://127.0.0.1:${port}`;
    capture = new LoginCapture(new Redactor(identity), { testOrigin: origin });
    // 只用回环地址运行完整 HTTP 流程，重定向目标也在同一个本机服务器。
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ serviceWorkers: 'block', acceptDownloads: false });
    await context.route('**/*', (route) => ['127.0.0.1', 'localhost'].includes(new URL(route.request().url()).hostname) ? route.continue() : route.abort());
    context.setDefaultTimeout(10000);
    context.setDefaultNavigationTimeout(10000);
    await capture.attach(context);
    const page = await context.newPage();
    await page.goto(origin);
    assert.equal(await page.title(), '教务登录', JSON.stringify({ served, url: page.url(), body: await page.locator('body').innerText() }));
    await page.locator('#student').fill(identity.studentId);
    await page.locator('#password').fill('PlainPasswordFixture123');
    await page.locator('#captcha').fill('CaptchaFixture123');
    await Promise.all([page.waitForURL('**/dashboard'), page.getByRole('button', { name: '登录' }).click()]);
    await page.waitForFunction(() => window.dataLoaded === true);
    for (const [pagePath, apiPath] of [['timetable', 'timetable'], ['exams', 'exams'], ['grades', 'grades']]) {
      await Promise.all([page.waitForResponse(`${origin}/api/${apiPath}`), page.goto(`${origin}/${pagePath}`)]);
      await page.waitForFunction(() => window.dataLoaded === true);
    }
    await capture.stop();
    await context.close();
    const directory = await capture.export(root);
    const records = JSON.parse(await readFile(path.join(directory, 'requests.json'), 'utf8'));
    const manifest = JSON.parse(await readFile(path.join(directory, 'artifacts.json'), 'utf8'));
    const login = records.find((record) => record.url === `${origin}/login`);
    assert.equal(login.method, 'POST');
    assert.equal(login.status, 302);
    assert.ok(login.formFieldNames.includes('encryptedPassword'));
    assert.deepEqual(login.responseCookieNames, ['JSESSIONID']);
    assert.deepEqual(login.redirectChain.map((item) => item.status), [302, 302, 200]);
    assert.ok(records.some((record) => record.requestCookieNames.includes('JSESSIONID')));
    assert.ok(records.some((record) => record.url.startsWith(`${origin}/auth/`)));
    assert.ok(records.every((record) => !record.url.includes('localhost:')));
    assert.ok(manifest.some((artifact) => artifact.kind === 'javascript' && artifact.url.includes('localhost:')));
    for (const category of ['login', 'timetable', 'exams', 'grades']) assert.ok(manifest.some((artifact) => artifact.category === category), category);
    for (const endpoint of ['timetable', 'exams', 'grades']) assert.ok(manifest.some((artifact) => artifact.url === `${origin}/api/${endpoint}` && artifact.kind === 'json'), `JSON /api/${endpoint}; ${await readFile(path.join(directory, 'SUMMARY.md'), 'utf8')}`);
    assert.ok(manifest.some((artifact) => artifact.url.includes('/exams-frame')));
    assert.ok(manifest.some((artifact) => artifact.kind === 'json' && artifact.contentType.includes('+json')));
    const files = await allFiles(root);
    const contents = await Promise.all(files.map((file) => readFile(file, 'utf8')));
    const output = contents.join('\n');
    for (const secret of secrets) {
      const leaking = files.filter((_, index) => contents[index].includes(secret)).map((file) => path.relative(root, file));
      assert.deepEqual(leaking, [], `${secret}: ${leaking.join(', ')}`);
    }
    assert.ok(output.includes('encryptPassword'));
    assert.ok(output.includes('中药学'));
    assert.ok(output.includes('88'));
    assert.ok(output.includes('<学号>'));
    assert.ok(output.includes('<姓名>') || output.includes('&lt;姓名&gt;'));
    assert.ok(output.includes('<已隐藏>'));
    assert.equal((await readdir(root)).length, 1);
  } finally {
    await browser?.close();
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await rm(root, { recursive: true, force: true });
  }
});
