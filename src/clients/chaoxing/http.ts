import { fetch as expoFetch } from 'expo/fetch';
import { ChaoxingError } from './ChaoxingError';

export interface ChaoxingHttpRequest {
  url: string;
  method: 'GET' | 'POST';
  headers: Record<string, string>;
  body?: string;
  signal: AbortSignal;
}

export interface ChaoxingHttpResponse {
  url: string;
  status: number;
  contentType: string;
  location: string | null;
  setCookies: string[];
  bodyText: string;
}

export interface ChaoxingHttpTransport {
  request(request: ChaoxingHttpRequest): Promise<ChaoxingHttpResponse>;
}

const REQUEST_TIMEOUT_MS = 12_000;
const MAX_REDIRECTS = 8;
const USER_AGENT =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';

export function isChaoxingHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === 'chaoxing.com' || lower.endsWith('.chaoxing.com');
}

export function normalizeChaoxingUrl(rawUrl: string, baseUrl?: string): URL {
  const resolved = baseUrl ? new URL(rawUrl, baseUrl) : new URL(rawUrl);
  if (!isChaoxingHost(resolved.hostname)) {
    throw new ChaoxingError('schema');
  }
  // iOS ATS 仅对学校域名放行 HTTP；学习通所有子域均支持 HTTPS，统一升级避免 HTTP 重定向被系统拦截。
  if (resolved.protocol === 'http:') {
    resolved.protocol = 'https:';
  }
  if (resolved.protocol !== 'https:') {
    throw new ChaoxingError('schema');
  }
  return resolved;
}

function splitSetCookieHeader(raw: string): string[] {
  return raw
    .split(/,(?=\s*[!#$%&'*+\-.^_`|~0-9A-Za-z]+=)/g)
    .map((item) => item.trim())
    .filter(Boolean);
}

function readSetCookies(headers: Headers): string[] {
  const candidate = headers as Headers & { getSetCookie?: () => string[] };
  if (typeof candidate.getSetCookie === 'function') {
    const list = candidate.getSetCookie();
    if (list.length > 0) return list;
  }
  const combined = headers.get('set-cookie');
  return combined ? splitSetCookieHeader(combined) : [];
}

export class ExpoChaoxingHttpTransport implements ChaoxingHttpTransport {
  async request(input: ChaoxingHttpRequest): Promise<ChaoxingHttpResponse> {
    const response = await expoFetch(input.url, {
      method: input.method,
      headers: input.headers,
      body: input.body,
      redirect: 'manual',
      credentials: 'omit',
      signal: input.signal,
    });
    const bodyText = await response.text();
    return {
      url: input.url,
      status: response.status,
      contentType: response.headers.get('content-type') ?? '',
      location: response.headers.get('location'),
      setCookies: readSetCookies(response.headers),
      bodyText,
    };
  }
}

interface StoredChaoxingCookie {
  name: string;
  value: string;
  domain: string;
  hostOnly: boolean;
  path: string;
}

const SAFE_NAME = /^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/;
const UNSAFE_CHARS = /[\u0000-\u001F\u007F;]/;

/**
 * 跨 *.chaoxing.com 子域名的专用 Cookie 容器：
 * 区分 Domain=.chaoxing.com 的全局登录态与 mooc1 / mooc2-ans 各节点的 host-only 路由 Cookie（如 route、jrose）。
 */
export class ChaoxingCookieJar {
  private readonly store = new Map<string, StoredChaoxingCookie>();

  clear(): void {
    this.store.clear();
  }

  private keyOf(cookie: Pick<StoredChaoxingCookie, 'domain' | 'hostOnly' | 'path' | 'name'>): string {
    return `${cookie.hostOnly ? 'host' : 'domain'}:${cookie.domain}:${cookie.path}:${cookie.name}`;
  }

  ingest(setCookies: string[], requestUrl: URL): void {
    const reqHost = requestUrl.hostname.toLowerCase();
    for (const rawHeader of setCookies) {
      const parts = rawHeader.split(';').map((part) => part.trim()).filter(Boolean);
      if (parts.length === 0) continue;
      const eqIndex = parts[0].indexOf('=');
      if (eqIndex <= 0) continue;
      const name = parts[0].slice(0, eqIndex).trim();
      const value = parts[0].slice(eqIndex + 1).trim();
      if (!SAFE_NAME.test(name) || UNSAFE_CHARS.test(value)) continue;

      let domain = reqHost;
      let hostOnly = true;
      let path = '/';
      let expired = false;

      for (const attr of parts.slice(1)) {
        const attrEq = attr.indexOf('=');
        const attrName = (attrEq >= 0 ? attr.slice(0, attrEq) : attr).trim().toLowerCase();
        const attrVal = attrEq >= 0 ? attr.slice(attrEq + 1).trim() : '';
        if (attrName === 'domain' && attrVal) {
          const normalizedDomain = attrVal.replace(/^\.+/, '').toLowerCase();
          if (
            isChaoxingHost(normalizedDomain) &&
            (reqHost === normalizedDomain || reqHost.endsWith(`.${normalizedDomain}`))
          ) {
            domain = normalizedDomain;
            hostOnly = false;
          }
        } else if (attrName === 'path' && attrVal.startsWith('/')) {
          path = attrVal;
        } else if (attrName === 'max-age') {
          const maxAge = Number(attrVal);
          if (Number.isFinite(maxAge) && maxAge <= 0) expired = true;
        } else if (attrName === 'expires' && attrVal) {
          const expiresAt = Date.parse(attrVal);
          if (Number.isFinite(expiresAt) && expiresAt <= Date.now()) expired = true;
        }
      }

      const entry: StoredChaoxingCookie = { name, value, domain, hostOnly, path };
      const storageKey = this.keyOf(entry);
      if (expired || value === '') {
        this.store.delete(storageKey);
      } else {
        this.store.set(storageKey, entry);
      }
    }
  }

  headerFor(targetUrl: URL): string {
    const host = targetUrl.hostname.toLowerCase();
    if (!isChaoxingHost(host)) return '';
    const pathname = targetUrl.pathname || '/';
    const matched: StoredChaoxingCookie[] = [];

    for (const cookie of this.store.values()) {
      const domainMatches = cookie.hostOnly
        ? host === cookie.domain
        : host === cookie.domain || host.endsWith(`.${cookie.domain}`);
      if (!domainMatches) continue;
      const pathMatches =
        cookie.path === '/' ||
        pathname === cookie.path ||
        pathname.startsWith(cookie.path.endsWith('/') ? cookie.path : `${cookie.path}/`);
      if (!pathMatches) continue;
      matched.push(cookie);
    }

    // 同名 Cookie 优先使用更具体路径与 host-only 记录。
    matched.sort((a, b) => {
      if (a.path.length !== b.path.length) return b.path.length - a.path.length;
      if (a.hostOnly !== b.hostOnly) return a.hostOnly ? -1 : 1;
      return 0;
    });

    const seen = new Set<string>();
    const pairs: string[] = [];
    for (const cookie of matched) {
      if (seen.has(cookie.name)) continue;
      seen.add(cookie.name);
      pairs.push(`${cookie.name}=${cookie.value}`);
    }
    return pairs.join('; ');
  }

  hasAuthCookies(): boolean {
    let hasUid = false;
    let hasToken = false;
    for (const cookie of this.store.values()) {
      if (cookie.name === 'UID' || cookie.name === '_uid') hasUid = true;
      if (cookie.name === '_d' || cookie.name === 'vc3' || cookie.name === 'uf') hasToken = true;
    }
    return hasUid && hasToken;
  }

  serialize(): string | null {
    if (!this.hasAuthCookies()) return null;
    return JSON.stringify([...this.store.values()]);
  }

  restore(serialized: string | null): boolean {
    this.store.clear();
    if (!serialized) return false;
    try {
      const parsed: unknown = JSON.parse(serialized);
      if (!Array.isArray(parsed)) return false;
      for (const raw of parsed) {
        if (!raw || typeof raw !== 'object') continue;
        const item = raw as Partial<StoredChaoxingCookie>;
        if (
          typeof item.name !== 'string' ||
          typeof item.value !== 'string' ||
          typeof item.domain !== 'string' ||
          typeof item.hostOnly !== 'boolean' ||
          typeof item.path !== 'string' ||
          !SAFE_NAME.test(item.name) ||
          UNSAFE_CHARS.test(item.value) ||
          !isChaoxingHost(item.domain) ||
          !item.path.startsWith('/')
        ) {
          continue;
        }
        const entry: StoredChaoxingCookie = {
          name: item.name,
          value: item.value,
          domain: item.domain.toLowerCase(),
          hostOnly: item.hostOnly,
          path: item.path,
        };
        this.store.set(this.keyOf(entry), entry);
      }
      return this.hasAuthCookies();
    } catch {
      this.store.clear();
      return false;
    }
  }
}

class ConcurrencyLimiter {
  private active = 0;
  private readonly queue: (() => void)[] = [];

  constructor(private readonly limit: number) {}

  async run<T>(task: () => Promise<T>): Promise<T> {
    if (this.active >= this.limit) {
      await new Promise<void>((resolve) => {
        this.queue.push(resolve);
      });
    }
    this.active += 1;
    try {
      return await task();
    } finally {
      this.active -= 1;
      const next = this.queue.shift();
      next?.();
    }
  }
}

export class ChaoxingSessionHttp {
  readonly cookies = new ChaoxingCookieJar();
  private readonly limiter: ConcurrencyLimiter;

  constructor(
    private readonly transport: ChaoxingHttpTransport,
    maxConcurrency: 1 | 2 = 2,
  ) {
    this.limiter = new ConcurrencyLimiter(Math.min(2, Math.max(1, maxConcurrency)));
  }

  async get(
    rawUrl: string,
    signal: AbortSignal,
    options?: { referer?: string; followRedirects?: boolean; xhr?: boolean },
  ): Promise<ChaoxingHttpResponse> {
    return this.request('GET', rawUrl, signal, undefined, options);
  }

  async postForm(
    rawUrl: string,
    fields: Record<string, string>,
    signal: AbortSignal,
    options?: { referer?: string; followRedirects?: boolean; xhr?: boolean },
  ): Promise<ChaoxingHttpResponse> {
    const body = new URLSearchParams(fields).toString();
    return this.request('POST', rawUrl, signal, body, options);
  }

  private async request(
    method: 'GET' | 'POST',
    rawUrl: string,
    callerSignal: AbortSignal,
    body?: string,
    options?: { referer?: string; followRedirects?: boolean; xhr?: boolean },
  ): Promise<ChaoxingHttpResponse> {
    const followRedirects = options?.followRedirects ?? true;
    let currentUrl = normalizeChaoxingUrl(rawUrl);
    let currentMethod: 'GET' | 'POST' = method;
    let currentBody = body;
    let currentReferer = options?.referer;

    for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
      const response = await this.limiter.run(() =>
        this.singleHop(currentMethod, currentUrl, callerSignal, currentBody, currentReferer, options?.xhr),
      );
      this.cookies.ingest(response.setCookies, currentUrl);

      const isRedirect =
        response.status === 301 ||
        response.status === 302 ||
        response.status === 303 ||
        response.status === 307 ||
        response.status === 308;

      if (!followRedirects || !isRedirect || !response.location) {
        return { ...response, url: currentUrl.toString() };
      }

      // 若重定向到统一登录页，直接保留最终响应供上层识别 expired，不再继续无意义跳转。
      const nextUrl = normalizeChaoxingUrl(response.location, currentUrl.toString());
      if (
        nextUrl.hostname === 'passport2.chaoxing.com' &&
        /^\/login/i.test(nextUrl.pathname) &&
        currentUrl.hostname !== 'passport2.chaoxing.com'
      ) {
        throw new ChaoxingError('expired');
      }

      currentReferer = currentUrl.toString();
      currentUrl = nextUrl;
      if (response.status !== 307 && response.status !== 308) {
        currentMethod = 'GET';
        currentBody = undefined;
      }
    }

    throw new ChaoxingError('network');
  }

  private async singleHop(
    method: 'GET' | 'POST',
    url: URL,
    callerSignal: AbortSignal,
    body?: string,
    referer?: string,
    xhr?: boolean,
  ): Promise<ChaoxingHttpResponse> {
    if (callerSignal.aborted) {
      throw new ChaoxingError('aborted');
    }

    const controller = new AbortController();
    let timedOut = false;
    const onCallerAbort = () => controller.abort();
    callerSignal.addEventListener('abort', onCallerAbort, { once: true });
    const timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    const headers: Record<string, string> = {
      Accept: xhr
        ? 'application/json, text/javascript, */*; q=0.01'
        : 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'User-Agent': USER_AGENT,
    };
    const cookieHeader = this.cookies.headerFor(url);
    if (cookieHeader) headers.Cookie = cookieHeader;
    if (referer) headers.Referer = referer;
    if (xhr) headers['X-Requested-With'] = 'XMLHttpRequest';
    if (method === 'POST') {
      headers['Content-Type'] = 'application/x-www-form-urlencoded; charset=UTF-8';
    }

    try {
      return await this.transport.request({
        url: url.toString(),
        method,
        headers,
        body,
        signal: controller.signal,
      });
    } catch (error) {
      if (error instanceof ChaoxingError) throw error;
      if (callerSignal.aborted && !timedOut) throw new ChaoxingError('aborted');
      throw new ChaoxingError('network');
    } finally {
      clearTimeout(timer);
      callerSignal.removeEventListener('abort', onCallerAbort);
    }
  }
}
