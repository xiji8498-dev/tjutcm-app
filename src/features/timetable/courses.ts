import type { Course, Weekday } from '@/types/edu';

/** 独立设计的柔和色板；名称哈希只决定索引，不依赖接口返回顺序或学期 ID。 */
export const coursePalette = [
  { light: { background: '#DCEBFF', text: '#173C6A' }, dark: { background: '#203B5B', text: '#DCEBFF' } },
  { light: { background: '#DCEFE7', text: '#234E3D' }, dark: { background: '#254439', text: '#DCEFE7' } },
  { light: { background: '#FBE8D5', text: '#70411B' }, dark: { background: '#533C29', text: '#FBE8D5' } },
  { light: { background: '#EAE1F5', text: '#50346F' }, dark: { background: '#403250', text: '#EAE1F5' } },
  { light: { background: '#F6DFE5', text: '#713548' }, dark: { background: '#51313D', text: '#F6DFE5' } },
  { light: { background: '#D8EEF0', text: '#24515A' }, dark: { background: '#23434B', text: '#D8EEF0' } },
  { light: { background: '#E9EDCE', text: '#495020' }, dark: { background: '#3F4428', text: '#E9EDCE' } },
  { light: { background: '#E0E5F5', text: '#354775' }, dark: { background: '#2F3A56', text: '#E0E5F5' } },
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
