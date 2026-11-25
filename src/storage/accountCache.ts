import type { Course, Exam, Grade, Semester } from '@/types/edu';

export type AcademicKind = 'timetable' | 'exams' | 'grades';
export interface AcademicData { timetable?: Course[]; exams?: Exam[]; grades?: Grade[] }
export interface TimetableSettings { showOtherWeeks: boolean; showWeekends: boolean; startDate: string | null }
export const defaultTimetableSettings: TimetableSettings = { showOtherWeeks: false, showWeekends: true, startDate: null };
export interface AccountCache {
  schemaVersion: 1;
  accountId: string;
  semesters: Semester[];
  semesterId: string;
  data: Record<string, AcademicData>;
  lastSyncAt: string | null;
  settings: Record<string, TimetableSettings>;
}
export const emptyAccountCache = (accountId: string): AccountCache => ({
  schemaVersion: 1, accountId, semesters: [], semesterId: '', data: {}, lastSyncAt: null, settings: {},
});
export interface AccountCacheStore {
  readAccount(accountId: string): Promise<AccountCache | null>;
  writeAccount(value: AccountCache): Promise<void>;
  clearAccount(accountId: string): Promise<void>;
}

/** 损坏缓存不进入界面。密码、Cookie、学习通手机号不属于缓存结构。 */
export function validAccountCache(value: unknown, accountId: string): value is AccountCache {
  if (!value || typeof value !== 'object') return false;
  const cache = value as AccountCache;
  if (cache.schemaVersion !== 1 || cache.accountId !== accountId || !Array.isArray(cache.semesters)
    || typeof cache.semesterId !== 'string' || !cache.data || typeof cache.data !== 'object' || Array.isArray(cache.data)
    || !cache.settings || typeof cache.settings !== 'object' || Array.isArray(cache.settings)
    || (cache.lastSyncAt !== null && (typeof cache.lastSyncAt !== 'string' || !Number.isFinite(Date.parse(cache.lastSyncAt))))) return false;
  if (!cache.semesters.every((s) => s && typeof s.id === 'string' && typeof s.name === 'string'
    && (s.startDate === null || typeof s.startDate === 'string'))) return false;
  for (const [term, data] of Object.entries(cache.data)) {
    if (!data || typeof data !== 'object') return false;
    for (const kind of ['timetable', 'exams', 'grades'] as const) {
      const items = data[kind];
      if (items === undefined) continue;
      if (!Array.isArray(items) || !items.every((item) => item && typeof item.id === 'string' && item.semesterId === term
        && (kind === 'timetable' ? 'name' in item && typeof item.name === 'string' && 'weeks' in item && Array.isArray(item.weeks)
          && item.weeks.every((week) => Number.isInteger(week)) && 'weekday' in item && item.weekday >= 1 && item.weekday <= 7
          && 'startPeriod' in item && Number.isInteger(item.startPeriod) && 'endPeriod' in item && Number.isInteger(item.endPeriod)
          : 'courseName' in item && typeof item.courseName === 'string'))) return false;
    }
  }
  return Object.values(cache.settings).every((s) => s && typeof s.showOtherWeeks === 'boolean'
    && typeof s.showWeekends === 'boolean' && (s.startDate === null || typeof s.startDate === 'string'));
}
