import { load } from 'cheerio';
import { parse } from 'acorn';
import { simple } from 'acorn-walk';

export const HIDDEN = '<已隐藏>';
export const STUDENT = '<学号>';
export const NAME = '<姓名>';

export function isSchoolUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol)
      && (url.hostname === 'tjutcm.edu.cn' || url.hostname.endsWith('.tjutcm.edu.cn'));
  } catch {
    return false;
  }
}

const keyKind = (key) => {
  const normalized = String(key).toLowerCase().replace(/[-_.\s]/g, '');
  if (/^(xh|studentid|studentno|stuid|stuno|学号)$/.test(normalized)) return STUDENT;
  if (/^(xm|realname|studentname|姓名)$/.test(normalized)) return NAME;
  if (/pass(word|wd|code)?|pwd|mima|secret|token|ticket|session|authorization|credential|csrf|xsrf|nonce|captcha|verifycode|validatecode|vcode|checkcode|randomcode|authcode|imagecode|execution|密码|口令|验证码|令牌|会话/i.test(normalized)
    || /^(mm|yzm|code|lt|sid|auth|authorization|cookie|setcookie|username|account|useraccount)$/.test(normalized)) return HIDDEN;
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

/** 所有原始身份和动态秘密仅存在此实例内存中，不序列化该实例。 */
export class Redactor {
  constructor({ studentId, name }) {
    this.identities = [[String(studentId), STUDENT], [String(name), NAME]];
    this.secrets = new Set();
    this.replacements = null;
  }

  remember(value) {
    if (typeof value !== 'string' && typeof value !== 'number') return;
    const text = String(value);
    if (!text || [HIDDEN, STUDENT, NAME].includes(text)) return;
    if (this.identities.some(([identity]) => identity === text)) return;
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
    let text = this.replaceKnown(value);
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
      let path;
      try { path = decodeURIComponent(url.pathname); } catch { path = url.pathname; }
      path = this.replaceKnown(path)
        .replace(/(;[^=/;]+)=([^/;]*)/g, `$1=${HIDDEN}`)
        .replace(/\b(?:[a-f0-9]{24,}|[A-Za-z0-9_-]{40,})\b/gi, HIDDEN)
        .replace(/eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g, HIDDEN);
      const query = [...url.searchParams].map(([key, value]) => {
        const known = this.replaceKnown(value);
        const identity = [STUDENT, NAME].includes(known) ? known : [STUDENT, NAME].includes(keyKind(key)) ? keyKind(key) : HIDDEN;
        return `${this.replaceKnown(key)}=${identity}`;
      }).join('&');
      // username/password 和 fragment 均不输出；保留协议、主机、路径与参数名。
      return `${url.protocol}//${url.host}${path}${query ? `?${query}` : ''}${url.hash ? `#${HIDDEN}` : ''}`;
    } catch {
      return HIDDEN;
    }
  }

  learnRequestBody(body, contentType = '') {
    if (!body) return [];
    const fields = new Set();
    const visit = (value, path = '') => {
      if (value && typeof value === 'object') {
        for (const [key, child] of Object.entries(value)) visit(child, path ? `${path}.${key}` : key);
      } else {
        if (path) fields.add(path);
        // 表单值没有导出用途，全部作为待屏蔽值学习，包含未知字段中的加密密码。
        if (keyKind(path.split('.').at(-1)) || String(value ?? '').length >= 8) this.remember(value);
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
          if (start >= 0) this.remember(part.slice(start + 4).replace(/\r\n$/, ''));
        }
      }
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      for (const [key, value] of new URLSearchParams(body)) {
        fields.add(key);
        if (keyKind(key) || value.length >= 8) this.remember(value);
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
      for (const [key, item] of url.searchParams) if (keyKind(key) || item.length >= 8) this.remember(item);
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
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      if (keyKind(key)) {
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
        if (typeof value === 'number' && this.identities.some(([identity]) => identity === String(value))) return STUDENT;
        if (typeof value === 'number' && this.secrets.has(String(value))) return HIDDEN;
        if (Array.isArray(value)) return value.map((item) => scrub(item, depth + 1));
        if (value && typeof value === 'object') {
          return Object.fromEntries(Object.entries(value).map(([key, child]) => [
            this.replaceKnown(key), keyKind(key) || scrub(child, depth + 1),
          ]));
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
    const hide = (node, kind) => { if (isDataExpression(node)) ranges.push([node.start, node.end, JSON.stringify(kind)]); };
    simple(ast, {
      VariableDeclarator: (node) => { const kind = keyKind(memberName(node.id)); if (kind) hide(node.init, kind); },
      AssignmentExpression: (node) => { const kind = keyKind(memberName(node.left)); if (kind) hide(node.right, kind); },
      Property: (node) => { const kind = keyKind(memberName(node.key)); if (kind) hide(node.value, kind); },
      PropertyDefinition: (node) => { const kind = keyKind(memberName(node.key)); if (kind) hide(node.value, kind); },
      AssignmentPattern: (node) => { const kind = keyKind(memberName(node.left)); if (kind) hide(node.right, kind); },
      CallExpression: (node) => { const entry = sensitiveCall(node); if (entry) hide(entry.value, entry.kind); },
      Literal: (node) => {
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
    return this.text(output + source.slice(end), { assignments: false });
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
      const value = node.attr('value');
      if (keyKind(node.attr('name') || node.attr('id')) || (value?.length || 0) >= 8) this.remember(value);
      if (element.name === 'textarea') this.remember(node.text());
    });
    $('*').each((_, element) => {
      for (const [key, value] of Object.entries(element.attribs || {})) {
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
        const placeholder = keyKind(node.attr('name') || node.attr('id')) || HIDDEN;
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
          if (keyKind(key)) node.attr(key, HIDDEN);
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
