import type { Course, Weekday } from '@/types/edu';

/** 莫兰迪低饱和课程色板（兼顾深底浅字与浅底深字质感，深浅主题文字对比度均 >= 4.5:1）；名称哈希固定颜色。 */
export const coursePalette = [
  { light: { background: '#787368', text: '#FFFFFF' }, dark: { background: '#4A463F', text: '#F5F2EC' } },
  { light: { background: '#D8D7E5', text: '#3F3D4D' }, dark: { background: '#38374A', text: '#E6E5F2' } },
  { light: { background: '#E5D4CA', text: '#4B3B33' }, dark: { background: '#4B3C35', text: '#F4E6DE' } },
  { light: { background: '#737086', text: '#FFFFFF' }, dark: { background: '#434054', text: '#ECEAF6' } },
  { light: { background: '#8F6851', text: '#FFFFFF' }, dark: { background: '#563E30', text: '#F6E7DD' } },
  { light: { background: '#876B58', text: '#FFFFFF' }, dark: { background: '#4E3D33', text: '#F3E6DD' } },
  { light: { background: '#5E7863', text: '#FFFFFF' }, dark: { background: '#36493A', text: '#E4EFE6' } },
  { light: { background: '#D7DDD3', text: '#3A4337' }, dark: { background: '#343D33', text: '#E3EAE0' } },
];
export function courseColorIndex(name: string): number {
  let hash = 0;
  for (const char of name.trim().normalize('NFKC')) hash = (Math.imul(hash, 31) + char.codePointAt(0)!) >>> 0;
  return hash % coursePalette.length;
}
export interface WeeklyCourse extends Course { color: typeof coursePalette[number]; active: boolean }
export function coursesForWeek(courses: Course[], week: number, showOtherWeeks: boolean, showWeekends: boolean): WeeklyCourse[] {
  return courses.filter((course) => (showWeekends || course.weekday <= 5) && (showOtherWeeks || course.weeks.includes(week)))
    .map((course) => ({ ...course, weeks: [...new Set(course.weeks)].sort((a, b) => a - b), color: coursePalette[courseColorIndex(course.name)], active: course.weeks.includes(week) }));
}
export function coursesConflict(first: Course, second: Course, week: number): boolean {
  return first.id !== second.id && first.weekday === second.weekday && first.weeks.includes(week) && second.weeks.includes(week)
    && first.startPeriod <= second.endPeriod && second.startPeriod <= first.endPeriod;
}
export interface CourseBlock { key: string; weekday: Weekday; startPeriod: number; endPeriod: number; courses: WeeklyCourse[]; conflict: boolean }
/** 按节次区间扫描重叠组（含传递重叠），每组一个入口，详情列出全部课程，避免相互遮盖。 */
export function courseBlocks(courses: WeeklyCourse[], week: number): CourseBlock[] {
  const blocks: CourseBlock[] = [];
  const sorted = [...courses].sort((a, b) => a.weekday - b.weekday || a.startPeriod - b.startPeriod || a.id.localeCompare(b.id));
  for (const course of sorted) {
    const previous = blocks.at(-1);
    if (previous && previous.weekday === course.weekday && course.startPeriod <= previous.endPeriod) {
      previous.endPeriod = Math.max(previous.endPeriod, course.endPeriod);
      previous.conflict ||= previous.courses.some((item) => coursesConflict(item, course, week));
      previous.courses.push(course);
    } else blocks.push({ key: course.id, weekday: course.weekday, startPeriod: course.startPeriod, endPeriod: course.endPeriod, courses: [course], conflict: false });
  }
  for (const block of blocks) block.courses.sort((a, b) => Number(b.active) - Number(a.active) || a.startPeriod - b.startPeriod || a.name.localeCompare(b.name));
  return blocks;
}
