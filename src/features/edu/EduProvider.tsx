import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import { AppState, Platform } from 'react-native';
import type { ChaoxingClient } from '@/clients/ChaoxingClient';
import type { EduClient } from '@/clients/EduClient';
import { MockChaoxingClient } from '@/clients/MockChaoxingClient';
import { MockEduClient } from '@/clients/MockEduClient';
import { RealChaoxingClient } from '@/clients/RealChaoxingClient';
import { RealEduClient } from '@/clients/RealEduClient';
import { ChaoxingError } from '@/clients/chaoxing/ChaoxingError';
import { AuthError } from '@/clients/jiaowu/AuthError';
import { EduDataError } from '@/clients/jiaowu/EduDataError';
import { useMockClient } from '@/config';
import { defaultSyncConfiguration as configuration } from '@/config/syncConfiguration';
import { chaoxingDemoData } from '@/mock/chaoxingDemoData';
import { HttpReachabilityProbe, type ReachabilityProbe } from '@/network/ReachabilityProbe';
import { SecureCredentialStore, type LoginStore } from '@/security/CredentialStore';
import { FileCacheStore } from '@/storage/CacheStore';
import { defaultTimetableSettings, emptyAccountCache, type AccountCache, type AccountCacheStore, type AcademicData, type AcademicKind, type TimetableSettings } from '@/storage/accountCache';
import type { ChaoxingCacheData } from '@/types/chaoxing';
import type { Credentials, EduSession, LevelExam, Semester } from '@/types/edu';

/** 学习通自动同步最小间隔：30 分钟（DESIGN_V2 第四节）。 */
export const CHAOXING_MIN_SYNC_INTERVAL_MS = 30 * 60 * 1_000;

export function eduMessage(error: unknown): string {
  return error instanceof AuthError || error instanceof EduDataError ? error.message : '教务读取未完成，请重新尝试。（D06）';
}

export function chaoxingErrorMessage(error: unknown): string {
  return error instanceof ChaoxingError ? error.message : '学习通读取未完成，请稍后重试。';
}

function demoAccountCache(accountId: string): AccountCache {
  return {
    ...emptyAccountCache(accountId),
    chaoxing: {
      courses: JSON.parse(JSON.stringify(chaoxingDemoData.courses)),
      homework: JSON.parse(JSON.stringify(chaoxingDemoData.homework)),
      exams: JSON.parse(JSON.stringify(chaoxingDemoData.exams)),
      lastSyncAt: new Date().toISOString(),
    },
  };
}

function makeRealChaoxingClient(loginStore: LoginStore): RealChaoxingClient {
  return new RealChaoxingClient({
    loadCredentials: () => loginStore.load('chaoxing'),
  });
}

type Client = EduClient | RealEduClient;
interface EduState {
  client: Client; chaoxingClient: ChaoxingClient; isMock: boolean; session?: EduSession; semesters: Semester[]; semesterId: string;
  restoring: boolean; loading: boolean; syncing: boolean; message: string; revision: number;
  cache: AccountCache | null; chaoxingPhone: string | null; chaoxingData: ChaoxingCacheData | null;
  chaoxingSyncing: boolean; chaoxingMessage: string; settings: TimetableSettings;
  signedIn(session: EduSession): void; completeSignIn(session: EduSession, credentials: Credentials): Promise<void>;
  clear(): void; signOut(): Promise<void>; setMock(value: boolean): void;
  setSemesterId(value: string): void; refreshSemesters(): Promise<void>; cancelSemesters(): void;
  sync(manual?: boolean): Promise<void>; syncChaoxing(manual?: boolean): Promise<void>; notifyChaoxingScreenActive(): void; clearCache(): Promise<void>;
  cacheData(kind: AcademicKind, semesterId: string, data: NonNullable<AcademicData[AcademicKind]>): Promise<void>;
  cacheLevelExams(items: LevelExam[]): Promise<void>;
  saveSettings(value: TimetableSettings): Promise<void>;
  bindChaoxing(credentials: Credentials): Promise<void>; unbindChaoxing(): Promise<void>;
}
const Context = createContext<EduState | null>(null);
export function EduProvider({
  children,
  initialClient,
  initialChaoxingClient,
  initialMock = useMockClient,
  loginStore: providedLoginStore,
  cacheStore: providedCacheStore,
  probe: providedProbe,
  autoSync = true,
}: PropsWithChildren<{
  initialClient?: Client;
  initialChaoxingClient?: ChaoxingClient;
  initialMock?: boolean;
  loginStore?: LoginStore;
  cacheStore?: AccountCacheStore;
  probe?: ReachabilityProbe;
  autoSync?: boolean;
}>) {
  const [loginStore] = useState(() => providedLoginStore ?? new SecureCredentialStore());
  const [cacheStore] = useState(() => providedCacheStore ?? new FileCacheStore());
  const [probe] = useState(() => providedProbe ?? new HttpReachabilityProbe());
  const [isMock, setIsMock] = useState(initialMock);
  const [client, setClient] = useState<Client>(() => initialClient ?? (initialMock ? new MockEduClient() : new RealEduClient()));
  const [chaoxingClient, setChaoxingClient] = useState<ChaoxingClient>(
    () => initialChaoxingClient ?? (initialMock ? new MockChaoxingClient() : makeRealChaoxingClient(loginStore)),
  );
  const [session, setSession] = useState<EduSession | undefined>(() => initialMock ? { accountId: 'demo-student', displayName: '演示同学' } : undefined);
  const [restoring, setRestoring] = useState(!initialMock);
  const [semesters, setSemesters] = useState<Semester[]>([]), [semesterId, selectSemester] = useState('');
  const [cache, setCache] = useState<AccountCache | null>(() => initialMock ? demoAccountCache('demo-student') : null);
  const cacheRef = useRef<AccountCache | null>(cache);
  const [chaoxingPhone, setChaoxingPhone] = useState<string | null>(() => initialMock ? '13800000000' : null);
  const [chaoxingSyncing, setChaoxingSyncing] = useState(false);
  const [chaoxingMessage, setChaoxingMessage] = useState('');
  const [loading, setLoading] = useState(false), [syncing, setSyncing] = useState(false);
  const [message, setMessage] = useState(''), [revision, setRevision] = useState(0);
  const generation = useRef(0), semesterRequest = useRef(0);
  const activeSemester = useRef<AbortController | undefined>(undefined), activeSync = useRef<AbortController | undefined>(undefined);
  const activeChaoxingSync = useRef<AbortController | undefined>(undefined);
  const lastAutomaticAttempt = useRef(0), authBusy = useRef(false);
  const renderedGeneration = generation.current;
  // 安全存储写入与退出删除串行：在途保存不能覆盖退出标记。
  const secureQueue = useRef<Promise<unknown>>(Promise.resolve());
  function secureWork<T>(work: () => Promise<T>): Promise<T> {
    const next = secureQueue.current.then(work); secureQueue.current = next.catch(() => {}); return next;
  }

  function displayCache(value: AccountCache | null) {
    cacheRef.current = value; setCache(value);
    setSemesters(value?.semesters ?? []); selectSemester(value?.semesterId ?? '');
  }
  async function persistCache(value: AccountCache, current = generation.current) {
    if (current !== generation.current) return;
    // 更新内存不等待磁盘；IO 失败向调用者报告，保留旧磁盘文件。
    displayCache(value);
    if (!isMock) await cacheStore.writeAccount(value);
  }
  const abortSemesters = useCallback(() => {
    activeSemester.current?.abort(); activeSemester.current = undefined;
  }, []);
  function clear() {
    generation.current++; semesterRequest.current++;
    abortSemesters();
    activeSync.current?.abort(); activeSync.current = undefined;
    activeChaoxingSync.current?.abort(); activeChaoxingSync.current = undefined;
    setSession(undefined); displayCache(null); setChaoxingPhone(null);
    setMessage(''); setChaoxingMessage('');
    setLoading(false); setSyncing(false); setChaoxingSyncing(false);
    setRevision((value) => value + 1);
  }
  function cancelSemesters() {
    abortSemesters(); semesterRequest.current++; setLoading(false); setMessage('已取消学期读取，可稍后重试。');
  }
  function signedIn(value: EduSession) { clear(); displayCache(emptyAccountCache(value.accountId)); setSession(value); }
  function setMock(value: boolean) {
    if (value === isMock) return;
    clear();
    void client.logout().catch(() => {});
    void chaoxingClient.logout().catch(() => {});
    setIsMock(value);
    setClient(value ? new MockEduClient() : new RealEduClient());
    setChaoxingClient(initialChaoxingClient ?? (value ? new MockChaoxingClient() : makeRealChaoxingClient(loginStore)));
    if (value) {
      const demo = { accountId: 'demo-student', displayName: '演示同学' };
      displayCache(demoAccountCache(demo.accountId));
      setChaoxingPhone('13800000000');
      setSession(demo);
    }
  }
  function setSemesterId(value: string) {
    selectSemester(value);
    const previous = cacheRef.current;
    if (previous) void persistCache({ ...previous, semesterId: value }).catch(() => setMessage('学期选择未能保存，请重试。'));
  }
  const refreshSemesters = useCallback(async () => {
    if (!session || activeSemester.current || activeSync.current) return;
    const current = generation.current, request = ++semesterRequest.current;
    const controller = new AbortController(); activeSemester.current = controller;
    setLoading(true); setMessage('');
    try {
      const values = await client.getSemesters(controller.signal);
      if (current !== generation.current || request !== semesterRequest.current) return;
      const previous = cacheRef.current ?? emptyAccountCache(session.accountId);
      const selected = values.some((s) => s.id === previous.semesterId) ? previous.semesterId : (values.find((s) => s.current) ?? values[0])?.id ?? '';
      await persistCache({ ...previous, semesters: values, semesterId: selected }, current);
    } catch (error) {
      if (current === generation.current && request === semesterRequest.current) setMessage(eduMessage(error));
    } finally {
      if (current === generation.current && request === semesterRequest.current) { activeSemester.current = undefined; setLoading(false); }
    }
  // persistCache reads mutable cacheRef and the fixed store; avoid refetch on every cache update.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, session, cacheStore, isMock]);

  async function synchronize(target: EduSession, manual = true, justLoggedIn = false) {
    if (activeSync.current) return;
    const previous = cacheRef.current ?? emptyAccountCache(target.accountId);
    const now = Date.now();
    if (!manual) {
      if (previous.lastSyncAt && now - Date.parse(previous.lastSyncAt) < configuration.minSyncIntervalSeconds * 1000) return;
      if (now - lastAutomaticAttempt.current < 10000) return;
      lastAutomaticAttempt.current = now;
    }
    const current = generation.current, controller = new AbortController(); activeSync.current = controller;
    abortSemesters(); semesterRequest.current++; setLoading(false); setSyncing(true); setMessage('');
    try {
      if (!isMock && !justLoggedIn && !await probe.isReachable()) throw new AuthError('network');
      if (current !== generation.current || controller.signal.aborted) return;
      // 学期读取复用已有的认证、超时和校验；离线时不清除任何缓存。
      const values = await client.getSemesters(controller.signal);
      const id = values.some((s) => s.id === previous.semesterId) ? previous.semesterId : (values.find((s) => s.current) ?? values[0])?.id;
      if (!id) throw new EduDataError('semester');
      const [timetable, exams, grades, levelExamOutcome] = await Promise.all([
        client.getTimetable(id, controller.signal),
        client.getExams(id, controller.signal),
        client.getGrades(id, controller.signal),
        client.getLevelExams(controller.signal).then((items) => ({ ok: true as const, items }), (error) => ({ ok: false as const, error })),
      ]);
      if (!levelExamOutcome.ok && levelExamOutcome.error instanceof EduDataError && levelExamOutcome.error.code === 'expired') {
        throw levelExamOutcome.error;
      }
      if (current !== generation.current || controller.signal.aborted) return;
      const latest = cacheRef.current ?? previous;
      const nextLevelExams = levelExamOutcome.ok ? levelExamOutcome.items : latest.levelExams;
      await persistCache({
        ...latest, semesters: values, semesterId: id,
        data: { ...latest.data, [id]: { timetable, exams, grades } },
        ...(nextLevelExams !== undefined ? { levelExams: nextLevelExams } : {}),
        lastSyncAt: new Date().toISOString(),
      }, current);
      if (current !== generation.current) return;
      if (!isMock && client instanceof RealEduClient) await secureWork(async () => {
        if (current !== generation.current) return;
        const saved = await loginStore.loadLogin();
        if (saved && current === generation.current) await loginStore.saveLogin({ ...saved, cookies: client.exportSessionCookies() });
      });
      if (current === generation.current) setMessage('同步完成');
    } catch (error) {
      controller.abort();
      if (current === generation.current) setMessage(`${eduMessage(error)} 已保留本地缓存。`);
    } finally {
      if (current === generation.current) { activeSync.current = undefined; setSyncing(false); }
    }
  }

  async function synchronizeChaoxing(manual = true, activePhone = chaoxingPhone) {
    if (!session || !activePhone || activeChaoxingSync.current) return;
    const previous = cacheRef.current ?? emptyAccountCache(session.accountId);
    const lastSyncAt = previous.chaoxing?.lastSyncAt;
    if (!manual && lastSyncAt && Date.now() - Date.parse(lastSyncAt) < CHAOXING_MIN_SYNC_INTERVAL_MS) {
      return;
    }

    const current = generation.current;
    const controller = new AbortController();
    activeChaoxingSync.current = controller;
    setChaoxingSyncing(true);
    setChaoxingMessage('');
    try {
      const snapshot = await chaoxingClient.fetchSnapshot(controller.signal);
      if (current !== generation.current || controller.signal.aborted) return;
      const latest = cacheRef.current ?? previous;
      const nextChaoxing: ChaoxingCacheData = {
        courses: snapshot.courses,
        homework: snapshot.homework,
        exams: snapshot.exams,
        lastSyncAt: new Date().toISOString(),
        ...(snapshot.partialCourseErrors.length > 0
          ? { partialCourseErrors: snapshot.partialCourseErrors }
          : {}),
      };
      await persistCache({ ...latest, chaoxing: nextChaoxing }, current);
      if (current !== generation.current) return;
      if (!isMock && chaoxingClient instanceof RealChaoxingClient) {
        const refreshedCookies = chaoxingClient.exportCookies();
        if (refreshedCookies) {
          await secureWork(async () => {
            if (current === generation.current) {
              await loginStore.save('chaoxing-session', { account: 'chaoxing-cookies', password: refreshedCookies });
            }
          });
        }
      }
      if (current !== generation.current) return;
      if (snapshot.partialCourseErrors.length > 0) {
        setChaoxingMessage(`已同步，部分课程读取失败：${snapshot.partialCourseErrors.join('、')}。`);
      } else {
        setChaoxingMessage('');
      }
    } catch (error) {
      controller.abort();
      if (current !== generation.current) return;
      if (error instanceof ChaoxingError && error.reason === 'aborted') return;
      const hasCachedData = !!cacheRef.current?.chaoxing?.lastSyncAt;
      setChaoxingMessage(
        hasCachedData
          ? `${chaoxingErrorMessage(error)} 当前显示本地缓存。`
          : chaoxingErrorMessage(error),
      );
    } finally {
      if (current === generation.current && activeChaoxingSync.current === controller) {
        activeChaoxingSync.current = undefined;
        setChaoxingSyncing(false);
      }
    }
  }

  async function completeSignIn(value: EduSession, credentials: Credentials) {
    if (authBusy.current) return;
    authBusy.current = true;
    const current = ++generation.current;
    try {
      await secureWork(() => loginStore.saveLogin({ session: value, credentials, cookies: client instanceof RealEduClient ? client.exportSessionCookies() : null }));
      if (current !== generation.current) return;
      const stored = await cacheStore.readAccount(value.accountId).catch(() => null);
      if (current !== generation.current) return;
      displayCache(stored ?? emptyAccountCache(value.accountId));
      await synchronize(value, true, true);
      if (current === generation.current) setSession(value);
    } catch {
      await client.logout();
      throw new AuthError('protocol');
    } finally { authBusy.current = false; }
  }
  async function signOut() {
    authBusy.current = true;
    const accountId = session?.accountId ?? cacheRef.current?.accountId;
    clear();
    if (isMock) {
      setIsMock(false);
      setClient(new RealEduClient());
      setChaoxingClient(initialChaoxingClient ?? makeRealChaoxingClient(loginStore));
    }
    const results = await Promise.allSettled([
      client.logout(),
      chaoxingClient.logout(),
      isMock ? Promise.resolve() : secureWork(() => loginStore.signOut()),
      !isMock && accountId ? cacheStore.clearAccount(accountId) : Promise.resolve(),
    ]);
    authBusy.current = false;
    if (results.some((r) => r.status === 'rejected')) setMessage('部分本机数据未能清除，请重试退出或重新打开应用检查。');
  }
  async function clearCache() {
    if (!session) return;
    generation.current++;
    abortSemesters();
    activeSync.current?.abort(); activeSync.current = undefined;
    activeChaoxingSync.current?.abort(); activeChaoxingSync.current = undefined;
    setLoading(false); setSyncing(false); setChaoxingSyncing(false); setChaoxingMessage('');
    setRevision((value) => value + 1);
    displayCache(isMock ? demoAccountCache(session.accountId) : emptyAccountCache(session.accountId));
    try { if (!isMock) await cacheStore.clearAccount(session.accountId); setMessage('本地缓存已清除。'); }
    catch { setMessage('本地缓存未能清除，请重试。'); }
  }
  async function cacheData(kind: AcademicKind, term: string, data: NonNullable<AcademicData[AcademicKind]>) {
    if (renderedGeneration !== generation.current) return;
    const previous = cacheRef.current;
    if (!previous) return;
    await persistCache({ ...previous, data: { ...previous.data, [term]: { ...previous.data[term], [kind]: data } } });
  }
  async function cacheLevelExams(items: LevelExam[]) {
    if (renderedGeneration !== generation.current) return;
    const previous = cacheRef.current;
    if (!previous) return;
    await persistCache({ ...previous, levelExams: items });
  }
  async function saveSettings(value: TimetableSettings) {
    const previous = cacheRef.current;
    if (!previous?.semesterId) return;
    await persistCache({ ...previous, settings: { ...previous.settings, [previous.semesterId]: value } });
  }

  async function bindChaoxing(credentials: Credentials) {
    const current = generation.current;
    if (!session) return;
    // 先调用真实登录验证账号密码，验证成功才写入系统钥匙串。
    try {
      await chaoxingClient.login(credentials);
    } catch (error) {
      throw new Error(chaoxingErrorMessage(error));
    }
    if (current !== generation.current) return;

    if (!isMock) {
      try {
        await secureWork(async () => {
          if (current !== generation.current) return;
          await loginStore.save('chaoxing', credentials);
          if (chaoxingClient instanceof RealChaoxingClient) {
            const cookies = chaoxingClient.exportCookies();
            if (cookies) {
              await loginStore.save('chaoxing-session', { account: 'chaoxing-cookies', password: cookies });
            }
          }
        });
      } catch {
        await chaoxingClient.logout().catch(() => {});
        throw new Error('学习通账号已通过验证，但未能保存到系统钥匙串，请重试。');
      }
    }

    if (current === generation.current) {
      setChaoxingPhone(credentials.account);
      setChaoxingMessage('');
      if (autoSync) {
        void synchronizeChaoxing(true, credentials.account);
      }
    }
  }

  async function unbindChaoxing() {
    const current = generation.current;
    activeChaoxingSync.current?.abort();
    activeChaoxingSync.current = undefined;
    setChaoxingSyncing(false);
    setChaoxingMessage('');
    try {
      await chaoxingClient.logout();
      if (!isMock) {
        await secureWork(async () => {
          await Promise.all([
            loginStore.delete('chaoxing'),
            loginStore.delete('chaoxing-session'),
          ]);
        });
      }
      if (current === generation.current) {
        setChaoxingPhone(null);
        const previous = cacheRef.current;
        if (previous?.chaoxing) {
          const nextCache: AccountCache = { ...previous };
          delete nextCache.chaoxing;
          await persistCache(nextCache, current).catch(() => {});
        }
      }
    } catch {
      throw new Error('学习通账号未能解绑，请重试。');
    }
  }

  useEffect(() => {
    if (initialMock) return;
    let active = true;
    const current = generation.current;
    void (async () => {
      try {
        const saved = await loginStore.loadLogin();
        if (!active || current !== generation.current || !saved) return;
        const [storedCache, binding, chaoxingCookies] = await Promise.all([
          cacheStore.readAccount(saved.session.accountId).catch(() => null),
          loginStore.load('chaoxing').catch(() => null),
          loginStore.load('chaoxing-session').catch(() => null),
        ]);
        if (!active || current !== generation.current) return;
        if (client instanceof RealEduClient) client.restoreSessionCookies(saved.cookies);
        if (chaoxingClient instanceof RealChaoxingClient && chaoxingCookies?.password) {
          chaoxingClient.restoreCookies(chaoxingCookies.password);
        }
        displayCache(storedCache ?? emptyAccountCache(saved.session.accountId));
        setChaoxingPhone(binding?.account ?? null);
        setSession(saved.session);
      } catch {
        if (active) setMessage(Platform.OS === 'web' ? '浏览器仅供预览，请在 Expo Go 或 iOS 模拟器中登录。' : '无法读取系统钥匙串，请解锁设备后重试登录。');
      } finally {
        if (active) setRestoring(false);
      }
    })();
    return () => { active = false; };
  // Bootstrap must run once, never on a client mode change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loginStore, cacheStore]);
  useEffect(() => {
    if (!session || restoring) return;
    // 本地演示和原有注入客户端仍沿用按需学期读取；真实恢复先展示缓存。
    if (isMock || !autoSync) {
      if (!cacheRef.current?.semesters.length) void refreshSemesters();
      return;
    }
    const startup = setTimeout(() => { void synchronize(session, false); }, 3000);
    const interval = setInterval(() => { if (AppState.currentState === 'active') void synchronize(session, false); }, configuration.networkPollSeconds * 1000);
    const foreground = AppState.addEventListener('change', (value) => { if (value === 'active') void synchronize(session, false); });
    return () => { clearTimeout(startup); clearInterval(interval); foreground.remove(); };
  // synchronize uses refs for cache/locks; do not reset the startup timer on each cache write.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, client, restoring, isMock, autoSync, refreshSemesters]);
  useEffect(() => () => {
    generation.current++;
    abortSemesters();
    activeSync.current?.abort();
    activeChaoxingSync.current?.abort();
    void client.logout().catch(() => {});
    void chaoxingClient.logout().catch(() => {});
  }, [client, chaoxingClient, abortSemesters]);
  const semester = semesters.find((s) => s.id === semesterId);
  const settings = cache?.settings[semesterId] ?? { ...defaultTimetableSettings, startDate: semester?.startDate ?? null };
  const chaoxingData = cache?.chaoxing ?? null;
  return <Context.Provider value={{
    client, chaoxingClient, isMock, session, restoring, semesters, semesterId, cache, settings,
    chaoxingPhone, chaoxingData, chaoxingSyncing, chaoxingMessage,
    loading, syncing, message, revision, signedIn, completeSignIn, clear, signOut, setMock, setSemesterId, refreshSemesters, cancelSemesters,
    sync: async (manual = true) => { if (session) await synchronize(session, manual); },
    syncChaoxing: async (manual = true) => { await synchronizeChaoxing(manual); },
    notifyChaoxingScreenActive: () => { if (autoSync) void synchronizeChaoxing(false); },
    clearCache, cacheData, cacheLevelExams, saveSettings, bindChaoxing, unbindChaoxing,
  }}>{children}</Context.Provider>;
}
export function useEdu(): EduState {
  const state = useContext(Context);
  if (!state) throw new Error('EduProvider is required');
  return state;
}
