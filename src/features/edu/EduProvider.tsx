import { createContext, useCallback, useContext, useEffect, useRef, useState, type PropsWithChildren } from 'react';
import type { EduClient } from '@/clients/EduClient';
import { MockEduClient } from '@/clients/MockEduClient';
import { RealEduClient } from '@/clients/RealEduClient';
import { AuthError } from '@/clients/jiaowu/AuthError';
import { EduDataError } from '@/clients/jiaowu/EduDataError';
import { useMockClient } from '@/config';
import type { EduSession, Semester } from '@/types/edu';

export function eduMessage(error: unknown): string {
  return error instanceof AuthError || error instanceof EduDataError ? error.message : '教务读取未完成，请重新尝试。（D06）';
}
type Client = EduClient | RealEduClient;
interface EduState {
  client: Client; isMock: boolean; session?: EduSession; semesters: Semester[]; semesterId: string;
  loading: boolean; message: string; revision: number;
  signedIn(session: EduSession): void; clear(): void; setMock(value: boolean): void;
  setSemesterId(value: string): void; refreshSemesters(): Promise<void>; cancelSemesters(): void;
}
const Context = createContext<EduState | null>(null);
export function EduProvider({ children, initialClient, initialMock = useMockClient }: PropsWithChildren<{ initialClient?: Client; initialMock?: boolean }>) {
  const [isMock, setIsMock] = useState(initialMock);
  const [client, setClient] = useState<Client>(() => initialClient ?? (initialMock ? new MockEduClient() : new RealEduClient()));
  const [session, setSession] = useState<EduSession | undefined>(() => initialMock ? { accountId: 'demo-student', displayName: '演示同学' } : undefined);
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [semesterId, setSemesterId] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [revision, setRevision] = useState(0);
  const generation = useRef(0);
  const semesterRequest = useRef(0);
  const activeSemester = useRef<AbortController | undefined>(undefined);
  const abortSemesters = useCallback(() => {
    activeSemester.current?.abort(); activeSemester.current = undefined;
  }, []);

  function clear() {
    abortSemesters();
    generation.current++; semesterRequest.current++;
    setSession(undefined); setSemesters([]); setSemesterId(''); setMessage(''); setLoading(false); setRevision((value) => value + 1);
  }
  function cancelSemesters() {
    abortSemesters();
    semesterRequest.current++; setLoading(false); setMessage('已取消学期读取，可稍后重试。');
  }
  function signedIn(value: EduSession) { clear(); setSession(value); }
  function setMock(value: boolean) {
    if (value === isMock) return;
    clear(); void client.logout().catch(() => {});
    setIsMock(value); setClient(value ? new MockEduClient() : new RealEduClient());
    if (value) setSession({ accountId: 'demo-student', displayName: '演示同学' });
  }
  const refreshSemesters = useCallback(async () => {
    if (!session || activeSemester.current) return;
    const current = generation.current, request = ++semesterRequest.current;
    const controller = new AbortController(); activeSemester.current = controller;
    setLoading(true); setMessage('');
    try {
      const values = await client.getSemesters(controller.signal);
      if (current !== generation.current || request !== semesterRequest.current) return;
      setSemesters(values);
      setSemesterId((previous) => values.some((s) => s.id === previous) ? previous : (values.find((s) => s.current) ?? values[0])?.id ?? '');
    } catch (error) {
      if (current === generation.current && request === semesterRequest.current) setMessage(eduMessage(error));
    } finally {
      if (current === generation.current && request === semesterRequest.current) { activeSemester.current = undefined; setLoading(false); }
    }
  }, [client, session]);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => { if (active) void refreshSemesters(); });
    return () => { active = false; };
  }, [refreshSemesters]);
  useEffect(() => () => { generation.current++; abortSemesters(); void client.logout().catch(() => {}); }, [client, abortSemesters]);
  return <Context.Provider value={{ client, isMock, session, semesters, semesterId, loading, message, revision,
    signedIn, clear, setMock, setSemesterId, refreshSemesters, cancelSemesters }}>{children}</Context.Provider>;
}
export function useEdu(): EduState {
  const state = useContext(Context);
  if (!state) throw new Error('EduProvider is required');
  return state;
}
