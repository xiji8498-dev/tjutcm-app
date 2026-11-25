import { RealChaoxingClient } from '@/clients/RealChaoxingClient';
import { ChaoxingError } from '@/clients/chaoxing/ChaoxingError';
import { encryptByChaoxingAes } from '@/clients/chaoxing/crypto';
import type {
  ChaoxingHttpRequest,
  ChaoxingHttpResponse,
  ChaoxingHttpTransport,
} from '@/clients/chaoxing/http';
import {
  CAPTURED_COURSE_LIST_HTML,
  CAPTURED_EXAMS_EMPTY_HTML,
  CAPTURED_EXAMS_LIST_HTML,
  CAPTURED_HOMEWORK_EMPTY_HTML,
  CAPTURED_HOMEWORK_LIST_HTML,
  CAPTURED_INTERACTION_HTML,
  CAPTURED_LOGIN_HTML,
  CAPTURED_LOGIN_SCRIPT,
  makeCapturedCourseNavHtml,
} from './fixtures/chaoxing/chaoxingCapture.fixtures';

const SYNTHETIC_CREDS = {
  account: '13800138000',
  password: 'SyntheticPassword!2026',
};

const AUTH_SET_COOKIES = [
  'UID=synthetic_uid; Domain=.chaoxing.com; Path=/; HttpOnly',
  '_uid=synthetic_uid; Domain=.chaoxing.com; Path=/; HttpOnly',
  '_d=1764000000000; Domain=.chaoxing.com; Path=/; HttpOnly',
  'vc3=synthetic_vc3; Domain=.chaoxing.com; Path=/; HttpOnly',
  'uf=synthetic_uf; Domain=.chaoxing.com; Path=/; HttpOnly',
];

function htmlReply(url: string, bodyText: string, setCookies: string[] = []): ChaoxingHttpResponse {
  return {
    url,
    status: 200,
    contentType: 'text/html;charset=UTF-8',
    location: null,
    setCookies,
    bodyText,
  };
}

function redirectReply(url: string, location: string, setCookies: string[] = []): ChaoxingHttpResponse {
  return {
    url,
    status: 302,
    contentType: 'text/html;charset=UTF-8',
    location,
    setCookies,
    bodyText: '',
  };
}

function jsonReply(url: string, payload: unknown, setCookies: string[] = []): ChaoxingHttpResponse {
  return {
    url,
    status: 200,
    contentType: 'application/json;charset=UTF-8',
    location: null,
    setCookies,
    bodyText: JSON.stringify(payload),
  };
}

describe('RealChaoxingClient 网络层（登录失败、会话过期自动重登、部分课程失败、限频只读）', () => {
  it('登录失败时抛出脱敏错误，不泄露手机号与密码', async () => {
    const requests: ChaoxingHttpRequest[] = [];
    const transport: ChaoxingHttpTransport = {
      async request(req) {
        requests.push(req);
        if (req.url === 'https://passport2.chaoxing.com/') {
          return redirectReply(req.url, 'https://passport2.chaoxing.com/login', ['JSESSIONID=s1; Path=/']);
        }
        if (req.url === 'https://passport2.chaoxing.com/login') {
          return htmlReply(req.url, CAPTURED_LOGIN_HTML);
        }
        if (req.url.includes('/js/fanya/login.js')) {
          return htmlReply(req.url, CAPTURED_LOGIN_SCRIPT);
        }
        if (req.url === 'https://passport2.chaoxing.com/fanyalogin') {
          return jsonReply(req.url, { status: false, msg2: '用户名或密码错误' });
        }
        throw new Error(`unexpected url: ${req.url}`);
      },
    };

    const client = new RealChaoxingClient({ transport });
    await expect(client.login(SYNTHETIC_CREDS)).rejects.toMatchObject({
      name: 'ChaoxingError',
      reason: 'credentials',
    });

    const postReq = requests.find((r) => r.url.endsWith('/fanyalogin'))!;
    expect(postReq.body).toBeDefined();
    const params = new URLSearchParams(postReq.body!);
    expect(params.get('uname')).toBe(encryptByChaoxingAes(SYNTHETIC_CREDS.account));
    expect(params.get('password')).toBe(encryptByChaoxingAes(SYNTHETIC_CREDS.password));
    expect(postReq.body).not.toContain(SYNTHETIC_CREDS.account);
    expect(postReq.body).not.toContain(SYNTHETIC_CREDS.password);
  });

  it('会话过期时自动用钥匙串密码重登一次并恢复读取；两门课间隔 >= 1000ms 且并发 <= 2，全程只读', async () => {
    let loggedIn = false;
    let loginPostCount = 0;
    let activeInFlight = 0;
    let peakInFlight = 0;
    const sleepCalls: number[] = [];
    const requestedUrls: string[] = [];
    const updatedCookies: (string | null)[] = [];

    const transport: ChaoxingHttpTransport = {
      async request(req) {
        activeInFlight += 1;
        peakInFlight = Math.max(peakInFlight, activeInFlight);
        requestedUrls.push(`${req.method} ${req.url}`);
        await Promise.resolve();
        try {
          if (req.url === 'https://passport2.chaoxing.com/') {
            return htmlReply('https://passport2.chaoxing.com/login', CAPTURED_LOGIN_HTML);
          }
          if (req.url.includes('/js/fanya/login.js')) {
            return htmlReply(req.url, CAPTURED_LOGIN_SCRIPT);
          }
          if (req.url === 'https://passport2.chaoxing.com/fanyalogin') {
            loginPostCount += 1;
            loggedIn = true;
            return jsonReply(
              req.url,
              { status: true, url: 'http://i.mooc.chaoxing.com' },
              AUTH_SET_COOKIES,
            );
          }
          if (req.url.startsWith('https://i.mooc.chaoxing.com')) {
            return htmlReply(req.url, '<html><body>space</body></html>');
          }
          if (req.url === 'https://mooc1-1.chaoxing.com/visit/interaction') {
            if (!loggedIn) {
              return redirectReply(req.url, 'https://passport2.chaoxing.com/login');
            }
            return htmlReply(req.url, CAPTURED_INTERACTION_HTML, ['route=nodeA; Path=/']);
          }
          if (req.url === 'https://mooc1-1.chaoxing.com/mooc-ans/visit/courselistdata') {
            return htmlReply(req.url, CAPTURED_COURSE_LIST_HTML);
          }
          if (req.url.includes('stucoursemiddle')) {
            const parsed = new URL(req.url);
            const cid = parsed.searchParams.get('courseid')!;
            const clz = parsed.searchParams.get('clazzid')!;
            return redirectReply(
              req.url,
              `https://mooc2-ans.chaoxing.com/mooc2-ans/mycourse/stu?courseid=${cid}&clazzid=${clz}`,
            );
          }
          if (req.url.includes('/mooc2-ans/mycourse/stu')) {
            const parsed = new URL(req.url);
            const cid = parsed.searchParams.get('courseid')!;
            const clz = parsed.searchParams.get('clazzid')!;
            return htmlReply(req.url, makeCapturedCourseNavHtml(cid, clz), ['route=nodeB; Path=/']);
          }
          if (req.url.includes('/mooc2/work/list')) {
            return req.url.includes('courseId=24000101')
              ? htmlReply(req.url, CAPTURED_HOMEWORK_LIST_HTML)
              : htmlReply(req.url, CAPTURED_HOMEWORK_EMPTY_HTML);
          }
          if (req.url.includes('/exam/exam-list')) {
            return req.url.includes('courseid=24000102')
              ? htmlReply(req.url, CAPTURED_EXAMS_LIST_HTML)
              : htmlReply(req.url, CAPTURED_EXAMS_EMPTY_HTML);
          }
          throw new Error(`unexpected url: ${req.url}`);
        } finally {
          activeInFlight -= 1;
        }
      },
    };

    const loadCredentials = jest.fn(async () => SYNTHETIC_CREDS);
    const client = new RealChaoxingClient({
      transport,
      loadCredentials,
      onSessionUpdated: (cookies) => {
        updatedCookies.push(cookies);
      },
      sleep: async (ms) => {
        sleepCalls.push(ms);
      },
    });
    // 预置旧过期 Cookie，触发服务端 302 跳转至登录页 -> 自动重登一次
    client.restoreCookies(
      JSON.stringify([
        { name: 'UID', value: 'stale', domain: 'chaoxing.com', hostOnly: false, path: '/' },
        { name: '_d', value: 'stale', domain: 'chaoxing.com', hostOnly: false, path: '/' },
      ]),
    );

    const snapshot = await client.fetchSnapshot();

    expect(loadCredentials).toHaveBeenCalledTimes(1);
    expect(loginPostCount).toBe(1);
    expect(updatedCookies).toHaveLength(1);
    expect(updatedCookies[0]).toContain('synthetic_uid');

    // 3 门课中第 3 门已结课（课程已结束），仅抓取前 2 门进行中课程，中间恰好间隔 1 次 >= 1000ms
    expect(sleepCalls).toEqual([1000]);
    expect(peakInFlight).toBeLessThanOrEqual(2);

    expect(snapshot.courses).toHaveLength(3);
    expect(snapshot.homework).toHaveLength(3);
    expect(snapshot.exams).toHaveLength(2);
    expect(snapshot.partialCourseErrors).toEqual([]);

    // 确认无任何签到、答题、刷课或统计写请求
    for (const url of requestedUrls) {
      expect(url).not.toMatch(/sign|submit|answer|enternavcancelmark|course-statistic/i);
    }
  });

  it('会话过期后若自动重登仍失败，最多只尝试重登一次并提示用户重新绑定', async () => {
    let loginPostCount = 0;
    const transport: ChaoxingHttpTransport = {
      async request(req) {
        if (req.url === 'https://mooc1-1.chaoxing.com/visit/interaction') {
          return redirectReply(req.url, 'https://passport2.chaoxing.com/login');
        }
        if (req.url === 'https://passport2.chaoxing.com/') {
          return htmlReply('https://passport2.chaoxing.com/login', CAPTURED_LOGIN_HTML);
        }
        if (req.url.includes('/js/fanya/login.js')) {
          return htmlReply(req.url, CAPTURED_LOGIN_SCRIPT);
        }
        if (req.url === 'https://passport2.chaoxing.com/fanyalogin') {
          loginPostCount += 1;
          return jsonReply(req.url, { status: false, msg2: '密码错误' });
        }
        throw new Error(`unexpected url: ${req.url}`);
      },
    };

    const client = new RealChaoxingClient({
      transport,
      loadCredentials: async () => SYNTHETIC_CREDS,
    });

    await expect(client.fetchSnapshot()).rejects.toMatchObject({
      name: 'ChaoxingError',
      reason: 'relogin_failed',
    });
    expect(loginPostCount).toBe(1);
  });

  it('部分课程读取失败时保留其余课程数据并记录失败课程名称', async () => {
    const transport: ChaoxingHttpTransport = {
      async request(req) {
        if (req.url === 'https://mooc1-1.chaoxing.com/visit/interaction') {
          return htmlReply(req.url, CAPTURED_INTERACTION_HTML);
        }
        if (req.url === 'https://mooc1-1.chaoxing.com/mooc-ans/visit/courselistdata') {
          return htmlReply(req.url, CAPTURED_COURSE_LIST_HTML);
        }
        if (req.url.includes('courseid=24000101')) {
          // 第一门课《中药学》正常返回
          if (req.url.includes('stucoursemiddle')) {
            return htmlReply(
              'https://mooc2-ans.chaoxing.com/mooc2-ans/mycourse/stu',
              makeCapturedCourseNavHtml('24000101', '91000101'),
            );
          }
        }
        if (req.url.includes('courseId=24000101') && req.url.includes('/mooc2/work/list')) {
          return htmlReply(req.url, CAPTURED_HOMEWORK_LIST_HTML);
        }
        if (req.url.includes('courseid=24000101') && req.url.includes('/exam/exam-list')) {
          return htmlReply(req.url, CAPTURED_EXAMS_EMPTY_HTML);
        }
        if (req.url.includes('courseid=24000102')) {
          // 第二门课《针灸学》模拟服务端 500 故障
          return {
            url: req.url,
            status: 500,
            contentType: 'text/html',
            location: null,
            setCookies: [],
            bodyText: 'Internal Server Error',
          };
        }
        throw new ChaoxingError('network');
      },
    };

    const client = new RealChaoxingClient({
      transport,
      sleep: async () => {},
    });
    client.restoreCookies(
      JSON.stringify([
        { name: 'UID', value: 'ok', domain: 'chaoxing.com', hostOnly: false, path: '/' },
        { name: '_d', value: 'ok', domain: 'chaoxing.com', hostOnly: false, path: '/' },
      ]),
    );

    const snapshot = await client.fetchSnapshot();
    expect(snapshot.homework).toHaveLength(3);
    expect(snapshot.homework[0].courseName).toBe('中药学');
    expect(snapshot.partialCourseErrors).toEqual(['针灸学']);
  });
});
