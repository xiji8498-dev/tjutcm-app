import type { ChaoxingClient } from './ChaoxingClient';
import { ChaoxingError } from './chaoxing/ChaoxingError';
import {
  DEFAULT_CHAOXING_TRANSFER_KEY,
  encryptByChaoxingAes,
  extractTransferKey,
  maskChaoxingPhone,
} from './chaoxing/crypto';
import {
  ChaoxingSessionHttp,
  ExpoChaoxingHttpTransport,
  type ChaoxingHttpTransport,
} from './chaoxing/http';
import {
  parseChaoxingCourseList,
  parseChaoxingCourseNav,
  parseChaoxingExamList,
  parseChaoxingHomeworkList,
  parseChaoxingLoginForm,
  parseChaoxingLoginResult,
  parseCourseListQueryParams,
} from './chaoxing/parser';
import type {
  ChaoxingCourse,
  ChaoxingCourseTasks,
  ChaoxingExam,
  ChaoxingHomework,
  ChaoxingSession,
  ChaoxingSnapshot,
} from '@/types/chaoxing';
import type { Credentials } from '@/types/edu';

const PASSPORT_ORIGIN = 'https://passport2.chaoxing.com';
const SPACE_ORIGIN = 'https://i.mooc.chaoxing.com';
const COURSE_ORIGIN = 'https://mooc1-1.chaoxing.com';

export const MIN_COURSE_INTERVAL_MS = 1_000;

function defaultSleep(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) {
    return Promise.reject(new ChaoxingError('aborted'));
  }
  return new Promise<void>((resolve, reject) => {
    const onAbort = () => {
      clearTimeout(timer);
      reject(new ChaoxingError('aborted'));
    };
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

export interface RealChaoxingClientOptions {
  transport?: ChaoxingHttpTransport;
  /** 会话过期时从系统钥匙串读取已绑定凭据，最多自动重新登录一次。 */
  loadCredentials?: () => Promise<Credentials | null>;
  /** 登录或自动重登成功后持久化最新会话 Cookie。 */
  onSessionUpdated?: (serializedCookies: string | null) => Promise<void> | void;
  /** 两门课请求之间的最小间隔（强制 >= 1000ms）。 */
  courseIntervalMs?: number;
  /** 同时最多发起的请求数（限定为 1 或 2）。 */
  maxConcurrency?: 1 | 2;
  /** 是否同时抓取已结课历史课程；默认仅抓取当前进行中课程以降低无意义请求。 */
  includeEndedCourses?: boolean;
  /** 仅供测试替换节流计时器。 */
  sleep?: (ms: number, signal: AbortSignal) => Promise<void>;
}

interface ReloginState {
  reloginAttempted: boolean;
}

/**
 * 真实学习通只读客户端：
 * 1. 按录制协议执行 AES-128-CBC 登录；
 * 2. 先取课程列表，再逐门课读取作业与考试，两门课之间至少间隔 1 秒，并发不超过 1～2；
 * 3. 会话过期时自动用钥匙串凭据重登一次，仍失败则明确报错提示用户；
 * 4. 严格只读，绝不发起签到、提交、答题、刷课或学习行为统计写操作。
 */
export class RealChaoxingClient implements ChaoxingClient {
  private readonly http: ChaoxingSessionHttp;
  private readonly loadCredentials?: () => Promise<Credentials | null>;
  private readonly onSessionUpdated?: (serializedCookies: string | null) => Promise<void> | void;
  private readonly courseIntervalMs: number;
  private readonly maxConcurrency: 1 | 2;
  private readonly includeEndedCourses: boolean;
  private readonly sleep: (ms: number, signal: AbortSignal) => Promise<void>;

  constructor(options: RealChaoxingClientOptions = {}) {
    this.maxConcurrency = options.maxConcurrency === 1 ? 1 : 2;
    this.http = new ChaoxingSessionHttp(
      options.transport ?? new ExpoChaoxingHttpTransport(),
      this.maxConcurrency,
    );
    this.loadCredentials = options.loadCredentials;
    this.onSessionUpdated = options.onSessionUpdated;
    this.courseIntervalMs = Math.max(
      MIN_COURSE_INTERVAL_MS,
      options.courseIntervalMs ?? MIN_COURSE_INTERVAL_MS,
    );
    this.includeEndedCourses = options.includeEndedCourses ?? false;
    this.sleep = options.sleep ?? defaultSleep;
  }

  exportCookies(): string | null {
    return this.http.cookies.serialize();
  }

  restoreCookies(serialized: string | null): boolean {
    return this.http.cookies.restore(serialized);
  }

  async logout(): Promise<void> {
    this.http.cookies.clear();
  }

  async login(credentials: Credentials, signal?: AbortSignal): Promise<ChaoxingSession> {
    const activeSignal = signal ?? new AbortController().signal;
    const account = credentials.account.trim();
    const password = credentials.password;
    if (!account || !password) {
      throw new ChaoxingError('credentials', '请输入学习通手机号和密码。');
    }

    this.http.cookies.clear();

    const loginEntryUrl = new URL('/', PASSPORT_ORIGIN).toString();
    const loginPage = await this.http.get(loginEntryUrl, activeSignal);
    if (loginPage.status !== 200) {
      throw new ChaoxingError('network');
    }

    const form = parseChaoxingLoginForm(loginPage.bodyText, loginPage.url);
    if (form.needVcode) {
      throw new ChaoxingError('verification_required');
    }

    let transferKey = DEFAULT_CHAOXING_TRANSFER_KEY;
    if (form.loginScriptUrl) {
      try {
        const scriptReply = await this.http.get(form.loginScriptUrl, activeSignal, {
          referer: loginPage.url,
        });
        if (scriptReply.status === 200) {
          transferKey = extractTransferKey(scriptReply.bodyText) ?? DEFAULT_CHAOXING_TRANSFER_KEY;
        }
      } catch (error) {
        if (error instanceof ChaoxingError && error.reason === 'aborted') throw error;
      }
    }

    const shouldEncrypt = form.fields.t === 'true';
    const unameField = shouldEncrypt ? encryptByChaoxingAes(account, transferKey) : account;
    const passwordField = shouldEncrypt ? encryptByChaoxingAes(password, transferKey) : password;

    const submitUrl = new URL('/fanyalogin', PASSPORT_ORIGIN).toString();
    const submitReply = await this.http.postForm(
      submitUrl,
      {
        fid: form.fields.fid,
        uname: unameField,
        password: passwordField,
        refer: form.fields.refer,
        t: form.fields.t,
        forbidotherlogin: form.fields.forbidotherlogin,
        validate: form.fields.validate,
        doubleFactorLogin: form.fields.doubleFactorLogin,
        independentId: form.fields.independentId,
        independentNameId: form.fields.independentNameId,
      },
      activeSignal,
      { referer: loginPage.url, followRedirects: false, xhr: true },
    );

    if (submitReply.status !== 200) {
      throw new ChaoxingError('network');
    }

    const result = parseChaoxingLoginResult(submitReply.bodyText);
    if (!this.http.cookies.hasAuthCookies()) {
      throw new ChaoxingError('schema');
    }

    if (result.redirectUrl) {
      try {
        await this.http.get(result.redirectUrl, activeSignal, { referer: loginPage.url });
      } catch (error) {
        if (error instanceof ChaoxingError && error.reason === 'aborted') throw error;
      }
    }

    await this.onSessionUpdated?.(this.exportCookies());
    return { maskedPhone: maskChaoxingPhone(account) };
  }

  async getCourses(signal?: AbortSignal): Promise<ChaoxingCourse[]> {
    const activeSignal = signal ?? new AbortController().signal;
    const state: ReloginState = { reloginAttempted: false };
    return this.runWithRelogin((sig) => this.readCoursesOnce(sig), state, activeSignal);
  }

  async getCourseTasks(course: ChaoxingCourse, signal?: AbortSignal): Promise<ChaoxingCourseTasks> {
    const activeSignal = signal ?? new AbortController().signal;
    const state: ReloginState = { reloginAttempted: false };
    return this.runWithRelogin((sig) => this.readCourseTasksOnce(course, sig), state, activeSignal);
  }

  async fetchSnapshot(signal?: AbortSignal): Promise<ChaoxingSnapshot> {
    const activeSignal = signal ?? new AbortController().signal;
    const state: ReloginState = { reloginAttempted: false };

    const courses = await this.runWithRelogin(
      (sig) => this.readCoursesOnce(sig),
      state,
      activeSignal,
    );
    const targetCourses = this.includeEndedCourses
      ? courses
      : courses.filter((course) => !course.ended);

    const homework: ChaoxingHomework[] = [];
    const exams: ChaoxingExam[] = [];
    const partialCourseErrors: string[] = [];
    let succeededCourses = 0;
    let firstCourseError: unknown = null;

    for (let index = 0; index < targetCourses.length; index += 1) {
      if (index > 0) {
        await this.sleep(this.courseIntervalMs, activeSignal);
      }

      const course = targetCourses[index];
      try {
        const tasks = await this.runWithRelogin(
          (sig) => this.readCourseTasksOnce(course, sig),
          state,
          activeSignal,
        );
        homework.push(...tasks.homework);
        exams.push(...tasks.exams);
        succeededCourses += 1;
      } catch (error) {
        if (
          error instanceof ChaoxingError &&
          (error.reason === 'aborted' ||
            error.reason === 'expired' ||
            error.reason === 'relogin_failed')
        ) {
          throw error;
        }
        firstCourseError ??= error;
        partialCourseErrors.push(course.name);
      }
    }

    if (targetCourses.length > 0 && succeededCourses === 0 && firstCourseError) {
      throw firstCourseError;
    }

    const sanitizedCourses: ChaoxingCourse[] = courses.map(({ entryUrl: _entryUrl, ...rest }) => ({
      ...rest,
    }));

    return {
      courses: sanitizedCourses,
      homework,
      exams,
      partialCourseErrors,
    };
  }

  private async runWithRelogin<T>(
    operation: (signal: AbortSignal) => Promise<T>,
    state: ReloginState,
    signal: AbortSignal,
  ): Promise<T> {
    try {
      return await operation(signal);
    } catch (error) {
      if (!(error instanceof ChaoxingError) || error.reason !== 'expired') {
        throw error;
      }
      if (state.reloginAttempted) {
        throw new ChaoxingError('relogin_failed');
      }
      state.reloginAttempted = true;

      const savedCredentials = await this.loadCredentials?.();
      if (!savedCredentials?.account || !savedCredentials.password) {
        throw new ChaoxingError('expired');
      }

      try {
        await this.login(savedCredentials, signal);
      } catch (loginError) {
        if (loginError instanceof ChaoxingError && loginError.reason === 'aborted') {
          throw loginError;
        }
        if (loginError instanceof ChaoxingError && loginError.reason === 'credentials') {
          throw new ChaoxingError(
            'relogin_failed',
            '学习通登录状态已过期，且保存的账号或密码已失效，请前往“我的”页重新绑定。',
          );
        }
        throw new ChaoxingError('relogin_failed');
      }

      try {
        return await operation(signal);
      } catch (retryError) {
        if (retryError instanceof ChaoxingError && retryError.reason === 'expired') {
          throw new ChaoxingError('relogin_failed');
        }
        throw retryError;
      }
    }
  }

  private async readCoursesOnce(signal: AbortSignal): Promise<ChaoxingCourse[]> {
    if (!this.http.cookies.hasAuthCookies()) {
      throw new ChaoxingError('expired');
    }

    const interactionUrl = new URL('/visit/interaction', COURSE_ORIGIN).toString();
    const interactionReply = await this.http.get(interactionUrl, signal, {
      referer: `${SPACE_ORIGIN}/`,
    });
    if (interactionReply.status !== 200) {
      throw new ChaoxingError('network');
    }

    const queryParams = parseCourseListQueryParams(interactionReply.bodyText);
    const listUrl = new URL('/mooc-ans/visit/courselistdata', COURSE_ORIGIN).toString();
    const listReply = await this.http.postForm(listUrl, queryParams, signal, {
      referer: interactionReply.url,
      xhr: true,
    });
    if (listReply.status !== 200) {
      throw new ChaoxingError('network');
    }

    return parseChaoxingCourseList(listReply.bodyText, listReply.url);
  }

  private async readCourseTasksOnce(
    course: ChaoxingCourse,
    signal: AbortSignal,
  ): Promise<ChaoxingCourseTasks> {
    if (!this.http.cookies.hasAuthCookies()) {
      throw new ChaoxingError('expired');
    }

    const entryUrl = course.entryUrl ?? this.buildCourseEntryUrl(course);
    const courseHomeReply = await this.http.get(entryUrl, signal, {
      referer: new URL('/visit/interaction', COURSE_ORIGIN).toString(),
    });
    if (courseHomeReply.status !== 200) {
      throw new ChaoxingError('network');
    }

    const nav = parseChaoxingCourseNav(courseHomeReply.bodyText, courseHomeReply.url);

    const fetchHomework = async (): Promise<ChaoxingHomework[]> => {
      if (!nav.homeworkUrl) return [];
      const reply = await this.http.get(nav.homeworkUrl, signal, {
        referer: courseHomeReply.url,
      });
      if (reply.status !== 200) throw new ChaoxingError('network');
      return parseChaoxingHomeworkList(reply.bodyText, course);
    };

    const fetchExams = async (): Promise<ChaoxingExam[]> => {
      if (!nav.examUrl) return [];
      const reply = await this.http.get(nav.examUrl, signal, {
        referer: courseHomeReply.url,
      });
      if (reply.status !== 200) throw new ChaoxingError('network');
      return parseChaoxingExamList(reply.bodyText, course);
    };

    if (this.maxConcurrency === 1) {
      const homework = await fetchHomework();
      const exams = await fetchExams();
      return { homework, exams };
    }

    const [homework, exams] = await Promise.all([fetchHomework(), fetchExams()]);
    return { homework, exams };
  }

  private buildCourseEntryUrl(course: ChaoxingCourse): string {
    const url = new URL('/mooc-ans/visit/stucoursemiddle', COURSE_ORIGIN);
    url.searchParams.set('courseid', course.courseId);
    url.searchParams.set('clazzid', course.clazzId);
    url.searchParams.set('vc', '1');
    url.searchParams.set('cpi', course.cpi || '0');
    url.searchParams.set('ismooc2', '1');
    url.searchParams.set('v', '2');
    return url.toString();
  }
}
