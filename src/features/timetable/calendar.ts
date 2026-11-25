import type { Course, Semester } from '@/types/edu';
import { validStartDate } from '@/features/edu/settings';

const DAY = 86400000;
/** 教务使用北京时间。按民用日期运算，避免设备时区和夏令时使周次跳动。 */
export const schoolToday = (now = new Date()) => new Date(now.getTime() + 8 * 3600000).toISOString().slice(0, 10);
const dayNumber = (date: string) => Date.parse(`${date}T00:00:00Z`) / DAY;
const dateString = (day: number) => new Date(day * DAY).toISOString().slice(0, 10);
export function mondayOf(date: string): number | null {
  if (!validStartDate(date)) return null;
  const day = dayNumber(date);
  return day - ((new Date(day * DAY).getUTCDay() + 6) % 7);
}
export function calculateCurrentWeek(startDate: string | null, today: string): number | null {
  const monday = startDate ? mondayOf(startDate) : null;
  if (monday === null || !validStartDate(today)) return null;
  return Math.floor((dayNumber(today) - monday) / 7) + 1;
}
export function datesForWeek(startDate: string | null, week: number): (string | null)[] {
  const monday = startDate ? mondayOf(startDate) : null;
  return Array.from({ length: 7 }, (_, i) => monday === null ? null : dateString(monday + (week - 1) * 7 + i));
}
export function semesterCalendar(semester: Semester | undefined, startDate: string | null, courses: Course[], today: string) {
  const currentWeek = calculateCurrentWeek(startDate, today);
  const monday = startDate ? mondayOf(startDate) : null;
  const end = semester?.endDate && validStartDate(semester.endDate) ? dayNumber(semester.endDate)
    : monday !== null && semester?.weekCount ? monday + semester.weekCount * 7 - 1 : null;
  const phase = currentWeek === null ? 'unknown' : today < startDate! ? 'before' : end !== null && dayNumber(today) > end ? 'after' : 'during';
  const courseLastWeek = courses.reduce((last, course) => Math.max(last, ...course.weeks), 1);
  const knownWeeks = semester?.weekCount ?? (monday !== null && end !== null ? Math.ceil((end - monday + 1) / 7) : null);
  const weekLimit = Math.min(60, Math.max(knownWeeks ?? 30, courseLastWeek, Math.min(60, currentWeek ?? 1)));
  const targetWeek = Math.max(1, Math.min(knownWeeks ?? weekLimit, currentWeek ?? 1));
  return { currentWeek, phase, weekLimit, targetWeek, knownEnd: end !== null };
}
export function monthLabel(dates: (string | null)[]): string {
  const first = dates[0], last = dates[6];
  if (!first || !last) return '日期未设置';
  const label = (value: string) => `${value.slice(0, 4)}年${Number(value.slice(5, 7))}月`;
  return first.slice(0, 7) === last.slice(0, 7) ? label(first) : `${label(first)}—${label(last)}`;
}
