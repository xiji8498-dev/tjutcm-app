import type { ChaoxingCacheData } from '@/types/chaoxing';
import type { Course, Exam, Grade, LevelExam, Semester } from '@/types/edu';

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
  levelExams?: LevelExam[];
  chaoxing?: ChaoxingCacheData;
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

const nullableString = (value: unknown) => value === null || typeof value === 'string';
const validHomeworkStatuses = new Set(['unsubmitted', 'submitted', 'graded']);
const validExamStatuses = new Set(['upcoming', 'pending', 'in_progress', 'completed', 'expired']);

function validChaoxingCache(value: unknown): value is ChaoxingCacheData {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const cx = value as ChaoxingCacheData;
  if (cx.lastSyncAt !== null && (typeof cx.lastSyncAt !== 'string' || !Number.isFinite(Date.parse(cx.lastSyncAt)))) {
    return false;
  }
  if (!Array.isArray(cx.courses) || !cx.courses.every((course) => course
    && typeof course.id === 'string' && typeof course.courseId === 'string'
    && typeof course.clazzId === 'string' && typeof course.cpi === 'string'
    && typeof course.name === 'string' && typeof course.teacher === 'string'
    && typeof course.ended === 'boolean')) return false;
  if (!Array.isArray(cx.homework) || !cx.homework.every((item) => item
    && typeof item.id === 'string' && typeof item.courseId === 'string'
    && typeof item.clazzId === 'string' && typeof item.courseName === 'string'
    && typeof item.title === 'string' && typeof item.rawStatus === 'string'
    && validHomeworkStatuses.has(item.status)
    && nullableString(item.deadline) && nullableString(item.remainingText))) return false;
  if (!Array.isArray(cx.exams) || !cx.exams.every((item) => item
    && typeof item.id === 'string' && typeof item.courseId === 'string'
    && typeof item.clazzId === 'string' && typeof item.courseName === 'string'
    && typeof item.title === 'string' && typeof item.rawStatus === 'string'
    && validExamStatuses.has(item.status)
    && nullableString(item.startTime) && nullableString(item.endTime) && nullableString(item.timeText))) return false;
  if (cx.partialCourseErrors !== undefined && (!Array.isArray(cx.partialCourseErrors)
    || !cx.partialCourseErrors.every((name) => typeof name === 'string'))) return false;
  return true;
}

/** 损坏缓存不进入界面。密码、Cookie、学习通手机号不属于缓存结构。 */
export function validAccountCache(value: unknown, accountId: string): value is AccountCache {
  if (!value || typeof value !== 'object') return false;
  const cache = value as AccountCache;
  if (cache.schemaVersion !== 1 || cache.accountId !== accountId || !Array.isArray(cache.semesters)
    || typeof cache.semesterId !== 'string' || !cache.data || typeof cache.data !== 'object' || Array.isArray(cache.data)
    || !cache.settings || typeof cache.settings !== 'object' || Array.isArray(cache.settings)
    || (cache.lastSyncAt !== null && (typeof cache.lastSyncAt !== 'string' || !Number.isFinite(Date.parse(cache.lastSyncAt))))) return false;
  if (cache.levelExams !== undefined && (!Array.isArray(cache.levelExams) || !cache.levelExams.every((item) => item
    && typeof item.id === 'string' && typeof item.courseName === 'string'
    && nullableString(item.writtenScore) && nullableString(item.machineScore) && nullableString(item.totalScore)
    && nullableString(item.writtenLevel) && nullableString(item.machineLevel) && nullableString(item.totalLevel)
    && nullableString(item.examDate)))) return false;
  if (cache.chaoxing !== undefined && !validChaoxingCache(cache.chaoxing)) return false;
  if (!cache.semesters.every((s) => s && typeof s.id === 'string' && typeof s.name === 'string'
    && (s.startDate === null || typeof s.startDate === 'string') && (s.periodTimes === undefined || Array.isArray(s.periodTimes)
      && s.periodTimes.every((p) => p && Number.isInteger(p.period) && p.period >= 1 && p.period <= 20
        && typeof p.startTime === 'string' && typeof p.endTime === 'string'
        && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(p.startTime) && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(p.endTime) && p.startTime < p.endTime)))) return false;
  for (const [term, data] of Object.entries(cache.data)) {
    if (!data || typeof data !== 'object') return false;
    for (const kind of ['timetable', 'exams', 'grades'] as const) {
      const items = data[kind];
      if (items === undefined) continue;
      if (!Array.isArray(items) || !items.every((item) => item && typeof item.id === 'string' && item.semesterId === term
        && (kind === 'timetable' ? 'name' in item && typeof item.name === 'string' && 'weeks' in item && Array.isArray(item.weeks)
          && item.weeks.every((week) => Number.isInteger(week) && week >= 1 && week <= 60)
          && 'teacher' in item && typeof item.teacher === 'string' && 'location' in item && typeof item.location === 'string'
          && 'weekday' in item && Number.isInteger(item.weekday) && item.weekday >= 1 && item.weekday <= 7
          && 'startPeriod' in item && Number.isInteger(item.startPeriod) && item.startPeriod >= 1
          && 'endPeriod' in item && Number.isInteger(item.endPeriod) && item.endPeriod >= item.startPeriod && item.endPeriod <= 20
          : 'courseName' in item && typeof item.courseName === 'string'
            && (kind !== 'grades' || !('courseNature' in item) || item.courseNature === undefined || typeof item.courseNature === 'string')))) return false;
    }
  }
  return Object.values(cache.settings).every((s) => s && typeof s.showOtherWeeks === 'boolean'
    && typeof s.showWeekends === 'boolean' && (s.startDate === null || typeof s.startDate === 'string'));
}
