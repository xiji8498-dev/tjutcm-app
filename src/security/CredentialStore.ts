import * as SecureStore from 'expo-secure-store';
import type { Credentials, EduSession } from '@/types/edu';

export interface CredentialStore {
  load(accountId: string): Promise<Credentials | null>;
  save(accountId: string, credentials: Credentials): Promise<void>;
  delete(accountId: string): Promise<void>;
}
export interface SavedLogin { credentials: Credentials; session: EduSession; cookies: string | null }
export interface LoginStore extends CredentialStore {
  loadLogin(): Promise<SavedLogin | null>;
  saveLogin(value: SavedLogin): Promise<void>;
  signOut(): Promise<void>;
}
const options = { keychainService: 'tjutcm-app.credentials', keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };
const key = (id: string) => `xicampus.${encodeURIComponent(id).replace(/%/g, '_')}`;
const validCredentials = (value: unknown): value is Credentials => !!value && typeof value === 'object'
  && 'account' in value && typeof value.account === 'string' && !!value.account
  && 'password' in value && typeof value.password === 'string' && !!value.password;

/** 仅用系统安全存储，不降级到文件或 Web localStorage。 */
export class SecureCredentialStore implements LoginStore {
  async load(accountId: string): Promise<Credentials | null> {
    const raw = await SecureStore.getItemAsync(key(accountId), options);
    if (!raw) return null;
    try { const value: unknown = JSON.parse(raw); return validCredentials(value) ? value : null; }
    catch { return null; }
  }
  async save(accountId: string, credentials: Credentials): Promise<void> {
    await SecureStore.setItemAsync(key(accountId), JSON.stringify(credentials), options);
  }
  async delete(accountId: string): Promise<void> { await SecureStore.deleteItemAsync(key(accountId), options); }
  async loadLogin(): Promise<SavedLogin | null> {
    if (await SecureStore.getItemAsync(key('signed-out'), options) === '1') return null;
    const raw = await SecureStore.getItemAsync(key('edu-login'), options);
    if (!raw) return null;
    try {
      const value = JSON.parse(raw) as SavedLogin;
      if (!validCredentials(value.credentials) || value.session?.accountId !== value.credentials.account
        || typeof value.session?.displayName !== 'string' || (value.cookies !== null && typeof value.cookies !== 'string')) return null;
      return value;
    } catch { return null; }
  }
  async saveLogin(value: SavedLogin): Promise<void> {
    await SecureStore.setItemAsync(key('edu-login'), JSON.stringify(value), options);
    await SecureStore.deleteItemAsync(key('signed-out'), options);
  }
  async signOut(): Promise<void> {
    // 先持久化退出标记，后续删除失败时冷启动也不能恢复旧账号。
    const marker = await SecureStore.setItemAsync(key('signed-out'), '1', options).then(() => true, () => false);
    const results = await Promise.allSettled([
      this.delete('edu-login'),
      this.delete('chaoxing'),
      this.delete('chaoxing-session'),
    ]);
    if (!marker || results.some((result) => result.status === 'rejected')) throw new Error('本机凭据未能全部清除，请重试。');
  }
}
