import * as SecureStore from 'expo-secure-store';
import { SecureCredentialStore } from '@/security/CredentialStore';
import { SAVED_LOGIN } from './session.fixtures';

jest.mock('expo-secure-store', () => {
  const values = new Map<string, string>();
  return {
    WHEN_UNLOCKED_THIS_DEVICE_ONLY: 'device-only',
    getItemAsync: jest.fn(async (key: string) => values.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => { values.set(key, value); }),
    deleteItemAsync: jest.fn(async (key: string) => { values.delete(key); }),
  };
});
it('安全存储可跨实例恢复，退出删除教务与学习通凭据；使用本机解锁可访问等级', async () => {
  const first = new SecureCredentialStore();
  await first.saveLogin(SAVED_LOGIN);
  await first.save('chaoxing', { account: '13800000000', password: 'synthetic-only' });
  const second = new SecureCredentialStore();
  expect(await second.loadLogin()).toEqual(SAVED_LOGIN);
  expect(await second.load('chaoxing')).toEqual({ account: '13800000000', password: 'synthetic-only' });
  expect(SecureStore.setItemAsync).toHaveBeenCalledWith('xicampus.edu-login', expect.any(String), expect.objectContaining({ keychainAccessible: 'device-only' }));
  await second.signOut();
  expect(await new SecureCredentialStore().loadLogin()).toBeNull(); expect(await second.load('chaoxing')).toBeNull();
});
it('退出标记先于删除，删除失败后仍不会恢复旧账号；新登录可解除标记', async () => {
  const store = new SecureCredentialStore();
  await store.saveLogin(SAVED_LOGIN);
  jest.mocked(SecureStore.deleteItemAsync).mockRejectedValueOnce(new Error('synthetic deletion failure'));
  await expect(store.signOut()).rejects.toThrow();
  expect(await store.loadLogin()).toBeNull();
  await store.saveLogin(SAVED_LOGIN); expect(await store.loadLogin()).toEqual(SAVED_LOGIN);
});
it('钥匙串坏数据不构成登录态', async () => {
  jest.mocked(SecureStore.getItemAsync).mockResolvedValueOnce(null).mockResolvedValueOnce('{broken');
  expect(await new SecureCredentialStore().loadLogin()).toBeNull();
});
