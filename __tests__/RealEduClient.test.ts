import { RealEduClient, EDU_PATHS } from '@/clients/RealEduClient';
import type { HttpReply, HttpRequest, HttpTransport } from '@/clients/jiaowu/http';
import { JIAOWU_BASE } from '@/clients/jiaowu/protocol';
import { academicFixture, capture, OTHER_TERM, TERM } from './capture.fixtures';
import { packedEncoder, TEST_ACCOUNT, TEST_PASSWORD, TEST_CAPTCHA } from './jiaowu.fixtures';

function response(request: HttpRequest, body: string, extra: Partial<HttpReply> = {}): HttpReply {
  return { status: 200, url: request.url, contentType: 'text/html;charset=UTF-8', setCookies: [], bytes: new TextEncoder().encode(body), ...extra };
}
function fixture(override?: (request: HttpRequest) => HttpReply | Promise<HttpReply> | undefined) {
  const calls: HttpRequest[] = [];
  const transport: HttpTransport = { async request(request) {
    calls.push(request);
    const custom = override?.(request); if (custom) return custom;
    const path = new URL(request.url).pathname.slice('/jsxsd/'.length);
    if (!path) return response(request, capture('login.html'), { setCookies: ['JSESSIONID=fixture-session; Path=/jsxsd/'] });
    if (path === 'js/conwork.js') return response(request, packedEncoder(), { contentType: 'application/javascript' });
    if (path === 'verifycode.servlet') return response(request, '', { contentType: 'image/jpeg', bytes: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]) });
    if (path === 'xk/LoginToXk') return response(request, '', { status: 302, location: '/jsxsd/framework/xsMain.jsp' });
    if (path === 'framework/xsMain.jsp') return response(request, academicFixture('home'));
    if (path === EDU_PATHS.timetable) {
      const id = new URLSearchParams(request.body).get('xnxq01id');
      return response(request, academicFixture('timetable', id === OTHER_TERM.id ? OTHER_TERM : TERM));
    }
    if (path === EDU_PATHS.examQuery) return response(request, academicFixture('exam-query'));
    if (path === EDU_PATHS.exams) return response(request, capture('exams.html'));
    if (path === EDU_PATHS.gradeQuery) return response(request, academicFixture('grade-query'));
    if (path === EDU_PATHS.grades) return response(request, academicFixture('grades'));
    if (path === EDU_PATHS.levelExams) return response(request, capture('level-exams.html'));
    throw new Error('Unexpected synthetic request');
  } };
  return { client: new RealEduClient(transport), calls };
}
async function signIn(client: RealEduClient) {
  const challenge = await client.prepareLogin();
  return client.login({ account: TEST_ACCOUNT, password: TEST_PASSWORD }, { challengeId: challenge.id, captcha: TEST_CAPTCHA });
}
it('从录制表单复现验证码登录，再使用同一 Cookie 查询四类 HTML 数据（含等级考试）', async () => {
  const { client, calls } = fixture();
  await expect(signIn(client)).resolves.toMatchObject({ accountId: TEST_ACCOUNT });
  const semesters = await client.getSemesters(); expect(semesters).toEqual([TERM, OTHER_TERM]);
  const courses = await client.getTimetable(TERM.id), exams = await client.getExams(TERM.id), grades = await client.getGrades(TERM.id);
  const levelExams = await client.getLevelExams();
  expect(courses.length).toBeGreaterThan(20); expect(exams).toHaveLength(5); expect(grades).toHaveLength(26);
  expect(levelExams).toHaveLength(3);
  expect(levelExams[0]).toMatchObject({ courseName: '全国大学英语四、六级考试（英语四级）', totalScore: '512' });
  const queryCalls = calls.filter((call) => call.method === 'POST' && !call.url.endsWith('LoginToXk'));
  expect(queryCalls.map((call) => [new URL(call.url).pathname, Object.fromEntries(new URLSearchParams(call.body))])).toEqual([
    ['/jsxsd/xsks/xsksap_list', { xnxqid: TERM.id, xqlb: '', xqlbmc: '' }],
    ['/jsxsd/kscj/cjcx_list', { kksj: TERM.id, kcxz: '', kcmc: '', xsfs: 'fixture-all' }],
  ]);
  expect(calls.some((call) => call.method === 'GET' && new URL(call.url).pathname === '/jsxsd/kscj/djkscj_list')).toBe(true);
  for (const call of calls.slice(1)) expect(call.headers.Cookie).toBe('JSESSIONID=fixture-session');
  expect(queryCalls[0].headers.Referer).toBe(`${JIAOWU_BASE}${EDU_PATHS.examQuery}`);
  expect(queryCalls[1].headers.Referer).toBe(`${JIAOWU_BASE}${EDU_PATHS.gradeQuery}`);
  expect(calls.filter((call) => call.url.endsWith('LoginToXk'))).toHaveLength(1);
  expect(queryCalls.every((call) => !call.body?.includes(TEST_PASSWORD) && !call.body?.includes('<已隐藏>'))).toBe(true);
});
it('切换课表学期使用实时表单 POST，返回学期必须匹配', async () => {
  const { client, calls } = fixture(); await signIn(client); await client.getSemesters();
  const values = await client.getTimetable(OTHER_TERM.id);
  expect(values.every((value) => value.semesterId === OTHER_TERM.id)).toBe(true);
  expect(Object.fromEntries(new URLSearchParams(calls.at(-1)!.body))).toEqual({ cj0701id: '', demo: '', xnxq01id: OTHER_TERM.id, zc: '' });
});
it('学校忽略切换学期时停止，不把当前课表贴成另一个学期', async () => {
  const { client } = fixture((request) => request.method === 'POST' && request.url.endsWith(EDU_PATHS.timetable)
    ? response(request, academicFixture('timetable')) : undefined);
  await signIn(client); await client.getSemesters();
  await expect(client.getTimetable(OTHER_TERM.id)).rejects.toMatchObject({ code: 'semester' });
});
it('页面只选中某一周时，必须重新查询全部周次', async () => {
  const { client, calls } = fixture((request) => request.method === 'GET' && request.url.endsWith(EDU_PATHS.timetable)
    ? response(request, academicFixture('timetable').replace('value="1"', 'value="1" selected')) : undefined);
  await signIn(client); await client.getSemesters();
  expect(await client.getTimetable(TERM.id)).toHaveLength(33);
  expect(calls.at(-1)?.method).toBe('POST');
  expect(new URLSearchParams(calls.at(-1)?.body).get('zc')).toBe('');
});
it('没有登录不发查询请求；未知学期不发送猜测的学期值', async () => {
  const { client, calls } = fixture();
  await expect(client.getSemesters()).rejects.toMatchObject({ code: 'not-authenticated' });
  await expect(client.getLevelExams()).rejects.toMatchObject({ code: 'not-authenticated' });
  expect(calls).toHaveLength(0);
  await signIn(client); await client.getSemesters(); const count = calls.length;
  await expect(client.getGrades('unknown')).rejects.toMatchObject({ code: 'semester' }); expect(calls).toHaveLength(count);
});
it.each(['redirect', 'html'])('登录失效 %s 会清除会话，不自动重试密码', async (mode) => {
  const { client, calls } = fixture((request) => request.url.endsWith(EDU_PATHS.examQuery)
    ? response(request, mode === 'html' ? capture('login.html') : '', mode === 'redirect' ? { status: 302, location: JIAOWU_BASE } : {}) : undefined);
  await signIn(client); await client.getSemesters();
  await expect(client.getExams(TERM.id)).rejects.toMatchObject({ code: 'expired' });
  await expect(client.getSemesters()).rejects.toMatchObject({ code: 'not-authenticated' });
  expect(calls.filter((call) => call.method === 'POST' && call.url.endsWith('LoginToXk'))).toHaveLength(1);
});
it('数据损坏不会回退 Mock，也不会暴露原始响应秘密', async () => {
  const { client } = fixture((request) => request.url.endsWith(EDU_PATHS.grades) ? response(request, '<p>raw-secret Cookie=do-not-display</p>') : undefined);
  await signIn(client); await client.getSemesters();
  await expect(client.getGrades(TERM.id)).rejects.toMatchObject({ code: 'schema', message: expect.stringContaining('D03') });
});
it('注销取消在途数据请求，晚到结果不返回到另一个账号', async () => {
  let done!: (reply: HttpReply) => void;
  const { client, calls } = fixture((request) => request.url.endsWith(EDU_PATHS.exams)
    ? new Promise((resolve) => { done = resolve; }) : undefined);
  await signIn(client); await client.getSemesters();
  const pending = client.getExams(TERM.id);
  // 等待客户端走过查询表单 GET，进入受控 POST。
  for (let i = 0; !done && i < 20; i++) await Promise.resolve();
  expect(done).toBeDefined(); const last = calls.at(-1)!;
  await client.logout(); done(response(last, capture('exams.html')));
  await expect(pending).rejects.toMatchObject({ code: 'cancelled' }); expect(last.signal.aborted).toBe(true);
});

it('页面的取消信号会传到请求，并且不会清除仍有效的登录', async () => {
  let done!: (reply: HttpReply) => void;
  const { client, calls } = fixture((request) => request.url.endsWith(EDU_PATHS.exams)
    ? new Promise((resolve) => { done = resolve; }) : undefined);
  await signIn(client); await client.getSemesters();
  const controller = new AbortController();
  const pending = client.getExams(TERM.id, controller.signal);
  for (let i = 0; !done && i < 20; i++) await Promise.resolve();
  const last = calls.at(-1)!; controller.abort();
  expect(last.signal.aborted).toBe(true);
  done(response(last, capture('exams.html')));
  await expect(pending).rejects.toMatchObject({ code: 'cancelled' });
  await expect(client.getSemesters()).resolves.toHaveLength(2);
});

it('从钥匙串会话恢复后复用原解析读取，退出销毁 Cookie，过期 Cookie 不构成网络会话', async () => {
  const first = fixture(); await signIn(first.client);
  const cookies = first.client.exportSessionCookies(); expect(cookies).toBeTruthy();
  const second = fixture(); second.client.restoreSessionCookies(cookies);
  expect(await second.client.getSemesters()).toEqual([TERM, OTHER_TERM]);
  expect(await second.client.getGrades(TERM.id)).toHaveLength(26);
  expect(await second.client.getLevelExams()).toHaveLength(3);
  expect(second.calls.every((call) => !call.url.endsWith('LoginToXk'))).toBe(true);
  expect(second.calls[0].headers.Cookie).toBe('JSESSIONID=fixture-session');
  await second.client.logout(); expect(second.client.exportSessionCookies()).toBeNull();
  second.client.restoreSessionCookies(JSON.stringify([{ name: 'JSESSIONID', value: 'expired-synthetic', path: '/jsxsd/', secure: false, expires: 1 }]));
  await expect(second.client.getSemesters()).rejects.toMatchObject({ code: 'not-authenticated' });
});
