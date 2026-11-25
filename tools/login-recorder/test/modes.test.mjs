import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { load } from 'cheerio';
import { parse } from 'acorn';
import { LoginCapture, classifyArtifact } from '../src/capture.mjs';
import { RECORDING_MODES, resolveMode } from '../src/modes.mjs';
import { Redactor, HIDDEN, STUDENT, NAME, PHONE, isSchoolUrl, isChaoxingUrl, isAllowedDomainUrl, isMobilePhone } from '../src/redact.mjs';

const JIAOWU_BASE = 'http://jiaowu.tjutcm.edu.cn/jsxsd/';
const LIBRARY_BASE = 'http://yuyue.tjutcm.edu.cn/';
const CHAOXING_BASE = 'https://passport2.chaoxing.com/';

test('三种录制模式解析、分类与学习通全子域匹配准确', () => {
  assert.equal(RECORDING_MODES.length, 3);
  assert.equal(resolveMode('1').outputSubdir, 'jiaowu_extra');
  assert.equal(resolveMode('a').id, 'jiaowu_extra');
  assert.equal(resolveMode('2').outputSubdir, 'library');
  assert.equal(resolveMode('b').entryUrl, LIBRARY_BASE);
  assert.equal(resolveMode('3').outputSubdir, 'chaoxing');
  assert.equal(resolveMode('c').entryUrl, CHAOXING_BASE);
  assert.throws(() => resolveMode('9'));

  assert.equal(classifyArtifact(JIAOWU_BASE, '<title>等级考试成绩</title>', 'jiaowu_extra'), 'level-exams');
  assert.equal(classifyArtifact(JIAOWU_BASE, '<title>作息节次时间表</title>', 'jiaowu_extra'), 'period-times');
  assert.equal(classifyArtifact(LIBRARY_BASE, '<title>选座与座位列表</title>', 'library'), 'seats');
  assert.equal(classifyArtifact(LIBRARY_BASE, '<title>我的预约</title>', 'library'), 'reservations');
  assert.equal(classifyArtifact(CHAOXING_BASE, '<title>课程列表</title>', 'chaoxing'), 'courses');
  assert.equal(classifyArtifact(CHAOXING_BASE, '<title>作业列表</title>', 'chaoxing'), 'homework');
  assert.equal(classifyArtifact(CHAOXING_BASE, '<title>考试列表</title>', 'chaoxing'), 'exams');

  assert.equal(isSchoolUrl(LIBRARY_BASE), true);
  assert.equal(isChaoxingUrl(CHAOXING_BASE), true);
  assert.equal(isChaoxingUrl(CHAOXING_BASE.replace('passport2.', '')), true);
  assert.equal(isChaoxingUrl(CHAOXING_BASE.replace('passport2', 'mooc1-1')), true);
  assert.equal(isAllowedDomainUrl(CHAOXING_BASE.replace('passport2', 'i'), ['chaoxing.com']), true);
  assert.equal(isChaoxingUrl(CHAOXING_BASE.replace('passport2.', 'fake-')), false);
  assert.equal(isChaoxingUrl(LIBRARY_BASE), false);
  assert.equal(isChaoxingUrl('not-a-url'), false);
});

test('手机号在文本、编码形式、URL、表单、JSON、HTML 和 JS 中均替换为 <手机号>', () => {
  const num1 = String(138 * 1e8 + 1001);
  const num2 = String(139 * 1e8 + 2002);
  const masked = `${num1.slice(0, 3)}****${num1.slice(7)}`;

  assert.equal(isMobilePhone(num1), true);
  assert.equal(isMobilePhone(`+86 ${num1}`), true);
  assert.equal(isMobilePhone(masked), true);
  assert.equal(isMobilePhone('202699990001'), false);

  const r = new Redactor({ studentId: '202699990001', name: '测试同学', phone: num1 });
  for (const v of [
    num1,
    masked,
    encodeURIComponent(num1),
    Buffer.from(num1).toString('base64'),
    num1.split('').map((ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`).join(''),
    num1.split('').map((ch) => `&#${ch.charCodeAt(0)};`).join(''),
  ]) {
    assert.equal(r.text(v), PHONE);
  }

  const auto = new Redactor({ studentId: '202699990001', name: '测试同学' });
  assert.equal(auto.text(`联系：+86 ${num2}，打码 ${masked}`), `联系：${PHONE}，打码 ${PHONE}`);
  const loginQueryUrl = new URL(`?uname=${num2}&fid=12`, CHAOXING_BASE).href;
  assert.equal(auto.url(loginQueryUrl), `${CHAOXING_BASE}?uname=${PHONE}&fid=${HIDDEN}`);
  assert.deepEqual(auto.learnRequestBody(`uname=${num2}&flag=1`, 'application/x-www-form-urlencoded'), ['uname', 'flag']);
  assert.equal(auto.text(Buffer.from(num2).toString('base64')), PHONE);

  const scrubbedJson = JSON.parse(auto.json(JSON.stringify({
    phone: num1,
    mobileNum: Number(num2),
    uname: num1,
    createdAt: 1764067200000,
  })));
  assert.equal(scrubbedJson.phone, PHONE);
  assert.equal(scrubbedJson.mobileNum, PHONE);
  assert.equal(scrubbedJson.uname, PHONE);
  assert.equal(scrubbedJson.createdAt, 1764067200000);

  const scrubbedHtml = auto.html(`<input name="uname" value="${num1}"><span>手机：${num1}</span>`, CHAOXING_BASE);
  assert.equal(scrubbedHtml.includes(num1), false);
  assert.equal(load(scrubbedHtml)('input[name=uname]').attr('value'), PHONE);
  assert.ok(scrubbedHtml.includes('手机：&lt;手机号&gt;') || scrubbedHtml.includes(`手机：${PHONE}`));

  const scrubbedJs = auto.javascript(`[function(){ return 1; }][0](); const tel='${num1}'; function encRule(x) { return x; }`);
  assert.equal(scrubbedJs.includes(num1), false);
  assert.ok(scrubbedJs.includes(JSON.stringify(PHONE)));
  assert.ok(scrubbedJs.includes('function encRule(x)'));
  assert.doesNotThrow(() => parse(scrubbedJs, { ecmaVersion: 'latest' }));
});

test('预约记录中的座位号与阅览室名称完整保留，身份和秘密正常脱敏', () => {
  const num1 = String(138 * 1e8 + 1001);
  const redactor = new Redactor({ studentId: '202699990001', name: '测试同学', phone: num1 });
  const fields = redactor.learnRequestBody(JSON.stringify({
    seatNo: 'A-208',
    seatName: '三层东阅览室-056号座',
    roomName: '图书馆三层东区阅览室',
    csrf: 'LibrarySentinelVal',
  }), 'application/json');
  assert.deepEqual(fields, ['seatNo', 'seatName', 'roomName', 'csrf']);

  const scrubbed = JSON.parse(redactor.json(JSON.stringify({
    xh: '202699990001',
    xm: '测试同学',
    mobile: num1,
    csrf: 'LibrarySentinelVal',
    records: [{ id: 101, roomName: '图书馆三层东区阅览室', seatNo: 'A-208', seatName: '三层东阅览室-056号座', status: '已取消' }],
  })));
  assert.equal(scrubbed.xh, STUDENT);
  assert.equal(scrubbed.xm, NAME);
  assert.equal(scrubbed.mobile, PHONE);
  assert.equal(scrubbed.csrf, HIDDEN);
  assert.deepEqual(scrubbed.records, [
    { id: 101, roomName: '图书馆三层东区阅览室', seatNo: 'A-208', seatName: '三层东阅览室-056号座', status: '已取消' },
  ]);

  const html = redactor.html(`<html><body><input name="seatNo" value="A-208"><p>测试同学 ${num1} 座位号：A-208</p></body></html>`, LIBRARY_BASE);
  assert.equal(html.includes('测试同学'), false);
  assert.equal(html.includes(num1), false);
  assert.ok(html.includes('A-208'));
  assert.equal(load(html)('input[name=seatNo]').attr('value'), 'A-208');
});

test('三种模式分别输出到 jiaowu_extra、library、chaoxing 并生成 SUMMARY.md，学习通登录页引用的 JS 完整保存', async () => {
  const num1 = String(138 * 1e8 + 1001);
  const scratchBase = fileURLToPath(new URL('tmp-runs/', import.meta.url));
  await mkdir(scratchBase, { recursive: true });
  const root = await mkdtemp(path.join(scratchBase, 'run-'));
  try {
    const idObj = { studentId: '202699990001', name: '测试同学', phone: num1 };
    const jiaowu = new LoginCapture(new Redactor(idObj), { mode: resolveMode('jiaowu_extra') });
    jiaowu.retain({ url: new URL('djkscj', JIAOWU_BASE).href, kind: 'html', source: 'response', contentType: 'text/html', encoding: 'utf-8', text: '<title>等级考试成绩</title><p>202699990001 CET-4 560</p>' });
    await jiaowu.export(path.join(root, 'jiaowu_extra'), { direct: true });

    for (const seat of ['A-101', 'B-206']) {
      const library = new LoginCapture(new Redactor(idObj), { mode: resolveMode('library') });
      library.retain({ url: new URL('myreserve', LIBRARY_BASE).href, kind: 'json', source: 'response', contentType: 'application/json', encoding: 'utf-8', text: JSON.stringify({ mobile: num1, seatNo: seat }) });
      await library.export(path.join(root, 'library'), { direct: true });
    }

    const chaoxing = new LoginCapture(new Redactor(idObj), { mode: resolveMode('chaoxing') });
    const loginScriptUrl = new URL('fanya-login.js', CHAOXING_BASE).href;
    chaoxing.retain({ url: CHAOXING_BASE, kind: 'html', source: 'response', contentType: 'text/html', encoding: 'utf-8', text: '<title>用户登录</title><script src="fanya-login.js"></script>' });
    chaoxing.capturedScriptUrls.add(loginScriptUrl);
    chaoxing.retain({ url: loginScriptUrl, kind: 'javascript', source: 'response', contentType: 'application/javascript', encoding: 'utf-8', text: 'function encryptByRule(raw) { return "enc_" + raw.length; }' });
    chaoxing.retain({ url: new URL('courses', CHAOXING_BASE.replace('passport2', 'mooc2-ans')).href, kind: 'html', source: 'response', contentType: 'text/html', encoding: 'utf-8', text: `<title>课程列表</title><p>测试同学 ${num1} 中药学</p>` });
    chaoxing.retain({ url: new URL('work', CHAOXING_BASE.replace('passport2', 'mooc1')).href, kind: 'json', source: 'response', contentType: 'application/json', encoding: 'utf-8', text: JSON.stringify({ works: [{ title: '第一次作业', status: '未交' }] }) });
    chaoxing.retain({ url: new URL('exam', CHAOXING_BASE.replace('passport2', 'mooc1')).href, kind: 'html', source: 'response', contentType: 'text/html', encoding: 'utf-8', text: '<title>考试列表</title><p>期中测试</p>' });
    await chaoxing.export(path.join(root, 'chaoxing'), { direct: true });

    for (const subdir of ['jiaowu_extra', 'library', 'chaoxing']) {
      const summaryText = await readFile(path.join(root, subdir, 'SUMMARY.md'), 'utf8');
      assert.ok(summaryText.includes('# 录制摘要：'), subdir);
    }

    const allIn = async (dir) => {
      const out = [];
      for (const entry of await readdir(dir, { withFileTypes: true })) {
        const p = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(await allIn(p));
        else out.push(await readFile(p, 'utf8'));
      }
      return out.join('\n');
    };

    const libContent = await allIn(path.join(root, 'library'));
    assert.ok(libContent.includes('B-206'));
    assert.equal(libContent.includes('A-101'), false);
    assert.equal(libContent.includes(num1), false);

    const cxSummary = await readFile(path.join(root, 'chaoxing', 'SUMMARY.md'), 'utf8');
    assert.ok(cxSummary.includes('登录页关联 JS 脚本'));
    const cxContent = await allIn(path.join(root, 'chaoxing'));
    assert.ok(cxContent.includes('function encryptByRule(raw)'));
    assert.equal(cxContent.includes(num1), false);
  } finally {
    await rm(scratchBase, { recursive: true, force: true });
  }
});
