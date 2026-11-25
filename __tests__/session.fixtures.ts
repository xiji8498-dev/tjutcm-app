import type { AccountCache, AccountCacheStore } from '@/storage/accountCache';
import type { LoginStore, SavedLogin } from '@/security/CredentialStore';
import type { Credentials } from '@/types/edu';
import { emptyAccountCache } from '@/storage/accountCache';
import { TERM } from './capture.fixtures';

export const TEST_SESSION = { accountId: 'synthetic-account', displayName: '合成同学' };
export const SAVED_LOGIN: SavedLogin = { session: TEST_SESSION, credentials: { account: TEST_SESSION.accountId, password: 'synthetic-test-secret' }, cookies: null };
export function memoryStores(login: SavedLogin | null = null, initialCache: AccountCache | null = null) {
  let saved = login, cache = initialCache;
  const bindings = new Map<string, Credentials>();
  const loginStore: LoginStore = {
    loadLogin: jest.fn(async () => saved),
    saveLogin: jest.fn(async (value) => { saved = value; }),
    signOut: jest.fn(async () => { saved = null; bindings.clear(); }),
    load: jest.fn(async (id) => bindings.get(id) ?? null),
    save: jest.fn(async (id, value) => { bindings.set(id, value); }),
    delete: jest.fn(async (id) => { bindings.delete(id); }),
  };
  const cacheStore: AccountCacheStore = {
    readAccount: jest.fn(async (id) => cache?.accountId === id ? cache : null),
    writeAccount: jest.fn(async (value) => { cache = JSON.parse(JSON.stringify(value)) as AccountCache; }),
    clearAccount: jest.fn(async () => { cache = null; }),
  };
  return { loginStore, cacheStore };
}
export function cachedAccount(): AccountCache {
  return { ...emptyAccountCache(TEST_SESSION.accountId), semesters: [TERM], semesterId: TERM.id,
    lastSyncAt: new Date().toISOString(), data: { [TERM.id]: {
      timetable: [{ id: 'cached-course', semesterId: TERM.id, name: '离线缓存课程', teacher: '合成教师', location: '合成教室', weekday: 1, startPeriod: 1, endPeriod: 2, weeks: [1, 2] }],
      exams: [], grades: [],
    } } };
}
