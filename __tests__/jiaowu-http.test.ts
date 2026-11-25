import { Platform } from 'react-native';
import { fetch as nativeFetch } from 'expo/fetch';
import { ExpoHttpTransport, HTTP_TIMEOUT_MS, SessionHttp, type HttpRequest, type HttpReply, type HttpTransport } from '@/clients/jiaowu/http';
import { JIAOWU_BASE } from '@/clients/jiaowu/protocol';

jest.mock('expo/fetch', () => ({ fetch: jest.fn() }));
const fetchMock = jest.mocked(nativeFetch);

const request = (signal = new AbortController().signal): HttpRequest => ({ url: JIAOWU_BASE, method: 'GET', headers: { Cookie: 'JSESSIONID=synthetic-cookie' }, signal });

function nativeReply(extra: Record<string, unknown> = {}) {
  return {
    url: JIAOWU_BASE, status: 200, redirected: false,
    headers: { get: (name: string) => name === 'content-type' ? 'text/html' : null, getSetCookie: () => ['JSESSIONID=synthetic-session; Path=/jsxsd/'] },
    arrayBuffer: jest.fn().mockResolvedValue(new Uint8Array([65]).buffer),
    ...extra,
  } as unknown as Awaited<ReturnType<typeof nativeFetch>>;
}

afterEach(() => { jest.useRealTimers(); jest.restoreAllMocks(); fetchMock.mockReset(); });

describe('Expo 原生 HTTP 适配', () => {
  it('显式禁用系统 Cookie 和自动跳转，只传本实例的 Cookie', async () => {
    fetchMock.mockResolvedValueOnce(nativeReply());
    const result = await new ExpoHttpTransport(fetchMock).request(request());
    expect(fetchMock).toHaveBeenCalledWith(JIAOWU_BASE, expect.objectContaining({
      credentials: 'omit', redirect: 'manual', headers: { Cookie: 'JSESSIONID=synthetic-cookie' },
    }));
    expect(result.setCookies).toEqual(['JSESSIONID=synthetic-session; Path=/jsxsd/']);
    expect([...result.bytes]).toEqual([65]);
  });

  it('不接受底层已经自动跟随的跳转', async () => {
    fetchMock.mockResolvedValueOnce(nativeReply({ redirected: true }));
    await expect(new ExpoHttpTransport(fetchMock).request(request())).rejects.toMatchObject({ code: 'protocol' });
  });

  it('响应头过大时不读正文；底层错误不会带出 Cookie 或密码', async () => {
    const tooLarge = nativeReply({ headers: { get: () => String(3 * 1024 * 1024) } });
    fetchMock.mockResolvedValueOnce(tooLarge);
    await expect(new ExpoHttpTransport(fetchMock).request(request())).rejects.toMatchObject({ code: 'protocol' });
    expect(tooLarge.arrayBuffer).not.toHaveBeenCalled();
    fetchMock.mockRejectedValueOnce(new Error('raw-password Cookie=raw-secret'));
    await expect(new ExpoHttpTransport(fetchMock).request(request())).rejects.toMatchObject({ code: 'network', message: '暂时无法连接教务系统，请检查校园网或学校 VPN 后重试。' });
  });

  it('在浏览器拒绝执行依赖原生 Cookie 能力的真实登录', async () => {
    jest.replaceProperty(Platform, 'OS', 'web');
    await expect(new ExpoHttpTransport(fetchMock).request(request())).rejects.toMatchObject({ code: 'unsupported' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('提交前已取消的请求不接触网络', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(new ExpoHttpTransport(fetchMock).request(request(controller.signal))).rejects.toMatchObject({ code: 'cancelled' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each(['fetch', 'body'])('底层 %s 永不返回且忽略 abort，也会在截止时间结束等待', async (stage) => {
    jest.useFakeTimers();
    if (stage === 'fetch') fetchMock.mockImplementationOnce(() => new Promise(() => {}));
    else fetchMock.mockResolvedValueOnce(nativeReply({ arrayBuffer: () => new Promise(() => {}) }));
    const pending = new ExpoHttpTransport(fetchMock).request(request());
    const checked = expect(pending).rejects.toMatchObject({ code: 'network' });
    await jest.advanceTimersByTimeAsync(HTTP_TIMEOUT_MS);
    await checked;
    expect(fetchMock.mock.calls[0][1]?.signal?.aborted).toBe(true);
    expect(jest.getTimerCount()).toBe(0);
  });

  it('取消立即结束等待，不依赖底层 fetch 响应，并清除超时定时器', async () => {
    jest.useFakeTimers();
    fetchMock.mockImplementationOnce(() => new Promise(() => {}));
    const controller = new AbortController();
    const pending = new ExpoHttpTransport(fetchMock).request(request(controller.signal));
    const checked = expect(pending).rejects.toMatchObject({ code: 'cancelled' });
    controller.abort(); await checked;
    expect(jest.getTimerCount()).toBe(0);
  });
});

function memoryTransport(cookies: string[]) {
  const calls: HttpRequest[] = [];
  const transport: HttpTransport = {
    async request(value): Promise<HttpReply> {
      calls.push(value);
      return { status: 200, url: value.url, contentType: 'text/html', setCookies: calls.length === 1 ? cookies : [], bytes: new Uint8Array() };
    },
  };
  return { http: new SessionHttp(transport), calls };
}

describe('本实例 Cookie 会话', () => {
  it('识别折叠的 Set-Cookie，Expires 里的逗号不拆成 Cookie，并遵循 Path', async () => {
    const { http, calls } = memoryTransport(['JSESSIONID=synthetic-session; Path=/jsxsd/; HttpOnly, SERVERID=synthetic-route; Expires=Wed, 25 Nov 2099 10:00:00 GMT; Path=/']);
    const signal = new AbortController().signal;
    await http.get(JIAOWU_BASE, signal);
    await http.get(`${JIAOWU_BASE}verifycode.servlet`, signal);
    expect(calls[1].headers.Cookie).toBe('JSESSIONID=synthetic-session; SERVERID=synthetic-route');
    expect(http.hasSession()).toBe(true);
    http.clear();
    expect(http.hasSession()).toBe(false);
    await http.get(`${JIAOWU_BASE}verifycode.servlet`, signal);
    expect(calls[2].headers.Cookie).toBeUndefined();
  });

  it('错误 Domain、过期、Secure HTTP Cookie 不进入登录会话', async () => {
    for (const cookie of ['JSESSIONID=synthetic; Domain=outside.example; Path=/', 'JSESSIONID=synthetic; Max-Age=0; Path=/', 'JSESSIONID=synthetic; Secure; Path=/']) {
      const { http, calls } = memoryTransport([cookie]);
      const signal = new AbortController().signal;
      await http.get(JIAOWU_BASE, signal);
      await http.get(`${JIAOWU_BASE}verifycode.servlet`, signal);
      expect(http.hasSession()).toBe(false);
      expect(calls[1].headers.Cookie).toBeUndefined();
    }
  });

  it('未允许的域名或应用路径在请求前被拦截', async () => {
    const { http, calls } = memoryTransport([]);
    for (const url of ['http://outside.example/', 'http://jiaowu.tjutcm.edu.cn/Logon.do', 'http://jiaowu.tjutcm.edu.cn.evil.test/jsxsd/']) {
      await expect(http.get(url, new AbortController().signal)).rejects.toMatchObject({ code: 'protocol' });
    }
    expect(calls).toHaveLength(0);
  });
});

it('持久 Cookie 恢复拒绝损坏、未知名称和换行注入，所有错误均不回显原文', () => {
  const { http } = memoryTransport([]);
  for (const value of ['{broken', JSON.stringify([{ name: 'Token', value: 'synthetic', path: '/', secure: false }]),
    JSON.stringify([{ name: 'JSESSIONID', value: 'synthetic\r\nInjected', path: '/', secure: false }])]) {
    expect(() => http.restoreCookies(value)).not.toThrow(); expect(http.hasSession()).toBe(false);
  }
});
