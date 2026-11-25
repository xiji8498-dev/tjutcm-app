import { load } from 'cheerio';
import { parse } from 'acorn';
import { simple } from 'acorn-walk';

export const HIDDEN = '<已隐藏>';
export const STUDENT = '<学号>';
export const NAME = '<姓名>';
export const PHONE = '<手机号>';

export function isAllowedDomainUrl(value, domains = ['tjutcm.edu.cn']) {
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return false;
    const host = url.hostname.toLowerCase();
    return domains.some((domain) => {
      const target = String(domain).toLowerCase();
      return host === target || host.endsWith(`.${target}`);
    });
  } catch {
    return false;
  }
}

export function isSchoolUrl(value) {
  return isAllowedDomainUrl(value, ['tjutcm.edu.cn']);
}

export function isChaoxingUrl(value) {
  return isAllowedDomainUrl(value, ['chaoxing.com']);
}

export function isMobilePhone(value) {
  const raw = String(value ?? '').trim();
  return /^(?:\+?86[-\s]?)?1[3-9]\d(?:[-\s]?\d{4}){2}$/.test(raw)
    || /^1[3-9]\d\*{4}\d{4}$/.test(raw);
}

function extractElevenDigitMobile(value) {
  const raw = String(value ?? '').trim();
  if (!isMobilePhone(raw) || raw.includes('*')) return null;
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11 && /^1[3-9]\d{9}$/.test(digits)) return digits;
  if (digits.length === 13 && digits.startsWith('86') && /^1[3-9]\d{9}$/.test(digits.slice(2))) return digits.slice(2);
  return null;
}

const normalizeKey = (key) => String(key ?? '').toLowerCase().replace(/[-_.\s]/g, '');

/** 图书馆选座/预约记录里的座位号、阅览室名称允许保留，不作为未知秘密屏蔽。 */
export function isPreservedSeatKey(key) {
  const normalized = normalizeKey(key);
  return /^(seat|seatno|seatnum|seatnumber|seatname|seatcode|seatlabel|seatinfo|devname|roomname|spacename|areaname|floorname|buildname|座位|座位号|座位名称|座位编号|阅览室)$/.test(normalized);
}

const keyKind = (key) => {
  if (isPreservedSeatKey(key)) return null;
  const normalized = normalizeKey(key);
  if (/^(xh|studentid|studentno|stuid|stuno|studentcode|usernumber|学号)$/.test(normalized)) return STUDENT;
  if (/^(xm|realname|studentname|truename|姓名)$/.test(normalized)) return NAME;
  if (/^(phone|mobile|tel|telephone|cellphone|phonenum|phonenumber|mobilenum|mobilenumber|userphone|bindphone|sjh|sjhm|lxdh|手机号|手机|手机号码|联系电话)$/.test(normalized)) return PHONE;
  if (/pass(word|wd|code)?|pwd|mima|secret|token|ticket|session|authorization|credential|csrf|xsrf|nonce|captcha|verifycode|validatecode|vcode|checkcode|randomcode|authcode|imagecode|execution|密码|口令|验证码|令牌|会话/i.test(normalized)
    || /^(mm|yzm|code|lt|sid|auth|authorization|cookie|setcookie|username|uname|account|useraccount)$/.test(normalized)) return HIDDEN;
  return null;
};

function parseJavaScript(source) {
  for (const sourceType of ['script', 'module']) {
    try {
      const comments = [];
      const ast = parse(source, { ecmaVersion: 'latest', sourceType, allowHashBang: true, onComment: comments });
      ast.recordedComments = comments;
      return ast;
    } catch { /* 尝试另一种脚本模式；两次失败时不导出原文。 */ }
  }
  return null;
}

function memberName(node) {
  if (node?.type === 'Identifier') return node.name;
  if (node?.type === 'Literal') return String(node.value);
  if (node?.type === 'MemberExpression') return memberName(node.property);
  if (node?.type === 'BinaryExpression' && node.operator === '+') return memberName(node.left) + memberName(node.right);
  return '';
}

function isDataExpression(node) {
  return node && ['Literal', 'TemplateLiteral', 'ObjectExpression', 'ArrayExpression'].includes(node.type);
}

function sensitiveCall(node) {
  const method = memberName(node.callee);
  if (!/^(setItem|set|append|setCookie|cookie)$/i.test(method)) return null;
  const key = node.arguments[0]?.type === 'Literal' ? String(node.arguments[0].value) : '';
  const kind = keyKind(key) || (/cookie/i.test(method) ? HIDDEN : null);
  return kind && isDataExpression(node.arguments[1]) ? { value: node.arguments[1], kind } : null;
}

function variants(value) {
  const raw = String(value);
  const unicode = raw.split('').map((char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`).join('');
  return [...new Set([
    raw, encodeURIComponent(raw), encodeURIComponent(encodeURIComponent(raw)),
    encodeURIComponent(raw).replace(/%[0-9A-F]{2}/g, (match) => match.toLowerCase()),
    unicode, unicode.toUpperCase().replaceAll('\\U', '\\u'),
    raw.split('').map((char) => `&#${char.charCodeAt(0)};`).join(''),
    raw.split('').map((char) => `&#x${char.charCodeAt(0).toString(16)};`).join(''),
    JSON.stringify(raw).slice(1, -1),
    Buffer.from(raw).toString('base64'), Buffer.from(raw).toString('base64url'),
  ])].filter(Boolean);
}

function redactPhonePatterns(value) {
  return String(value)
    .replace(/((?:phone|mobile|tel|手机号|手机号码|联系电话)\s*[:=：]\s*)(["']?)(?:\+?86[-\s]?)?1[3-9][\d*\s-]{9,13}\2/gi, `$1${PHONE}`)
    .replace(/(?<![\dA-Za-z_])1[3-9]\d\*{4}\d{4}(?![\dA-Za-z_])/g, PHONE)
    .replace(/(?<![\dA-Za-z_])(?:\+?86[-\s]?)?1[3-9]\d(?:-\d{4}-\d{4}|\s\d{4}\s\d{4}|\d{8})(?![\dA-Za-z_])/g, PHONE);
}

/** 所有原始身份和动态秘密仅存在此实例内存中，不序列化该实例。 */
export class Redactor {
  constructor({ studentId = '', name = '', phone = '' } = {}) {
    this.identities = [];
    this.secrets = new Set();
    this.replacements = null;
    if (studentId) this.addIdentity(studentId, STUDENT);
    if (name) this.addIdentity(name, NAME);
    if (phone) this.registerPhone(phone);
  }

  addIdentity(value, placeholder) {
    const raw = String(value ?? '').trim();
    if (!raw || [HIDDEN, STUDENT, NAME, PHONE].includes(raw)) return;
    if (!this.identities.some(([item]) => item === raw)) {
      this.identities.push([raw, placeholder]);
      this.replacements = null;
    }
  }

  registerPhone(value) {
    const raw = String(value ?? '').trim();
    if (!raw) return;
    this.addIdentity(raw, PHONE);
    const eleven = extractElevenDigitMobile(raw);
    if (eleven) {
      this.addIdentity(eleven, PHONE);
      this.addIdentity(`${eleven.slice(0, 3)}****${eleven.slice(7)}`, PHONE);
    }
  }

  remember(value) {
    if (typeof value !== 'string' && typeof value !== 'number') return;
    const text = String(value);
    if (!text || [HIDDEN, STUDENT, NAME, PHONE].includes(text)) return;
    if (this.identities.some(([identity]) => identity === text)) return;
    if (isMobilePhone(text)) {
      this.registerPhone(text);
      return;
    }
    if (!this.secrets.has(text)) {
      this.secrets.add(text);
      this.replacements = null;
    }
    try {
      const decoded = decodeURIComponent(text);
      if (decoded !== text && !this.secrets.has(decoded)) this.remember(decoded);
    } catch { /* 非 URL 编码字符串不解码。 */ }
  }

  replaceKnown(value) {
    let text = String(value);
    if (!this.replacements) {
      const replacements = [
        ...this.identities.flatMap(([identity, placeholder]) => variants(identity).map((item) => [item, placeholder])),
        ...[...this.secrets].flatMap((secret) => variants(secret).map((item) => [item, HIDDEN])),
      ].sort((a, b) => b[0].length - a[0].length);
      // 一次扫描原文，避免较短秘密把已经写入的占位符再次破坏。
      const mapping = new Map(replacements);
      const pattern = [...mapping.keys()].map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
      this.replacements = { mapping, pattern: pattern ? new RegExp(pattern, 'g') : null };
    }
    const { pattern, mapping } = this.replacements;
    if (pattern) text = text.replace(pattern, (match) => mapping.get(match));
    return text;
  }

  text(value, { assignments = true } = {}) {
    if (/^\s*[\[{]/.test(value)) return this.json(String(value));
    let text = redactPhonePatterns(this.replaceKnown(value));
    text = text
      .replace(/\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi, `Bearer ${HIDDEN}`)
      .replace(/\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g, HIDDEN)
      .replace(/\b(?:[a-f0-9]{32,}|[A-Za-z0-9+/_-]{48,}={0,2})\b/gi, HIDDEN)
      .replace(/data:[^\s"'<>]+/gi, HIDDEN)
      .replace(/https?:\/\/[^\s"'<>]+/gi, (url) => this.url(url));
    if (assignments) {
      text = text.replace(/((?:password|passwd|pwd|token|ticket|captcha|验证码|密码|口令)\s*[:=：]\s*)(["']?)[^\s"'<>&;,]+\2/gi, `$1${HIDDEN}`);
    }
    return text;
  }

  url(value) {
    try {
      const url = new URL(value);
      if (!['http:', 'https:'].includes(url.protocol)) return HIDDEN;
      let pathname;
      try { pathname = decodeURIComponent(url.pathname); } catch { pathname = url.pathname; }
      pathname = redactPhonePatterns(this.replaceKnown(pathname))
        .replace(/(;[^=/;]+)=([^/;]*)/g, `$1=${HIDDEN}`)
        .replace(/\b(?:[a-f0-9]{24,}|[A-Za-z0-9_-]{40,})\b/gi, HIDDEN)
        .replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, HIDDEN);
      const query = [...url.searchParams].map(([key, item]) => {
        const known = this.replaceKnown(item);
        const kind = keyKind(key);
        const identity = [STUDENT, NAME, PHONE].includes(known) ? known
          : isMobilePhone(item) ? PHONE
          : [STUDENT, NAME, PHONE].includes(kind) ? kind
          : HIDDEN;
        return `${redactPhonePatterns(this.replaceKnown(key))}=${identity}`;
      }).join('&');
      // username/password 和 fragment 均不输出；保留协议、主机、路径与参数名。
      return `${url.protocol}//${url.host}${pathname}${query ? `?${query}` : ''}${url.hash ? `#${HIDDEN}` : ''}`;
    } catch {
      return HIDDEN;
    }
  }

  learnRequestBody(body, contentType = '') {
    if (!body) return [];
    const fields = new Set();
    const learnFieldValue = (fieldKey, value) => {
      if (isPreservedSeatKey(fieldKey)) {
        if (isMobilePhone(value)) this.registerPhone(value);
        return;
      }
      if (isMobilePhone(value)) {
        this.registerPhone(value);
        return;
      }
      if (keyKind(fieldKey) || String(value ?? '').length >= 8) this.remember(value);
    };
    const visit = (value, path = '') => {
      if (value && typeof value === 'object') {
        for (const [key, child] of Object.entries(value)) visit(child, path ? `${path}.${key}` : key);
      } else {
        if (path) fields.add(path);
        const leafKey = path.split('.').at(-1) || '';
        learnFieldValue(leafKey, value);
      }
    };
    if (contentType.includes('json')) {
      try { visit(JSON.parse(body)); } catch { this.remember(body); }
    } else if (contentType.includes('multipart/form-data')) {
      const boundary = /boundary=(?:"([^"]+)"|([^;\s]+))/i.exec(contentType);
      if (boundary) {
        for (const part of body.split(`--${boundary[1] || boundary[2]}`)) {
          const match = /content-disposition:[^\r\n]*\bname="([^"]+)"/i.exec(part);
          if (!match) continue;
          fields.add(match[1]);
          const start = part.indexOf('\r\n\r\n');
          if (start >= 0) learnFieldValue(match[1], part.slice(start + 4).replace(/\r\n$/, ''));
        }
      }
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      for (const [key, value] of new URLSearchParams(body)) {
        fields.add(key);
        learnFieldValue(key, value);
      }
    } else {
      // 不猜测二进制或自定义编码，也不把原始请求体写进结果。
      this.remember(body);
    }
    return [...fields];
  }

  learnUrl(value) {
    try {
      const url = new URL(value);
      if (url.username) this.remember(decodeURIComponent(url.username));
      if (url.password) this.remember(decodeURIComponent(url.password));
      for (const [key, item] of url.searchParams) {
        if (isPreservedSeatKey(key)) continue;
        if (isMobilePhone(item)) this.registerPhone(item);
        else if (keyKind(key) || item.length >= 8) this.remember(item);
      }
      for (const match of url.pathname.matchAll(/;[^=/;]+=([^/;]+)/g)) this.remember(match[1]);
    } catch { /* 无法解析的 URL 输出为占位符。 */ }
  }

  cookieHeader(value, response = false) {
    const names = [];
    const parts = response ? [value.split(';')[0]] : value.split(';');
    for (const part of parts) {
      const position = part.indexOf('=');
      if (position < 0) continue;
      names.push(part.slice(0, position).trim());
      this.remember(part.slice(position + 1).trim().replace(/^"|"$/g, ''));
    }
    return names;
  }

  discoverText(value, depth = 0) {
    if (typeof value !== 'string' || depth > 100) return;
    if (/^\s*[\[{]/.test(value)) {
      try { this.discoverJson(JSON.parse(value), depth + 1); } catch { /* 无法解析时由导出函数隐藏。 */ }
    }
    for (const match of value.matchAll(/(?<![\dA-Za-z_])(?:\+?86[-\s]?)?1[3-9]\d(?:-\d{4}-\d{4}|\s\d{4}\s\d{4}|\d{8})(?![\dA-Za-z_])/g)) this.registerPhone(match[0]);
    for (const match of value.matchAll(/https?:\/\/[^\s"'<>]+/gi)) this.learnUrl(match[0]);
    for (const match of value.matchAll(/(?:password|passwd|pwd|token|ticket|captcha|验证码|密码|口令)\s*[:=：]\s*["']?([^\s"'<>&;,]+)/gi)) this.remember(match[1]);
    for (const match of value.matchAll(/\bBearer\s+([A-Za-z0-9._~+/-]+=*)/gi)) this.remember(match[1]);
  }

  discoverJson(value, depth = 0) {
    if (depth > 100) throw new Error('JSON nesting limit');
    if (typeof value === 'string') {
      this.discoverText(value, depth + 1);
      return;
    }
    if (typeof value === 'number' && isMobilePhone(String(value))) {
      this.registerPhone(String(value));
      return;
    }
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      const kind = keyKind(key);
      if (kind === PHONE) {
        if (typeof child === 'string' || typeof child === 'number') this.registerPhone(String(child));
      } else if (kind) {
        const collect = (item) => {
          if (item && typeof item === 'object') Object.values(item).forEach(collect);
          else this.remember(item);
        };
        collect(child);
      }
      this.discoverJson(child, depth + 1);
    }
  }

  json(source) {
    try {
      const parsed = JSON.parse(source);
      this.discoverJson(parsed);
      const scrub = (value, depth = 0) => {
        if (depth > 100) throw new Error('JSON nesting limit');
        if (typeof value === 'string') return this.text(value);
        if (typeof value === 'number') {
          const matchedIdentity = this.identities.find(([identity]) => identity === String(value));
          if (matchedIdentity) return matchedIdentity[1];
          if (isMobilePhone(String(value))) return PHONE;
          if (this.secrets.has(String(value))) return HIDDEN;
          return value;
        }
        if (Array.isArray(value)) return value.map((item) => scrub(item, depth + 1));
        if (value && typeof value === 'object') {
          return Object.fromEntries(Object.entries(value).map(([key, child]) => {
            const cleanKey = redactPhonePatterns(this.replaceKnown(key));
            if (isPreservedSeatKey(key)) return [cleanKey, scrub(child, depth + 1)];
            const childStr = typeof child === 'string' || typeof child === 'number' ? String(child) : '';
            if (childStr && (isMobilePhone(childStr) || this.replaceKnown(childStr) === PHONE)) {
              return [cleanKey, PHONE];
            }
            const kind = keyKind(key);
            return [cleanKey, kind || scrub(child, depth + 1)];
          }));
        }
        return value;
      };
      return JSON.stringify(scrub(parsed), null, 2);
    } catch {
      return JSON.stringify({ omitted: 'JSON 无法安全解析，原文未保存', value: HIDDEN });
    }
  }

  discoverJavaScript(source) {
    const ast = parseJavaScript(source);
    if (!ast) return null;
    const rememberNode = (node) => {
      if (!node) return;
      simple(node, {
        Literal: (literal) => this.remember(literal.value),
        TemplateElement: (literal) => this.remember(literal.value.cooked),
      });
    };
    simple(ast, {
      VariableDeclarator: (node) => { if (keyKind(memberName(node.id)) && isDataExpression(node.init)) rememberNode(node.init); },
      AssignmentExpression: (node) => { if (keyKind(memberName(node.left)) && isDataExpression(node.right)) rememberNode(node.right); },
      Property: (node) => { if (keyKind(memberName(node.key)) && isDataExpression(node.value)) rememberNode(node.value); },
      PropertyDefinition: (node) => { if (keyKind(memberName(node.key)) && isDataExpression(node.value)) rememberNode(node.value); },
      AssignmentPattern: (node) => { if (keyKind(memberName(node.left)) && isDataExpression(node.right)) rememberNode(node.right); },
      CallExpression: (node) => { const entry = sensitiveCall(node); if (entry) rememberNode(entry.value); },
      Literal: (node) => this.discoverText(node.value),
      TemplateElement: (node) => this.discoverText(node.value.cooked),
    });
    for (const comment of ast.recordedComments) this.discoverText(comment.value);
    return ast;
  }

  javascript(source) {
    const ast = this.discoverJavaScript(source);
    if (!ast) return `// JavaScript 无法安全解析，原文未保存。\n// ${HIDDEN}\n`;
    const ranges = [];
    const resolveKind = (kind, node) => {
      if (kind !== HIDDEN || node?.type !== 'Literal') return kind;
      const val = String(node.value ?? '');
      return isMobilePhone(val) || this.replaceKnown(val) === PHONE ? PHONE : kind;
    };
    const hide = (node, kind) => { if (isDataExpression(node)) ranges.push([node.start, node.end, JSON.stringify(resolveKind(kind, node))]); };
    simple(ast, {
      VariableDeclarator: (node) => { const kind = keyKind(memberName(node.id)); if (kind) hide(node.init, kind); },
      AssignmentExpression: (node) => { const kind = keyKind(memberName(node.left)); if (kind) hide(node.right, kind); },
      Property: (node) => { const kind = keyKind(memberName(node.key)); if (kind) hide(node.value, kind); },
      PropertyDefinition: (node) => { const kind = keyKind(memberName(node.key)); if (kind) hide(node.value, kind); },
      AssignmentPattern: (node) => { const kind = keyKind(memberName(node.left)); if (kind) hide(node.right, kind); },
      CallExpression: (node) => { const entry = sensitiveCall(node); if (entry) hide(entry.value, entry.kind); },
      Literal: (node) => {
        if (typeof node.value === 'number' && isMobilePhone(String(node.value))) {
          ranges.push([node.start, node.end, JSON.stringify(PHONE)]);
          return;
        }
        if (typeof node.value !== 'string') return;
        const redacted = this.text(node.value);
        if (redacted !== node.value) ranges.push([node.start, node.end, JSON.stringify(redacted)]);
      },
      TemplateLiteral: (node) => {
        // 动态模板可能插入身份或会话内容，保守隐藏整个模板值。
        const literal = node.quasis.map((item) => item.value.cooked ?? '').join('');
        const redacted = this.text(literal, { assignments: false });
        if (node.expressions.length || redacted !== literal) ranges.push([node.start, node.end, JSON.stringify(HIDDEN)]);
      },
    });
    for (const comment of ast.recordedComments) {
      const redacted = this.text(comment.value);
      if (redacted !== comment.value) ranges.push([comment.start, comment.end, comment.type === 'Line' ? `//${redacted}` : `/*${redacted}*/`]);
    }
    ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
    let end = 0;
    let output = '';
    for (const [start, finish, replacement] of ranges) {
      if (start < end) continue;
      output += source.slice(end, start) + replacement;
      end = finish;
    }
    return redactPhonePatterns(this.replaceKnown(output + source.slice(end)));
  }

  discoverHtml(source) {
    const $ = load(source);
    $('meta').each((_, element) => {
      const node = $(element);
      if (keyKind(node.attr('name') || node.attr('property'))) this.remember(node.attr('content'));
      if (/cookie/i.test(node.attr('http-equiv') || '')) this.cookieHeader(node.attr('content') || '', true);
    });
    $('input, textarea, select, option').each((_, element) => {
      const node = $(element);
      const fieldName = node.attr('name') || node.attr('id') || '';
      if (isPreservedSeatKey(fieldName)) return;
      const value = node.attr('value');
      if (isMobilePhone(value)) this.registerPhone(value);
      else if (keyKind(fieldName) || (value?.length || 0) >= 8) this.remember(value);
      if (element.name === 'textarea') this.remember(node.text());
    });
    $('*').each((_, element) => {
      for (const [key, value] of Object.entries(element.attribs || {})) {
        if (isPreservedSeatKey(key)) continue;
        if (keyKind(key)) this.remember(value);
        else if (/^\s*[\[{]/.test(value)) {
          try { this.discoverJson(JSON.parse(value)); } catch { /* 导出时隐藏。 */ }
        }
      }
    });
    $('script:not([src])').each((_, element) => {
      const text = $(element).html() || '';
      if (/json/i.test($(element).attr('type') || '')) {
        try { this.discoverJson(JSON.parse(text)); } catch { /* 导出时隐藏。 */ }
      } else this.discoverJavaScript(text);
    });
    $('*').contents().each((_, node) => {
      if (['text', 'comment'].includes(node.type) && !['script', 'style'].includes(node.parent?.name)) this.discoverText(node.data);
    });
    return $;
  }

  html(source, baseUrl = 'http://jiaowu.tjutcm.edu.cn/jsxsd/') {
    try {
      const $ = this.discoverHtml(source);
      $('meta').each((_, element) => {
        const node = $(element);
        const kind = keyKind(node.attr('name') || node.attr('property'));
        if (kind) node.attr('content', kind);
      });
      $('input, textarea, select, option').each((_, element) => {
        const node = $(element);
        const fieldName = node.attr('name') || node.attr('id') || '';
        if (isPreservedSeatKey(fieldName)) {
          const val = node.attr('value');
          if (val !== undefined) node.attr('value', this.text(val));
          return;
        }
        const val = node.attr('value') ?? '';
        const known = this.replaceKnown(val);
        const placeholder = isMobilePhone(val) || known === PHONE ? PHONE : (keyKind(fieldName) || HIDDEN);
        if (node.attr('value') !== undefined) node.attr('value', placeholder);
        if (element.name === 'textarea' || node.attr('contenteditable') !== undefined) node.text(placeholder);
      });
      $('[contenteditable]').text(HIDDEN);
      $('meta[http-equiv]').each((_, element) => {
        const node = $(element);
        if (/cookie|refresh/i.test(node.attr('http-equiv') || '')) node.attr('content', HIDDEN);
      });
      $('*').each((_, element) => {
        const node = $(element);
        for (const [key, value] of Object.entries(element.attribs || {})) {
          if (key === 'value') continue;
          if (isPreservedSeatKey(key)) node.attr(key, this.text(value));
          else if (keyKind(key)) node.attr(key, isMobilePhone(value) || this.replaceKnown(value) === PHONE ? PHONE : keyKind(key));
          else if (/^on/i.test(key)) node.attr(key, this.javascript(value));
          else if (/href|src|action|url|endpoint|redirect/i.test(key) && value && !/^data:/i.test(value)) {
            try { node.attr(key, this.url(new URL(value, baseUrl).href)); } catch { node.attr(key, HIDDEN); }
          }
          else if (key === 'style') node.attr(key, this.text(value).replace(/url\(\s*(["']?)(.*?)\1\s*\)/gi, (_, quote, url) => `url("${this.url(new URL(url, baseUrl).href)}")`));
          else node.attr(key, this.text(value));
        }
      });
      $('script:not([src])').each((_, element) => {
        const node = $(element);
        const text = node.html() || '';
        node.text(/json/i.test(node.attr('type') || '') ? this.json(text) : this.javascript(text));
      });
      $('*').contents().each((_, node) => {
        if (!['text', 'comment'].includes(node.type) || ['script', 'style'].includes(node.parent?.name)) return;
        node.data = this.text(node.data || '');
      });
      // 相对 href/src/action 同样隐藏查询值；解析基准只用于格式化，不代表访问。
      $('[href], [src], [action]').each((_, element) => {
        const node = $(element);
        for (const attribute of ['href', 'src', 'action']) {
          const value = node.attr(attribute);
          if (!value || !/[?#]/.test(value) || value.includes(HIDDEN)) continue;
          const absolute = new URL(value, baseUrl);
          node.attr(attribute, this.url(absolute.href));
        }
      });
      return this.text($.html(), { assignments: false });
    } catch {
      return `<html><body>HTML 无法安全解析，原文未保存。${HIDDEN}</body></html>`;
    }
  }
}
