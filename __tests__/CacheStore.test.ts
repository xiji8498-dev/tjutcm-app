import * as FileSystem from 'expo-file-system/legacy';
import { FileCacheStore } from '@/storage/CacheStore';
import { cachedAccount, TEST_SESSION } from './session.fixtures';

jest.mock('expo-file-system/legacy', () => {
  const files = new Map<string, string>();
  return {
    documentDirectory: 'file:///synthetic/',
    getInfoAsync: jest.fn(async (path: string) => ({ exists: path.endsWith('/') || files.has(path), isDirectory: path.endsWith('/'), size: files.get(path)?.length ?? 0 })),
    makeDirectoryAsync: jest.fn(async () => {}),
    writeAsStringAsync: jest.fn(async (path: string, value: string) => { files.set(path, value); }),
    readAsStringAsync: jest.fn(async (path: string) => files.get(path)),
    readDirectoryAsync: jest.fn(async (path: string) => [...files.keys()].filter((key) => key.startsWith(path)).map((key) => key.slice(path.length))),
    deleteAsync: jest.fn(async (path: string) => { files.delete(path); }),
    moveAsync: jest.fn(async ({ from, to }: { from: string; to: string }) => {
      if (!files.has(from)) throw new Error('missing synthetic file');
      files.set(to, files.get(from)!); files.delete(from);
    }),
  };
});
it('缓存原子写入、跨实例读回、账号隔离、退出清空', async () => {
  const store = new FileCacheStore(), cache = cachedAccount();
  await store.writeAccount(cache);
  expect(FileSystem.moveAsync).toHaveBeenCalledWith(expect.objectContaining({ from: expect.stringMatching(/\.tmp$/), to: expect.stringMatching(/\.json\.\d{16}$/) }));
  expect(await new FileCacheStore().readAccount(TEST_SESSION.accountId)).toEqual(cache);
  expect(await store.readAccount('other-synthetic-account')).toBeNull();
  await store.clearAccount(TEST_SESSION.accountId); expect(await store.readAccount(TEST_SESSION.accountId)).toBeNull();
});
it('损坏缓存备份后作为无缓存，清除账号时连同备份删除', async () => {
  const store = new FileCacheStore(); await store.writeAccount(cachedAccount());
  jest.mocked(FileSystem.readAsStringAsync).mockResolvedValueOnce('{broken');
  expect(await store.readAccount(TEST_SESSION.accountId)).toBeNull();
  expect(FileSystem.moveAsync).toHaveBeenCalledWith(expect.objectContaining({ to: expect.stringMatching(/\.corrupt-/) }));
  await store.clearAccount(TEST_SESSION.accountId);
  expect(await FileSystem.readDirectoryAsync('file:///synthetic/academic-cache/')).toEqual([]);
});
it('写入失败保留旧文件，先前排队写入不能在清除后复活', async () => {
  const store = new FileCacheStore(), cache = cachedAccount(); await store.writeAccount(cache);
  jest.mocked(FileSystem.moveAsync).mockRejectedValueOnce(new Error('synthetic IO failure'));
  await expect(store.writeAccount({ ...cache, data: {} })).rejects.toThrow();
  expect(await store.readAccount(TEST_SESSION.accountId)).toEqual(cache);
  const pendingWrite = store.writeAccount(cache), clear = store.clearAccount(TEST_SESSION.accountId);
  await Promise.all([pendingWrite, clear]); expect(await store.readAccount(TEST_SESSION.accountId)).toBeNull();
});
