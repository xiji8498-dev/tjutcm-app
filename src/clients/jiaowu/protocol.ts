import { DomUtils, parseDocument } from 'htmlparser2';
import type { EduSession } from '@/types/edu';
import { AuthError } from './AuthError';

export const JIAOWU_BASE = 'http://jiaowu.tjutcm.edu.cn/jsxsd/';
export const LOGIN_PATH = '/jsxsd/xk/LoginToXk';
export const HOME_PATH = '/jsxsd/framework/xsMain.jsp';

export function schoolUrl(value: string, base = JIAOWU_BASE): URL {
  let url: URL;
  try { url = new URL(value, base); } catch { throw new AuthError('protocol'); }
  if (url.origin !== new URL(JIAOWU_BASE).origin || !url.pathname.startsWith('/jsxsd/') || url.username || url.password) throw new AuthError('protocol');
  return url;
}

export function parseLoginPage(html: string): { action: string; script: string; captcha: string } {
  const document = parseDocument(html);
  const form = DomUtils.getElementsByTagName('form', document.children, true).find((item) => item.attribs.id === 'Form1');
  if (!form || (form.attribs.method || '').toLowerCase() !== 'post') throw new AuthError('protocol');
  const action = schoolUrl(form.attribs.action || '');
  if (action.pathname !== LOGIN_PATH || action.search) throw new AuthError('protocol');
  const inputs = DomUtils.getElementsByTagName('input', form.children, true);
  if (!inputs.some((item) => item.attribs.name === 'encoded') || !inputs.some((item) => item.attribs.name === 'RANDOMCODE')
    || !inputs.some((item) => item.attribs.id === 'userPassword' && item.attribs.type?.toLowerCase() === 'password')) throw new AuthError('protocol');
  const script = DomUtils.getElementsByTagName('script', document.children, true)
    .map((item) => item.attribs.src).filter(Boolean).map((src) => schoolUrl(src)).find((url) => url.pathname === '/jsxsd/js/conwork.js');
  const image = DomUtils.getElementsByTagName('img', form.children, true).find((item) => item.attribs.id === 'SafeCodeImg');
  if (!script || !image?.attribs.src) throw new AuthError('protocol');
  const captcha = schoolUrl(image.attribs.src);
  if (captcha.pathname !== '/jsxsd/verifycode.servlet') throw new AuthError('protocol');
  return { action: action.href, script: script.href, captcha: captcha.href };
}

export function parseLoggedInSession(html: string, accountId: string): EduSession {
  const document = parseDocument(html);
  if (DomUtils.getElementsByTagName('input', document.children, true).some((item) => item.attribs.type?.toLowerCase() === 'password' && item.attribs.id === 'userPassword')) throw new AuthError('credentials');
  const element = DomUtils.getElementById('Top1_divLoginName', document.children, true);
  const text = element ? DomUtils.textContent(element).trim() : '';
  const match = /^(.*?)\s*[（(]([^()（）]+)[）)]\s*$/.exec(text);
  if (!match) throw new AuthError('protocol');
  if (match[2].trim() !== accountId) throw new AuthError('identity');
  const displayName = match[1].trim();
  if (!displayName || displayName.length > 80 || /[<>]/.test(displayName)) throw new AuthError('protocol');
  return { accountId, displayName };
}
