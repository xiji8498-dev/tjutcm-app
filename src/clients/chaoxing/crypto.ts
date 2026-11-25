import CryptoJS from 'crypto-js';

/**
 * 录制自 passport2-static.chaoxing.com/js/fanya/login.js 的默认 AES-128-CBC 传输密钥（16 字节）。
 * Key 与 IV 相同，均取该字符串的 UTF-8 字节，PKCS#7 填充，输出 Base64。
 */
export const DEFAULT_CHAOXING_TRANSFER_KEY = 'u2oh6Vu^HWe4_AES';

export function encryptByChaoxingAes(
  plainText: string,
  transferKey: string = DEFAULT_CHAOXING_TRANSFER_KEY,
): string {
  const key = CryptoJS.enc.Utf8.parse(transferKey);
  const encrypted = CryptoJS.AES.encrypt(plainText, key, {
    iv: key,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return CryptoJS.enc.Base64.stringify(encrypted.ciphertext);
}

/**
 * 从登录页引用的 login.js 文本中提取 16 字节 transferKey；
 * 若脚本不可达或格式变化则返回 null，由调用方回退到录制确认的默认密钥。
 */
export function extractTransferKey(scriptText: string): string | null {
  const match = scriptText.match(/transferKey\s*=\s*["']([A-Za-z0-9_^!@#$%&*.-]{16})["']/);
  return match ? match[1] : null;
}

/**
 * 将手机号打码为 138****0000 形式，避免在界面或会话状态中直接展示完整号码。
 */
export function maskChaoxingPhone(rawAccount: string): string {
  const normalized = rawAccount.trim().replace(/^\+?86[-\s]?/, '');
  if (/^1\d{10}$/.test(normalized)) {
    return `${normalized.slice(0, 3)}****${normalized.slice(7)}`;
  }
  if (normalized.length >= 5) {
    return `${normalized.slice(0, 2)}****${normalized.slice(-2)}`;
  }
  return '已绑定账号';
}
