import { AuthError } from './AuthError';

/** 根据录制的 conwork.js / encodeInp 位运算重写；编码表必须从当前服务器脚本读取。 */
function quoted(source: string, start: number): { value: string; end: number } {
  const quote = source[start];
  if (quote !== '"' && quote !== "'") throw new AuthError('protocol');
  let value = '';
  for (let index = start + 1; index < source.length; index++) {
    let char = source[index];
    if (char === quote) return { value, end: index + 1 };
    if (char === '\\') {
      char = source[++index];
      const escapes: Record<string, string> = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f', v: '\v', '\\': '\\', "'": "'", '"': '"', '/': '/' };
      if (char in escapes) value += escapes[char];
      else if (char === 'x' || char === 'u') {
        const count = char === 'x' ? 2 : 4;
        const digits = source.slice(index + 1, index + 1 + count);
        if (!new RegExp(`^[0-9a-fA-F]{${count}}$`).test(digits)) throw new AuthError('protocol');
        value += String.fromCharCode(parseInt(digits, 16));
        index += count;
      } else throw new AuthError('protocol');
    } else value += char;
  }
  throw new AuthError('protocol');
}

function unpack(source: string): string {
  const candidates = source.matchAll(/\}\s*\(\s*(?=['"])/g);
  for (const candidate of candidates) {
    try {
      let position = candidate.index! + candidate[0].length;
      const payload = quoted(source, position);
      position = payload.end;
      const numbers = /^\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*/.exec(source.slice(position));
      if (!numbers) continue;
      const radix = Number(numbers[1]);
      const count = Number(numbers[2]);
      if (radix < 2 || radix > 62 || count < 1 || count > 1024) continue;
      position += numbers[0].length;
      const dictionary = quoted(source, position);
      if (!/^\s*\.split\(\s*(['"])\|\1\s*\)/.test(source.slice(dictionary.end))) continue;
      const words = dictionary.value.split('|');
      if (words.length !== count) continue;
      const token = (index: number): string => index < radix
        ? index > 35 ? String.fromCharCode(index + 29) : index.toString(36)
        : token(Math.floor(index / radix)) + token(index % radix);
      const mapping = new Map(words.map((word, index) => [token(index), word]));
      // 仅替换词典中的数据，不执行 eval、Function 或网站脚本。
      return payload.value.replace(/\b\w+\b/g, (word) => mapping.get(word) || word);
    } catch { /* 尝试下一个受限的打包数据片段。 */ }
  }
  throw new AuthError('protocol');
}

export function validateAlphabet(alphabet: string): void {
  if (alphabet.length !== 65 || new Set(alphabet).size !== 65 || !/^[\x21-\x7e]+$/.test(alphabet)) throw new AuthError('protocol');
}

export function extractEncodingAlphabet(script: string): string {
  if (script.length > 512 * 1024 || script.includes('<已隐藏>')) throw new AuthError('protocol');
  const source = /function\s+encodeInp\s*\(/.test(script) ? script : unpack(script);
  const compact = source.replace(/\s/g, '');
  for (const fragment of ['functionencodeInp(input)', 'input.charCodeAt(', 'enc1=chr1>>2', 'chr1&3', 'chr2>>4', 'chr2&15', 'chr3>>6', 'enc4=chr3&63', 'keyStr.charAt(']) {
    if (!compact.includes(fragment)) throw new AuthError('protocol');
  }
  const declaration = /\b(?:var|let|const)\s+keyStr\s*=\s*/.exec(source);
  if (!declaration) throw new AuthError('protocol');
  const alphabet = quoted(source, declaration.index + declaration[0].length).value;
  validateAlphabet(alphabet);
  return alphabet;
}

/** 与录制的 charCodeAt/位运算保持一致，不擅自改成 UTF-8、MD5 或 RSA。 */
export function encodeSchoolValue(value: string, alphabet: string): string {
  validateAlphabet(alphabet);
  let result = '';
  let index = 0;
  do {
    const a = value.charCodeAt(index++);
    const b = value.charCodeAt(index++);
    const c = value.charCodeAt(index++);
    const x = a >> 2;
    const y = ((a & 3) << 4) | (b >> 4);
    const z = Number.isNaN(b) ? 64 : ((b & 15) << 2) | (c >> 6);
    const w = Number.isNaN(b) || Number.isNaN(c) ? 64 : c & 63;
    result += alphabet.charAt(x) + alphabet.charAt(y) + alphabet.charAt(z) + alphabet.charAt(w);
  } while (index < value.length);
  return result;
}

export function bytesToBase64(bytes: Uint8Array): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let result = '';
  for (let index = 0; index < bytes.length; index += 3) {
    const a = bytes[index];
    const b = bytes[index + 1];
    const c = bytes[index + 2];
    result += alphabet[a >> 2] + alphabet[((a & 3) << 4) | ((b ?? 0) >> 4)]
      + (b === undefined ? '=' : alphabet[((b & 15) << 2) | ((c ?? 0) >> 6)])
      + (c === undefined ? '=' : alphabet[c & 63]);
  }
  return result;
}
