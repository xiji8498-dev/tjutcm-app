import { JiaowuEduClient } from '@/clients/JiaowuEduClient';
import { AuthError } from '@/clients/jiaowu/AuthError';
import { encodeSchoolValue } from '@/clients/jiaowu/encoding';
import { JIAOWU_BASE } from '@/clients/jiaowu/protocol';
import type { HttpReply, HttpRequest, HttpTransport } from '@/clients/jiaowu/http';
import { TEST_ACCOUNT, TEST_PASSWORD, TEST_CAPTCHA, TEST_ALPHABET, loginHtml, homeHtml, packedEncoder } from './jiaowu.fixtures';

function reply(url: string, text: string, extra: Partial<HttpReply> = {}): HttpReply {
  return { url, status: 200, contentType: 'text/html;charset=UTF-8', setCookies: [], bytes: new TextEncoder().encode(text), ...extra };
}

function fixture(overrides: { login?: (request: HttpRequest) => HttpReply | Promise<HttpReply>; entry?: string; script?: string; home?: string; cookies?: string[] } = {}) {
  const requests: HttpRequest[] = [];
  const transport: HttpTransport = {
    async request(request) {
      requests.push(request);
      const url = new URL(request.url);
      if (url.pathname === '/jsxsd/') return reply(request.url, overrides.entry ?? loginHtml, { setCookies: overrides.cookies ?? ['JSESSIONID=synthetic-session; Path=/jsxsd/; HttpOnly', 'SERVERID=synthetic-route; Path=/'] });
      if (url.pathname.endsWith('/conwork.js')) return reply(request.url, overrides.script ?? packedEncoder(), { contentType: 'application/javascript' });
      if (url.pathname.endsWith('/verifycode.servlet')) return reply(request.url, '', { contentType: 'image/jpeg;charset=UTF-8', bytes: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]) });
      if (url.pathname.endsWith('/LoginToXk')) return overrides.login ? overrides.login(request) : reply(request.url, '', { status: 302, location: '/jsxsd/framework/xsMain.jsp' });
      if (url.pathname.endsWith('/xsMain.jsp')) return reply(request.url, overrides.home ?? homeHtml());
      throw new Error('unexpected fixture request');
    },
  };
  return { client: new JiaowuEduClient(transport), requests };
}

const credentials = { account: TEST_ACCOUNT, password: TEST_PASSWORD };

describe('真实教务登录客户端（全部为本地请求替身）', () => {
  it('先获取表单、脚本和验证码，同一会话提交两字段，302 后校验主页账号', async () => {
    const { client, requests } = fixture();
    const challenge = await client.prepareLogin();
    expect(requests[0].url).toBe(JIAOWU_BASE);
    expect(challenge.imageDataUri).toBe('data:image/jpeg;base64,/9j/2Q==');
    const result = await client.login(credentials, { challengeId: challenge.id, captcha: TEST_CAPTCHA });
    expect(result).toEqual({ accountId: TEST_ACCOUNT, displayName: '演示同学' });
    const post = requests.find((request) => request.method === 'POST')!;
    const body = new URLSearchParams(post.body);
    expect([...body.keys()]).toEqual(['encoded', 'RANDOMCODE']);
    expect(body.get('encoded')).toBe(`${encodeSchoolValue(TEST_ACCOUNT, TEST_ALPHABET)}%%%${encodeSchoolValue(TEST_PASSWORD, TEST_ALPHABET)}`);
    expect(body.get('RANDOMCODE')).toBe(TEST_CAPTCHA);
    expect(post.body).not.toContain(TEST_PASSWORD);
    expect(post.body).not.toContain(TEST_ACCOUNT);
    for (const request of requests.slice(1)) expect(request.headers.Cookie).toBe('JSESSIONID=synthetic-session; SERVERID=synthetic-route');
    expect(requests.at(-1)?.method).toBe('GET');
    await expect(client.login(credentials, { challengeId: challenge.id, captcha: TEST_CAPTCHA })).rejects.toMatchObject({ code: 'challenge' });
  });

  it('不自动重试失败密码，验证码每次提交后作废', async () => {
    const { client, requests } = fixture({ login: (request) => reply(request.url, '<input id="userPassword" type="password"><p>验证码错误</p>') });
    const challenge = await client.prepareLogin();
    await expect(client.login(credentials, { challengeId: challenge.id, captcha: 'wrong' })).rejects.toMatchObject({ code: 'captcha' });
    await expect(client.login(credentials, { challengeId: challenge.id, captcha: TEST_CAPTCHA })).rejects.toMatchObject({ code: 'challenge' });
    expect(requests.filter((request) => request.method === 'POST')).toHaveLength(1);
  });

  it('刷新验证码不复用旧 Cookie 或旧挑战', async () => {
    const { client, requests } = fixture();
    const first = await client.prepareLogin();
    const second = await client.prepareLogin();
    expect(first.id).not.toBe(second.id);
    expect(requests.filter((request) => request.url === JIAOWU_BASE).every((request) => !request.headers.Cookie)).toBe(true);
    await expect(client.login(credentials, { challengeId: first.id, captcha: TEST_CAPTCHA })).rejects.toMatchObject({ code: 'challenge' });
    await expect(client.login(credentials, { challengeId: second.id, captcha: TEST_CAPTCHA })).resolves.toMatchObject({ accountId: TEST_ACCOUNT });
  });

  it.each([
    { script: '<已隐藏>', step: 'script' },
    { cookies: [], step: 'session' },
    { entry: loginHtml.replace('/jsxsd/xk/LoginToXk', 'https://outside.example/login'), step: 'page' },
    { entry: loginHtml.replace('/jsxsd/js/conwork.js', '/other-script.js'), step: 'page' },
  ])('证据不完整或缺少会话时标明步骤 $step 并禁止提交凭据', async (overrides) => {
    const { client, requests } = fixture(overrides);
    await expect(client.prepareLogin()).rejects.toMatchObject({ code: 'protocol', step: overrides.step });
    expect(requests.every((request) => request.method === 'GET')).toBe(true);
  });

  it.each(['https://outside.example/home', '/other-app/home', '/jsxsd/unknown-success'])('禁止跟随未知登录跳转：%s', async (location) => {
    const { client, requests } = fixture({ login: (request) => reply(request.url, '', { status: 302, location }) });
    const challenge = await client.prepareLogin();
    await expect(client.login(credentials, { challengeId: challenge.id, captcha: TEST_CAPTCHA })).rejects.toMatchObject({ code: 'protocol' });
    expect(requests.at(-1)?.method).toBe('POST');
  });

  it('HTTP 200、主页标题或另一个账号都不能伪装为本人登录成功', async () => {
    for (const home of ['<title>主页</title>', homeHtml('another-synthetic-account'), loginHtml]) {
      const { client } = fixture({ home });
      const challenge = await client.prepareLogin();
      await expect(client.login(credentials, { challengeId: challenge.id, captcha: TEST_CAPTCHA })).rejects.toBeInstanceOf(AuthError);
    }
  });

  it('底层异常中即使有秘密也只对外返回固定文案', async () => {
    const { client } = fixture({ login: () => { throw new Error(`raw ${TEST_PASSWORD} Cookie=secret`); } });
    const challenge = await client.prepareLogin();
    try { await client.login(credentials, { challengeId: challenge.id, captcha: TEST_CAPTCHA }); throw new Error('expected rejection'); }
    catch (error) {
      expect(error).toBeInstanceOf(AuthError);
      expect(String(error)).not.toContain(TEST_PASSWORD);
      expect(String(error)).not.toContain('Cookie=secret');
    }
  });

  it('清除本机登录可取消进行中的提交，晚到的成功结果不会恢复登录', async () => {
    let resolve!: (reply: HttpReply) => void;
    const { client, requests } = fixture({ login: () => new Promise((done) => { resolve = done; }) });
    const challenge = await client.prepareLogin();
    const pending = client.login(credentials, { challengeId: challenge.id, captcha: TEST_CAPTCHA });
    await client.logout();
    resolve(reply(requests.at(-1)!.url, '', { status: 302, location: '/jsxsd/framework/xsMain.jsp' }));
    await expect(pending).rejects.toMatchObject({ code: 'cancelled' });
    expect(requests.at(-1)?.signal.aborted).toBe(true);
    await expect(client.login(credentials, { challengeId: challenge.id, captcha: TEST_CAPTCHA })).rejects.toMatchObject({ code: 'challenge' });
  });
});
