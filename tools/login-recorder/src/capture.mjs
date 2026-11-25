import { mkdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { load } from 'cheerio';
import { HIDDEN, PHONE, isAllowedDomainUrl } from './redact.mjs';

const MAX_BODY_BYTES = 8 * 1024 * 1024;
const MAX_TOTAL_BYTES = 96 * 1024 * 1024;

async function bounded(operation, milliseconds = 12000) {
  let timer;
  try {
    return await Promise.race([
      operation,
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), milliseconds); }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

function decodeBody(buffer, contentType) {
  const meta = buffer.subarray(0, 2048).toString('latin1');
  const declared = /charset\s*=\s*["']?([a-zA-Z0-9_-]+)/i.exec(contentType)?.[1]
    || /charset\s*=\s*["']?([a-zA-Z0-9_-]+)/i.exec(meta)?.[1];
  try {
    return { text: new TextDecoder(declared || 'utf-8', { fatal: true }).decode(buffer), encoding: declared || 'utf-8' };
  } catch {
    if (declared) throw new Error('unsupported encoding');
    return { text: new TextDecoder('gb18030', { fatal: true }).decode(buffer), encoding: 'gb18030 (assumed)' };
  }
}

export function classifyArtifact(url, html = '', modeId = null, kind = 'html') {
  const title = html ? load(html)('title').text() : '';
  const hasPasswordInput = Boolean(html && /<input\b[^>]*type\s*=\s*["']?password/i.test(html));
  const hint = `${url} ${title}`;

  if (modeId === 'library') {
    if (hasPasswordInput || /登录|login|signin|authserver|cas\/|oauth/i.test(hint)) return 'login';
    if (/我的预约|预约记录|myreserve|reservation|appoint|cancel|取消预约|history|record/i.test(hint)) return 'reservations';
    if (/座位|选座|阅览室|空间|seat|room|space|area|floor|build|reserve/i.test(hint)) return 'seats';
    return 'other';
  }

  if (modeId === 'chaoxing') {
    if (hasPasswordInput) return 'login';
    if (kind === 'javascript' && /encrypt|crypto|aes|des|rsa|security|pwd/i.test(url)) return 'login';
    if (/作业|work|task|homework|stuwork/i.test(hint)) return 'homework';
    if (/考试|测验|exam|paper/i.test(hint)) return 'exams';
    if (/课程|course|clazz|visit\/interaction|mooc/i.test(hint)) return 'courses';
    if (/passport2|fanyalogin|login|signin|登录/i.test(hint)) return 'login';
    return 'other';
  }

  if (modeId === 'jiaowu_extra') {
    if (hasPasswordInput || /登录|login|signin|authserver/i.test(hint)) return 'login';
    if (/等级|四六级|cet|djkscj|djks|社会考试|统考/i.test(hint)) return 'level-exams';
    if (/作息|节次时间|时间表|jcsj|kbsj/i.test(hint)) return 'period-times';
    if (/课表|timetable|schedule|xskb|kbxx/i.test(hint)) return 'timetable';
    if (/成绩|grade|score|cjcx|xscj/i.test(hint)) return 'grades';
    return 'other';
  }

  if (hasPasswordInput) return 'login';
  if (/课表|timetable|schedule|xskb|kbxx/i.test(hint)) return 'timetable';
  if (/考试|exam|ksap|ksxx/i.test(hint)) return 'exams';
  if (/成绩|grade|score|cjcx|xscj/i.test(hint)) return 'grades';
  if (/登录|login|signin|authserver/i.test(hint)) return 'login';
  return 'other';
}

const cell = (value) => String(value ?? '').replace(/[|\r\n]/g, ' ');

/** 只在最终导出时写脱敏文件；不使用 HAR、trace、storageState 或 persistentContext。 */
export class LoginCapture {
  constructor(redactor, { testOrigin = null, mode = null, allowedDomains = null } = {}) {
    if (testOrigin) {
      const url = new URL(testOrigin);
      if (url.protocol !== 'http:' || !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) || !url.port || url.origin !== testOrigin) throw new Error('Only loopback test origins are allowed');
    }
    this.testOrigin = testOrigin;
    this.mode = mode;
    this.allowedDomains = allowedDomains ?? mode?.domains ?? ['tjutcm.edu.cn'];
    this.redactor = redactor;
    this.records = new Map();
    this.allRequests = new Map();
    this.artifacts = [];
    this.scriptUrls = new Set();
    this.loginScriptUrls = new Set();
    this.capturedScriptUrls = new Set();
    this.pending = new Set();
    this.warnings = [];
    this.totalBytes = 0;
    this.accepting = true;
    this.startedAt = new Date().toISOString();
  }

  inScope(value) {
    if (isAllowedDomainUrl(value, this.allowedDomains)) return true;
    if (!this.testOrigin) return false;
    try { return new URL(value).origin === this.testOrigin; } catch { return false; }
  }

  track(task) {
    const pending = task.catch(() => { this.warnings.push('部分请求或页面读取失败，未输出原始异常。'); })
      .finally(() => this.pending.delete(pending));
    this.pending.add(pending);
  }

  async attach(context) {
    this.context = context;
    const bindingName = `__recorderSecret_${randomUUID().replaceAll('-', '')}`;
    await context.exposeBinding(bindingName, ({ frame }, values) => {
      if (!this.accepting || !this.inScope(frame.url()) || !Array.isArray(values)) return;
      for (const value of values.slice(0, 100)) {
        if (typeof value === 'string' && value.length <= 4096) this.redactor.remember(value);
      }
    });
    await context.addInitScript(({ bindingName, testOrigin, allowedDomains }) => {
      const host = location.hostname.toLowerCase();
      const domainMatched = allowedDomains.some((domain) => host === domain || host.endsWith(`.${domain}`));
      if (!(domainMatched || location.origin === testOrigin)) return;
      // 只观察表单完成/提交，不改变登录动作；原始值仅经 Playwright 传到内存脱敏器。
      const collect = () => {
        const values = [...document.querySelectorAll('input')]
          .filter((input) => input.type === 'password' || /pass|pwd|token|captcha|verify|vcode|yzm|phone|mobile|uname|验证码|密码|手机|\bmm\b/i.test(`${input.name} ${input.id}`))
          .map((input) => input.value).filter(Boolean);
        if (values.length) void window[bindingName](values).catch(() => {});
      };
      document.addEventListener('change', collect, true);
      document.addEventListener('submit', collect, true);
      document.addEventListener('focusout', collect, true);
    }, { bindingName, testOrigin: this.testOrigin, allowedDomains: this.allowedDomains.map((d) => d.toLowerCase()) });
    this.onRequest = (request) => {
      if (!this.accepting) return;
      const base = { url: request.url(), method: request.method(), status: null };
      this.allRequests.set(request, base);
      this.redactor.learnUrl(base.url);
      if (!this.inScope(base.url)) return;
      const record = {
        id: this.records.size + 1,
        ...base,
        resourceType: request.resourceType(),
        startedAt: new Date().toISOString(),
        contentType: null,
        requestContentType: null,
        formFieldNames: [],
        requestCookieNames: [],
        responseCookieNames: [],
        failed: false,
      };
      this.records.set(request, record);
      this.track(this.readRequest(request, record));
    };
    this.onResponse = (response) => {
      if (!this.accepting) return;
      const base = this.allRequests.get(response.request());
      if (base) base.status = response.status();
      const record = this.records.get(response.request());
      if (record) record.status = response.status();
      this.track(this.readResponse(response));
    };
    this.onFailed = (request) => {
      const record = this.records.get(request);
      if (record) record.failed = true;
    };
    this.onPage = (page) => {
      page.on('domcontentloaded', () => {
        if (this.accepting) this.track(this.snapshot(page));
      });
      // 不打印浏览器 console、pageerror、弹窗内容或任何站点提供的错误字符串。
    };
    context.on('request', this.onRequest);
    context.on('response', this.onResponse);
    context.on('requestfailed', this.onFailed);
    context.on('page', this.onPage);
    for (const page of context.pages()) this.onPage(page);
  }

  async readRequest(request, record) {
    const headers = await bounded(request.headersArray());
    record.requestContentType = headers.find((item) => item.name.toLowerCase() === 'content-type')?.value || '';
    for (const { name, value } of headers) {
      if (name.toLowerCase() === 'cookie') record.requestCookieNames.push(...this.redactor.cookieHeader(value));
      if (/authorization|token|csrf|xsrf|secret|api[-_]?key|pass|pwd|captcha|session|ticket/i.test(name)) {
        this.redactor.remember(value);
        if (/authorization/i.test(name)) this.redactor.remember(value.replace(/^\S+\s+/, ''));
      }
    }
    const body = request.postData();
    if (body && Buffer.byteLength(body) > MAX_BODY_BYTES) {
      record.requestBodyOmitted = true;
      this.warnings.push(`请求 ${record.id} 的请求体过大，仅保留元数据。`);
    } else record.formFieldNames = this.redactor.learnRequestBody(body, record.requestContentType);
  }

  async readResponse(response) {
    const request = response.request();
    const record = this.records.get(request);
    const inTargetDomain = this.inScope(response.url());
    const immediateHeaders = response.headers();
    const contentType = immediateHeaders['content-type'] || '';
    let pageScript = false;
    if (request.resourceType() === 'script' || /javascript|ecmascript/i.test(contentType)) {
      try { pageScript = this.inScope(request.frame().url()); } catch { /* Worker 请求可能没有 frame。 */ }
      try { pageScript ||= this.inScope(request.headers().referer || ''); } catch { /* 忽略无 referer 情况。 */ }
      pageScript ||= this.scriptUrls.has(response.url()) || inTargetDomain;
    }
    if (!record && !pageScript) return;
    const isHtml = /(?:text\/html|application\/xhtml\+xml)/i.test(contentType);
    const isJson = /(?:application|text)\/(?:[\w.-]+\+)?json\b/i.test(contentType);
    const isScript = pageScript && (request.resourceType() === 'script' || /javascript|ecmascript/i.test(contentType));
    const length = Number(immediateHeaders['content-length'] || 0);
    const redirect = response.status() >= 300 && response.status() < 400;
    const eligible = !redirect && ((inTargetDomain && (isHtml || isJson)) || isScript);
    // 先请求正文再等待完整 Cookie 头，减少快速切页造成响应被浏览器回收的窗口。
    const body = eligible && length <= MAX_BODY_BYTES
      ? bounded(response.body()).then((buffer) => ({ buffer }), () => ({ failed: true })) : null;
    const headers = await bounded(response.headersArray());
    if (record) {
      record.status = response.status();
      record.contentType = contentType;
      for (const { name, value } of headers) {
        if (name.toLowerCase() === 'set-cookie') record.responseCookieNames.push(...this.redactor.cookieHeader(value, true));
        if (/token|csrf|xsrf|authorization/i.test(name)) this.redactor.remember(value);
        if (name.toLowerCase() === 'location') this.redactor.learnUrl(new URL(value, response.url()).href);
      }
    }
    // 重定向响应通常没有可用正文；其地址、状态与完整链保留在 requests.json。
    if (!eligible) return;
    if (length > MAX_BODY_BYTES) {
      this.warnings.push(`响应 ${record?.id || 'JS'} 超过 8 MiB，正文未保存。`);
      return;
    }
    const result = await body;
    if (result.failed) {
      this.warnings.push(`响应 ${record?.id || 'JS'} 的正文读取失败，未输出原始异常。`);
      return;
    }
    const { buffer } = result;
    if (buffer.length > MAX_BODY_BYTES || this.totalBytes + buffer.length > MAX_TOTAL_BYTES) {
      this.warnings.push('部分响应超过单文件 8 MiB / 总计 96 MiB 限额，正文未保存。');
      return;
    }
    const { text, encoding } = decodeBody(buffer, contentType);
    const kind = isScript ? 'javascript' : isJson ? 'json' : 'html';
    this.retain({ url: response.url(), requestId: record?.id ?? null, kind, source: 'response', contentType, encoding, text });
    if (kind === 'javascript') {
      this.capturedScriptUrls.add(response.url());
      for (let ancestor = request; ancestor; ancestor = ancestor.redirectedFrom()) this.capturedScriptUrls.add(ancestor.url());
    }
  }

  retain(artifact) {
    if (Buffer.byteLength(artifact.text) > MAX_BODY_BYTES || this.totalBytes + Buffer.byteLength(artifact.text) > MAX_TOTAL_BYTES) {
      this.warnings.push('部分页面超过保存限额，正文未保存。');
      return;
    }
    this.totalBytes += Buffer.byteLength(artifact.text);
    this.artifacts.push(artifact);
    if (artifact.kind === 'html') {
      const isLoginHtml = classifyArtifact(artifact.url, artifact.text, this.mode?.id, 'html') === 'login';
      const $ = load(artifact.text);
      $('script[src]').each((_, element) => {
        try {
          const url = new URL($(element).attr('src'), artifact.url).href;
          if (/^https?:/.test(url)) {
            this.scriptUrls.add(url);
            if (isLoginHtml) this.loginScriptUrls.add(url);
          }
        } catch { /* 无效资源地址不访问。 */ }
      });
    }
  }

  async snapshot(page) {
    for (const frame of page.frames()) {
      if (!this.inScope(frame.url())) continue;
      try {
        this.retain({ url: frame.url(), requestId: null, kind: 'html', source: 'rendered-dom', contentType: 'text/html', encoding: 'utf-8', text: await bounded(frame.content(), 4000) });
      } catch {
        this.warnings.push('部分动态页面或 iframe 的 DOM 读取失败，已保留其他可用响应。');
      }
    }
  }

  /** 对页面 HTML（尤其是学习通登录页）引用但因缓存或时序未落入响应流的外部 JS 进行补抓。 */
  async fetchMissingScripts() {
    if (!this.context?.request) return;
    const missing = [...this.scriptUrls].filter((url) => !this.capturedScriptUrls.has(url)).slice(0, 40);
    for (const url of missing) {
      try {
        const parsed = new URL(url);
        if (this.testOrigin && !['127.0.0.1', 'localhost', '[::1]'].includes(parsed.hostname)) continue;
        const response = await bounded(this.context.request.get(url, { failOnStatusCode: false, timeout: 8000 }), 9000);
        if (!response || response.status() < 200 || response.status() >= 300) continue;
        const headers = response.headers();
        const contentType = headers['content-type'] || 'application/javascript';
        if (/text\/html/i.test(contentType)) continue;
        const buffer = await bounded(response.body(), 8000);
        if (buffer.length > MAX_BODY_BYTES || this.totalBytes + buffer.length > MAX_TOTAL_BYTES) continue;
        const { text, encoding } = decodeBody(buffer, contentType);
        this.retain({ url, requestId: null, kind: 'javascript', source: 'script-followup', contentType, encoding, text });
        this.capturedScriptUrls.add(url);
      } catch {
        /* 未取得的脚本保留在 missingScripts 清单并写入 SUMMARY.md。 */
      }
    }
  }

  async stop() {
    if (this.context) {
      for (const page of this.context.pages()) await this.snapshot(page);
    }
    this.accepting = false;
    if (this.context) {
      this.context.off('request', this.onRequest);
      this.context.off('response', this.onResponse);
      this.context.off('requestfailed', this.onFailed);
    }
    await Promise.all([...this.pending]);
    await this.fetchMissingScripts();
  }

  redirectChain(request) {
    const seen = new Set();
    let first = request;
    while (first.redirectedFrom() && !seen.has(first)) {
      seen.add(first);
      first = first.redirectedFrom();
    }
    seen.clear();
    const chain = [];
    for (let current = first; current && !seen.has(current); current = current.redirectedTo()) {
      seen.add(current);
      const data = this.allRequests.get(current);
      chain.push({
        url: this.redactor.url(current.url()),
        method: current.method(),
        status: data?.status ?? null,
        schoolDomain: this.inScope(current.url()),
      });
    }
    return chain;
  }

  async export(outputRoot, { direct = false } = {}) {
    // 完成两遍脱敏：先从全部正文发现秘密，再处理早于登录响应的文件。
    for (const artifact of this.artifacts) {
      this.redactor.learnUrl(artifact.url);
      try {
        if (artifact.kind === 'html') this.redactor.discoverHtml(artifact.text);
        else if (artifact.kind === 'javascript') this.redactor.discoverJavaScript(artifact.text);
        else this.redactor.discoverJson(JSON.parse(artifact.text));
      } catch { /* 对应导出函数会隐藏不能解析的原文。 */ }
    }

    const session = `${new Date().toISOString().replace(/[:.]/g, '-')}-${randomUUID().slice(0, 8)}`;
    const finalDirectory = direct ? outputRoot : path.join(outputRoot, session);
    const parentDir = path.dirname(finalDirectory);
    const writeDirectory = direct
      ? path.join(parentDir, `.staging-${path.basename(finalDirectory)}-${randomUUID().slice(0, 8)}`)
      : finalDirectory;

    await mkdir(direct ? parentDir : outputRoot, { recursive: true, mode: 0o700 });
    await mkdir(writeDirectory, { mode: 0o700 });

    const write = async (file, text) => {
      await mkdir(path.dirname(path.join(writeDirectory, file)), { recursive: true, mode: 0o700 });
      await writeFile(path.join(writeDirectory, file), text, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    };

    try {
      const requests = [...this.records].map(([request, record]) => ({
        ...record,
        url: this.redactor.url(record.url),
        contentType: this.redactor.text(record.contentType || ''),
        requestContentType: this.redactor.text(record.requestContentType || ''),
        formFieldNames: record.formFieldNames.map((name) => this.redactor.text(name)),
        requestCookieNames: [...new Set(record.requestCookieNames)].map((name) => this.redactor.text(name)),
        responseCookieNames: [...new Set(record.responseCookieNames)].map((name) => this.redactor.text(name)),
        redirectChain: this.redirectChain(request),
      }));
      const manifest = [];
      for (const [index, artifact] of this.artifacts.entries()) {
        const isLoginScript = artifact.kind === 'javascript' && this.loginScriptUrls.has(artifact.url);
        const rawCategory = classifyArtifact(artifact.url, artifact.kind === 'html' ? artifact.text : '', this.mode?.id, artifact.kind);
        const category = isLoginScript && rawCategory === 'other' ? 'login' : rawCategory;
        const extension = { html: 'html', json: 'json', javascript: 'js' }[artifact.kind];
        const file = `${artifact.kind === 'javascript' ? 'scripts' : 'pages'}/${String(index + 1).padStart(5, '0')}-${category}.${extension}`;
        const redacted = artifact.kind === 'html' ? this.redactor.html(artifact.text, artifact.url)
          : artifact.kind === 'json' ? this.redactor.json(artifact.text) : this.redactor.javascript(artifact.text);
        await write(file, redacted);
        manifest.push({
          file,
          requestId: artifact.requestId,
          kind: artifact.kind,
          category,
          loginScript: isLoginScript,
          source: artifact.source,
          url: this.redactor.url(artifact.url),
          contentType: this.redactor.text(artifact.contentType),
          encoding: artifact.encoding,
          omitted: redacted.includes('无法安全解析，原文未保存'),
        });
      }
      const missingScripts = [...this.scriptUrls].filter((url) => !this.capturedScriptUrls.has(url))
        .map((url) => this.redactor.url(url));
      await write('requests.json', JSON.stringify(requests, null, 2));
      await write('artifacts.json', JSON.stringify(manifest, null, 2));
      await write('SUMMARY.md', this.summary(requests, manifest, missingScripts));

      if (direct) {
        await rm(finalDirectory, { recursive: true, force: true });
        await rename(writeDirectory, finalDirectory);
      }
    } catch (error) {
      if (direct) await rm(writeDirectory, { recursive: true, force: true }).catch(() => {});
      throw error;
    } finally {
      this.artifacts.length = 0;
      this.records.clear();
      this.allRequests.clear();
      this.redactor.secrets.clear();
    }
    return finalDirectory;
  }

  summary(requests, manifest, missingScripts) {
    const title = this.mode ? `# 录制摘要：${this.mode.title}` : '# 教务登录录制摘要';
    const domainScope = this.allowedDomains.map((d) => `${d} 及其所有子域名`).join('、');
    const categories = this.mode?.categories ?? ['login', 'timetable', 'exams', 'grades'];
    const loginScripts = manifest.filter((item) => item.kind === 'javascript' && (item.loginScript || item.category === 'login'));

    const lines = [
      title, '',
      ...(this.mode ? [`模式：${this.mode.title}（${this.mode.id}）`, `入口：${this.mode.entryUrl}`] : []),
      `开始：${this.startedAt}`, `结束：${new Date().toISOString()}`, '',
      '## 范围与脱敏', '',
      '- 操作由用户手动完成；工具没有替用户自动登录，也不臆测接口协议。',
      `- 请求主清单记录范围：${domainScope}；跨域跳转仅在重定向链中保留脱敏地址和状态。`,
      '- 页面引用的外部 JS（含登录页引用的密码加密脚本）一并脱敏保存，用于核实真实加密逻辑。',
      '- 不保存请求体/表单明文值、Cookie 值、Authorization、图片、HAR、trace、截图或浏览器会话导出。',
      `- 学号、姓名、手机号分别替换成 <学号>、<姓名>、${PHONE}；密码、Token、Cookie 值、加密密码、验证码和其余 URL 查询值替换成 ${HIDDEN}；预约记录中的座位号保留。`,
      '- HTML 表单输入值默认隐藏（座位号字段除外），无法安全解析的 JSON/JS 不导出原文。',
      '- 自动脱敏与下面的分类仍需人工复核；提交前务必运行 README 中的 grep 检查命令。', '',
      '## 观察到的登录与跳转步骤', '',
      '以下按时间列出文档请求和 POST 请求。完整请求和全部重定向链见 requests.json。', '',
      '| 请求 | 方法 | 状态 | 地址 | 表单字段名 | Cookie 名（请求 / 响应） |',
      '| --- | --- | --- | --- | --- | --- |',
    ];
    for (const record of requests.filter((item) => item.resourceType === 'document' || item.method === 'POST')) {
      lines.push(`| ${record.id} | ${cell(record.method)} | ${record.status ?? '未收到响应'} | ${cell(record.url)} | ${cell(record.formFieldNames.join(', '))} | ${cell(record.requestCookieNames.join(', '))} / ${cell(record.responseCookieNames.join(', '))} |`);
    }
    lines.push('', '### 重定向链', '');
    for (const record of requests.filter((item) => item.redirectChain.length > 1)) {
      lines.push(`- 请求 ${record.id}：${record.redirectChain.map((item) => `${cell(item.status ?? '?')} ${cell(item.url)}`).join(' → ')}`);
    }
    if (loginScripts.length) {
      lines.push('', '### 登录页关联 JS 脚本（用于核对密码加密方式）', '');
      for (const script of loginScripts) lines.push(`- \`${cell(script.file)}\` ← ${cell(script.url)} (${script.source})`);
    }
    lines.push('', '## 保存的页面与脚本', '', '分类根据 URL、页面标题和密码框推测；other 不等于无用，请结合自己的操作核对。', '', '| 文件 | 推测分类 | 来源 | 地址 |', '| --- | --- | --- | --- |');
    for (const item of manifest) lines.push(`| ${cell(item.file)} | ${item.category} | ${item.source} | ${cell(item.url)} |`);
    lines.push('', '## 完整性检查', '', `- 目标域名请求：${requests.length} 条；保存正文/DOM/JS：${manifest.length} 份。`);
    for (const category of categories) {
      lines.push(`- ${category}：${manifest.filter((item) => item.category === category).length} 份（分类仅供定位；0 份时请同时检查 other 和 JSON）。`);
    }
    if (!requests.length) lines.push('- 没有捕获目标域名请求，请检查网络连接（校园网/VPN 或公网）和实际入口后重新录制。');
    const omitted = manifest.filter((item) => item.omitted);
    if (omitted.length) lines.push(`- ${omitted.length} 份文件因无法安全解析仅保存了占位符：${omitted.map((item) => item.file).join(', ')}。这些文件不能作为完整协议证据。`);
    if (missingScripts.length) lines.push('- 以下页面引用的 JS 未成功取得，可能未执行、加载失败或已超过限额；不要把此次录制当作完整加密证据：', ...missingScripts.map((url) => `  - ${cell(url)}`));
    else lines.push('- 已发现的外部 JS 引用均有对应响应文件（不保证覆盖运行时动态生成或未执行的分支）。');
    lines.push(...[...new Set(this.warnings)].map((warning) => `- ${warning}`), '', '提交前请按工具 README 运行 grep 命令检查密码、手机号、学号、姓名和未知 Token 残留。', '');
    return lines.join('\n');
  }
}
