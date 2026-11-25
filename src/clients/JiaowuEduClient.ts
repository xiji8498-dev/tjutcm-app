import { NotImplementedError } from '@/shared/NotImplementedError';
import type { Course, Credentials, EduSession, Exam, Grade, LevelExam, LoginAnswer, LoginChallenge, Semester } from '@/types/edu';
import type { EduClient } from './EduClient';
import { AuthError, type AuthProtocolStep } from './jiaowu/AuthError';
import { bytesToBase64, encodeSchoolValue, extractEncodingAlphabet } from './jiaowu/encoding';
import { ExpoHttpTransport, replyText, SessionHttp, type HttpTransport } from './jiaowu/http';
import { HOME_PATH, JIAOWU_BASE, parseLoggedInSession, parseLoginPage, schoolUrl } from './jiaowu/protocol';
import { EduDataError } from './jiaowu/EduDataError';

interface Attempt {
  id: string;
  http: SessionHttp;
  alphabet: string;
  action: string;
}

/** 登录协议基类；完整数据查询由 RealEduClient 扩展。 */
export class JiaowuEduClient implements EduClient {
  private attempt?: Attempt;
  private active?: AbortController;
  private sequence = 0;
  private authenticatedHttp?: SessionHttp;
  private readonly readers = new Set<AbortController>();

  /** 数据查询与登录共享同一内存 Cookie；注销使所有在途结果作废。 */
  protected async readAuthenticated<T>(read: (http: SessionHttp, signal: AbortSignal) => Promise<T>, signal?: AbortSignal): Promise<T> {
    if (signal?.aborted) throw new EduDataError('cancelled');
    const http = this.authenticatedHttp;
    if (!http) throw new EduDataError('not-authenticated');
    const controller = new AbortController();
    const cancel = () => controller.abort();
    signal?.addEventListener('abort', cancel, { once: true });
    this.readers.add(controller);
    try {
      const value = await read(http, controller.signal);
      if (controller.signal.aborted || this.authenticatedHttp !== http) throw new EduDataError('cancelled');
      return value;
    } catch (error) {
      if (controller.signal.aborted || this.authenticatedHttp !== http) throw new EduDataError('cancelled');
      if (error instanceof EduDataError && error.code === 'expired') await this.logout();
      throw error instanceof AuthError || error instanceof EduDataError ? error : new EduDataError('schema');
    } finally { this.readers.delete(controller); signal?.removeEventListener('abort', cancel); }
  }

  constructor(private readonly transport: HttpTransport = new ExpoHttpTransport()) {}

  /** 敏感会话只通过钥匙串持久化，不放入页面状态或磁盘缓存。 */
  exportSessionCookies(): string | null { return this.authenticatedHttp?.exportCookies() ?? null; }

  restoreSessionCookies(raw: string | null): void {
    if (!raw) return;
    const http = new SessionHttp(this.transport);
    http.restoreCookies(raw);
    if (http.hasSession()) this.authenticatedHttp = http;
  }

  async prepareLogin(): Promise<LoginChallenge> {
    await this.logout();
    const controller = new AbortController();
    this.active = controller;
    const id = String(++this.sequence);
    const http = new SessionHttp(this.transport);
    let step: AuthProtocolStep = 'page';
    try {
      const initial = await http.get(JIAOWU_BASE, controller.signal);
      if (!/text\/html/i.test(initial.contentType)) throw new AuthError('protocol');
      const page = parseLoginPage(replyText(initial));
      step = 'script';
      const script = await http.get(page.script, controller.signal);
      const alphabet = extractEncodingAlphabet(replyText(script));
      step = 'image';
      const imageUrl = schoolUrl(page.captcha);
      imageUrl.searchParams.set('t', `${Date.now()}-${id}`);
      const image = await http.get(imageUrl.href, controller.signal);
      const mime = image.contentType.split(';')[0].trim().toLowerCase();
      if (!['image/jpeg', 'image/png', 'image/gif'].includes(mime) || !image.bytes.length) throw new AuthError('protocol');
      step = 'session';
      if (!http.hasSession()) throw new AuthError('protocol');
      if (this.active !== controller || controller.signal.aborted) throw new AuthError('cancelled');
      this.attempt = { id, http, alphabet, action: page.action };
      return { id, imageDataUri: `data:${mime};base64,${bytesToBase64(image.bytes)}` };
    } catch (error) {
      http.clear();
      if (error instanceof AuthError && error.code === 'protocol' && !error.step) throw new AuthError('protocol', step);
      throw error instanceof AuthError ? error : new AuthError('protocol', step);
    } finally {
      if (this.active === controller) this.active = undefined;
    }
  }

  async login(credentials: Credentials, answer?: LoginAnswer): Promise<EduSession> {
    if (this.active) throw new AuthError('busy');
    const attempt = this.attempt;
    if (!attempt || !answer || answer.challengeId !== attempt.id) throw new AuthError('challenge');
    const account = credentials.account.trim();
    if (!account || !credentials.password || !answer.captcha.trim() || answer.captcha.trim().length > 6) throw new AuthError('credentials');
    const controller = new AbortController();
    this.active = controller;
    // 每份验证码只提交一次，不在失败时自动重试账号密码。
    this.attempt = undefined;
    try {
      const body = new URLSearchParams({
        encoded: `${encodeSchoolValue(account, attempt.alphabet)}%%%${encodeSchoolValue(credentials.password, attempt.alphabet)}`,
        RANDOMCODE: answer.captcha.trim(),
      }).toString();
      const reply = await attempt.http.once(attempt.action, controller.signal, body);
      if (![302, 303].includes(reply.status) || !reply.location) {
        const html = replyText(reply);
        throw new AuthError(/验证码[^<]{0,30}(错误|不正确|失效)/.test(html) ? 'captcha' : 'credentials');
      }
      const destination = schoolUrl(reply.location, attempt.action);
      if (destination.pathname !== HOME_PATH) throw new AuthError('protocol');
      const home = await attempt.http.get(destination.href, controller.signal);
      if (schoolUrl(home.url).pathname !== HOME_PATH || !/text\/html/i.test(home.contentType)) throw new AuthError('credentials');
      const session = parseLoggedInSession(replyText(home), account);
      if (this.active !== controller || controller.signal.aborted) throw new AuthError('cancelled');
      this.authenticatedHttp = attempt.http;
      return { ...session };
    } catch (error) {
      attempt.http.clear();
      throw error instanceof AuthError ? error : new AuthError('protocol');
    } finally {
      if (this.active === controller) this.active = undefined;
    }
  }

  async logout(): Promise<void> {
    for (const reader of this.readers) reader.abort();
    this.readers.clear();
    this.active?.abort();
    this.active = undefined;
    this.attempt?.http.clear();
    this.attempt = undefined;
    this.authenticatedHttp?.clear();
    this.authenticatedHttp = undefined;
  }

  async getSemesters(): Promise<Semester[]> {
    throw new NotImplementedError('学期读取');
  }

  async getTimetable(_semesterId: string): Promise<Course[]> {
    throw new NotImplementedError('课表读取');
  }

  async getExams(_semesterId: string): Promise<Exam[]> {
    throw new NotImplementedError('考试读取');
  }

  async getGrades(_semesterId: string): Promise<Grade[]> {
    throw new NotImplementedError('成绩读取');
  }

  async getLevelExams(_signal?: AbortSignal): Promise<LevelExam[]> {
    throw new NotImplementedError('等级考试读取');
  }
}
