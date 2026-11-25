import { Platform } from 'react-native';
import { AuthError } from './AuthError';
import { schoolUrl } from './protocol';

export interface HttpRequest {
  url: string;
  method: 'GET' | 'POST';
  headers: Record<string, string>;
  body?: string;
  signal: AbortSignal;
}

export interface HttpReply {
  status: number;
  url: string;
  contentType: string;
  location?: string;
  setCookies: string[];
  bytes: Uint8Array;
}

export interface HttpTransport {
  request(request: HttpRequest): Promise<HttpReply>;
}

const MAX_RESPONSE_BYTES = 2 * 1024 * 1024;
export const HTTP_TIMEOUT_MS = 8000;

/** SDK 58 expo/fetch：禁用系统 Cookie 处理，手动控制跳转，原始异常不离开此层。 */
export class ExpoHttpTransport implements HttpTransport {
  constructor(private readonly fetcher?: typeof import('expo/fetch').fetch) {}

  async request(request: HttpRequest): Promise<HttpReply> {
    if (Platform.OS === 'web') throw new AuthError('unsupported');
    if (request.signal.aborted) throw new AuthError('cancelled');
    const controller = new AbortController();
    let rejectStopped!: (error: AuthError) => void;
    const stopped = new Promise<never>((_, reject) => { rejectStopped = reject; });
    const cancel = () => {
      controller.abort();
      rejectStopped(new AuthError(request.signal.aborted ? 'cancelled' : 'network'));
    };
    request.signal.addEventListener('abort', cancel, { once: true });
    const timer = setTimeout(cancel, HTTP_TIMEOUT_MS);
    const checkCancelled = () => { if (controller.signal.aborted) throw new AuthError(request.signal.aborted ? 'cancelled' : 'network'); };
    try {
      const operation = async (): Promise<HttpReply> => {
        const fetch = this.fetcher ?? (await import('expo/fetch')).fetch;
        checkCancelled();
        const response = await fetch(request.url, {
          method: request.method,
          headers: request.headers,
          body: request.body,
          signal: controller.signal,
          credentials: 'omit',
          redirect: 'manual',
        });
        checkCancelled();
        if (response.redirected || new URL(response.url || request.url).href !== new URL(request.url).href) throw new AuthError('protocol', 'redirect');
        if (Number(response.headers.get('content-length') || 0) > MAX_RESPONSE_BYTES) throw new AuthError('protocol');
        const bytes = new Uint8Array(await response.arrayBuffer());
        checkCancelled();
        if (bytes.length > MAX_RESPONSE_BYTES) throw new AuthError('protocol');
        const headers = response.headers as Headers & { getSetCookie?: () => string[] };
        const setCookies = typeof headers.getSetCookie === 'function' ? headers.getSetCookie() : [headers.get('set-cookie') || ''];
        return {
          status: response.status, url: response.url || request.url,
          contentType: headers.get('content-type') || '',
          location: headers.get('location') || undefined,
          setCookies, bytes,
        };
      };
      // DNS、下载正文或底层 fetch 忽略 abort 时，调用方也不会无限等待。
      return await Promise.race([operation(), stopped]);
    } catch (error) {
      if (request.signal.aborted) throw new AuthError('cancelled');
      if (error instanceof AuthError) throw error;
      throw new AuthError('network');
    } finally {
      clearTimeout(timer);
      request.signal.removeEventListener('abort', cancel);
    }
  }
}

interface Cookie {
  name: string;
  value: string;
  path: string;
  secure: boolean;
  expires?: number;
}

/** 仅处理录制中出现的两个 Cookie；序列化结果仅允许交给钥匙串。 */
export class SessionHttp {
  private cookies: Cookie[] = [];

  constructor(private readonly transport: HttpTransport) {}

  clear(): void { this.cookies = []; }

  exportCookies(): string { return JSON.stringify(this.cookies); }

  restoreCookies(raw: string): void {
    this.clear();
    try {
      const values: unknown = JSON.parse(raw);
      if (!Array.isArray(values) || values.length > 8) return;
      if (!values.every((cookie) => cookie && ['JSESSIONID', 'SERVERID'].includes(cookie.name)
        && typeof cookie.value === 'string' && cookie.value.length <= 8192 && !/[\r\n\x00-\x1f;]/.test(cookie.value)
        && typeof cookie.path === 'string' && cookie.path.startsWith('/') && !/[\r\n]/.test(cookie.path)
        && typeof cookie.secure === 'boolean' && (cookie.expires === undefined || Number.isFinite(cookie.expires)))) return;
      this.cookies = values.filter((cookie) => !cookie.expires || cookie.expires > Date.now());
    } catch { /* 不信任损坏的持久会话，也不输出原始内容。 */ }
  }

  hasSession(): boolean { return this.cookies.some((cookie) => cookie.name === 'JSESSIONID' && cookie.value && (!cookie.expires || cookie.expires > Date.now())); }

  private acceptCookies(lines: string[], responseUrl: URL): void {
    for (const line of lines.flatMap((value) => value.split(/,(?=\s*[^;,\s]+=)/))) {
      const [pair, ...attributes] = line.split(';');
      const split = pair.indexOf('=');
      if (split < 1) continue;
      const name = pair.slice(0, split).trim();
      if (!['JSESSIONID', 'SERVERID'].includes(name)) continue;
      const value = pair.slice(split + 1).trim();
      if (/[\r\n\x00-\x1f]/.test(value) || value.length > 8192) throw new AuthError('protocol');
      const attrs = new Map(attributes.map((attribute) => {
        const index = attribute.indexOf('=');
        return index < 0 ? [attribute.trim().toLowerCase(), ''] : [attribute.slice(0, index).trim().toLowerCase(), attribute.slice(index + 1).trim()];
      }));
      const domain = attrs.get('domain')?.replace(/^\./, '').toLowerCase();
      if (domain && responseUrl.hostname !== domain && !responseUrl.hostname.endsWith(`.${domain}`)) continue;
      const cookiePath = attrs.get('path');
      const path = cookiePath?.startsWith('/') ? cookiePath : responseUrl.pathname.slice(0, responseUrl.pathname.lastIndexOf('/') + 1);
      const secure = attrs.has('secure');
      if (secure && responseUrl.protocol !== 'https:') continue;
      let expires = attrs.has('expires') ? Date.parse(attrs.get('expires')!) : undefined;
      if (attrs.has('max-age') && /^-?\d+$/.test(attrs.get('max-age')!)) expires = Date.now() + Number(attrs.get('max-age')) * 1000;
      this.cookies = this.cookies.filter((cookie) => cookie.name !== name || cookie.path !== path);
      if (expires !== undefined && Number.isFinite(expires) && expires <= Date.now()) continue;
      this.cookies.push({ name, value, path, secure, expires: Number.isFinite(expires) ? expires : undefined });
    }
  }

  private cookieHeader(url: URL): string {
    const used = new Set<string>();
    return this.cookies.filter((cookie) => (!cookie.expires || cookie.expires > Date.now())
      && (!cookie.secure || url.protocol === 'https:')
      && (url.pathname === cookie.path || (url.pathname.startsWith(cookie.path) && (cookie.path.endsWith('/') || url.pathname[cookie.path.length] === '/'))))
      .sort((a, b) => b.path.length - a.path.length)
      .filter((cookie) => { if (used.has(cookie.name)) return false; used.add(cookie.name); return true; })
      .map((cookie) => `${cookie.name}=${cookie.value}`).join('; ');
  }

  async once(url: string, signal: AbortSignal, body?: string, referer?: string): Promise<HttpReply> {
    const target = schoolUrl(url);
    if (signal.aborted) throw new AuthError('cancelled');
    const headers: Record<string, string> = { Accept: '*/*', 'Cache-Control': 'no-store', Pragma: 'no-cache' };
    const cookie = this.cookieHeader(target);
    if (cookie) headers.Cookie = cookie;
    if (body !== undefined) {
      headers['Content-Type'] = 'application/x-www-form-urlencoded';
      headers.Origin = target.origin;
      headers.Referer = referer ? schoolUrl(referer).href : `${target.origin}/jsxsd/`;
    }
    let reply: HttpReply;
    try {
      reply = await this.transport.request({ url: target.href, method: body === undefined ? 'GET' : 'POST', headers, body, signal });
    } catch (error) {
      if (signal.aborted) throw new AuthError('cancelled');
      throw error instanceof AuthError ? error : new AuthError('network');
    }
    if (signal.aborted) throw new AuthError('cancelled');
    if (schoolUrl(reply.url).href !== target.href || reply.bytes.length > MAX_RESPONSE_BYTES) throw new AuthError('protocol');
    this.acceptCookies(reply.setCookies, target);
    if (reply.status >= 400 || reply.status < 200) throw new AuthError('network');
    return reply;
  }

  async get(url: string, signal: AbortSignal): Promise<HttpReply> {
    let target = schoolUrl(url).href;
    for (let count = 0; count <= 5; count++) {
      const reply = await this.once(target, signal);
      if (![301, 302, 303, 307, 308].includes(reply.status)) return reply;
      if (!reply.location) throw new AuthError('protocol');
      target = schoolUrl(reply.location, target).href;
    }
    throw new AuthError('protocol');
  }
}

export function replyText(reply: HttpReply): string {
  try {
    const headerCharset = /(?:^|;)\s*charset\s*=\s*["']?([^\s;"']+)/i.exec(reply.contentType)?.[1];
    // 只扫描 HTML 头部的 ASCII 声明，不先用 UTF-8 解码 GBK 正文。
    const head = /text\/html/i.test(reply.contentType)
      ? Array.from(reply.bytes.subarray(0, 2048), (byte) => byte < 128 ? String.fromCharCode(byte) : ' ').join('') : '';
    const metaCharset = /<meta\b[^>]*\bcharset\s*=\s*["']?([^\s;"'/>]+)/i.exec(head)?.[1];
    const charset = (headerCharset ?? metaCharset ?? 'utf-8').toLowerCase();
    if (['gbk', 'gb2312', 'gb_2312-80', 'x-gbk', 'gb18030'].includes(charset)) {
      // Hermes 的 TextDecoder 仅支持 UTF-8，不能依赖 Mac/Node 的 GBK 支持。
      // 字符映射表延迟到首次 GBK 响应再初始化，离线首屏不加载它。
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { decodeLegacyText } = require('./legacyText') as typeof import('./legacyText');
      return decodeLegacyText(reply.bytes, charset);
    }
    if (!['utf-8', 'utf8', 'us-ascii', 'ascii'].includes(charset)) throw new AuthError('protocol', 'text');
    return new TextDecoder('utf-8', { fatal: true }).decode(reply.bytes);
  }
  catch { throw new AuthError('protocol', 'text'); }
}
