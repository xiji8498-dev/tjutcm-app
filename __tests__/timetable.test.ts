import { parsePeriodTimes, parseWeeks } from '@/clients/jiaowu/academic';
import { EduDataError } from '@/clients/jiaowu/EduDataError';
import { calculateCurrentWeek, datesForWeek, monthLabel, schoolToday, semesterCalendar } from '@/features/timetable/calendar';
import { courseBlocks, courseColorIndex, coursePalette, coursesConflict, coursesForWeek } from '@/features/timetable/courses';
import { resolvePeriodTimes } from '@/config/periodTimes';
import { darkTheme, lightTheme } from '@/theme/useAppTheme';
import type { Course } from '@/types/edu';
import samples from './fixtures/jiaowu/week-excerpts.json';
import { capture, TERM } from './capture.fixtures';

it.each([
  ['1-16周', Array.from({ length: 16 }, (_, i) => i + 1)],
  ['1-8,10-16周', Array.from({ length: 16 }, (_, i) => i + 1).filter((w) => w !== 9)],
  ['1-15周(单)', [1, 3, 5, 7, 9, 11, 13, 15]], ['2-16周(双)', [2, 4, 6, 8, 10, 12, 14, 16]],
  ['3,5,7周', [3, 5, 7]], ['1－5（单周）', [1, 3, 5]], [' 2 - 6 周（双） ', [2, 4, 6]],
])('支持用户约定周次写法 %s', (value, expected) => expect(parseWeeks(value as string)).toEqual(expected));
const actualExpectations: Record<string, number[]> = {
  '1-12(周)': Array.from({ length: 12 }, (_, i) => i + 1),
  '1-15(周)': Array.from({ length: 15 }, (_, i) => i + 1),
  '1-17(周)': Array.from({ length: 17 }, (_, i) => i + 1),
  '1-18(周)': Array.from({ length: 18 }, (_, i) => i + 1),
  '1-2(周)': [1, 2], '1-3(周)': [1, 2, 3],
  '1-4,6-15(周)': [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
  '1-5(周)': [1, 2, 3, 4, 5], '1-5,7-18(周)': [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18],
  '1-6,8-15(周)': [1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 15],
  '10-11,13(周)': [10, 11, 13], '12,14,16(双周)': [12, 14, 16], '14(周)': [14],
  '2(周)': [2], '2-18(周)': Array.from({ length: 17 }, (_, i) => i + 2), '20(周)': [20], '22(周)': [22], '24(周)': [24],
  '3-14(周)': Array.from({ length: 12 }, (_, i) => i + 3), '3-18(周)': Array.from({ length: 16 }, (_, i) => i + 3),
  '3-8(周)': [3, 4, 5, 6, 7, 8], '3-9(周)': [3, 4, 5, 6, 7, 8, 9],
  '3-9,11,13,15,17,18(周)': [3, 4, 5, 6, 7, 8, 9, 11, 13, 15, 17, 18],
  '4-10,14-16(双周)': [4, 6, 8, 10, 14, 16], '4-9(周)': [4, 5, 6, 7, 8, 9], '6(周)': [6], '8(周)': [8],
  '9-14(周)': [9, 10, 11, 12, 13, 14],
};
it.each(samples.weeks)('解析从原录制提取的周次 %s', (value) => {
  expect(actualExpectations[value]).toBeDefined(); expect(parseWeeks(value)).toEqual(actualExpectations[value]);
});
it.each(['0-16周', '16-1周', '1,,8周', '61周', '第1周待定', '1-2周(节)', '2周(单)'])('拒绝坏周次，不能静默生成错误课程 %s', (value) => expect(() => parseWeeks(value)).toThrow(EduDataError));

it.each([['2026-09-06', 0], ['2026-09-07', 1], ['2026-09-13', 1], ['2026-09-14', 2]])('自然周边界 %s', (today, expected) => expect(calculateCurrentWeek('2026-09-07', today)).toBe(expected));
it('按北京时间日期计算，支持非周一开学、跨年、闰年，不受设备时区影响', () => {
  expect(schoolToday(new Date('2026-11-24T16:01:00Z'))).toBe('2026-11-25');
  expect(calculateCurrentWeek('2026-09-09', '2026-09-14')).toBe(2);
  expect(calculateCurrentWeek('2026-12-28', '2027-01-04')).toBe(2);
  expect(calculateCurrentWeek('2024-02-26', '2024-03-04')).toBe(2);
  expect(calculateCurrentWeek(null, '2026-09-07')).toBeNull();
  expect(calculateCurrentWeek('2026-02-30', '2026-09-07')).toBeNull();
});
it('日期覆盖七天，跨月标题与未设日期准确', () => {
  const dates = datesForWeek('2026-09-28', 1);
  expect(dates).toEqual(['2026-09-28', '2026-09-29', '2026-09-30', '2026-10-01', '2026-10-02', '2026-10-03', '2026-10-04']);
  expect(monthLabel(dates)).toBe('2026年9月—2026年10月'); expect(monthLabel(datesForWeek(null, 1))).toBe('日期未设置');
});
it('未开始/结束/未知校历分别识别，不拿最后排课周冒充学期结束日', () => {
  const term = { ...TERM, startDate: '2026-09-07', endDate: '2027-01-24', weekCount: 20 };
  expect(semesterCalendar(term, term.startDate, [], '2026-09-06').phase).toBe('before');
  expect(semesterCalendar(term, term.startDate, [], '2027-01-25').phase).toBe('after');
  const unknown = semesterCalendar(TERM, '2026-09-07', [], '2027-01-25');
  expect(unknown.phase).toBe('during'); expect(unknown.knownEnd).toBe(false);
  expect(semesterCalendar(TERM, null, [], '2026-09-07').phase).toBe('unknown');
});

const course = (id: string, values: Partial<Course> = {}): Course => ({ id, semesterId: TERM.id, name: `合成课程${id}`, teacher: '合成老师', location: '合成教室', weekday: 1, startPeriod: 1, endPeriod: 2, weeks: [1, 3], ...values });
it('按周与周末开关过滤；非本周课保持灰色状态，数据不被改写', () => {
  const items = [course('odd'), course('even', { weeks: [2, 4] }), course('weekend', { weekday: 7, weeks: [1, 2] })];
  expect(coursesForWeek(items, 2, false, false).map((c) => c.id)).toEqual(['even']);
  expect(coursesForWeek(items, 2, true, true).map((c) => [c.id, c.active])).toEqual([['odd', false], ['even', true], ['weekend', true]]);
  expect(items[0].weeks).toEqual([1, 3]);
});
it('冲突检测区分相邻节次、单双周、不同星期和同一节次', () => {
  const a = course('a');
  expect(coursesConflict(a, course('b', { startPeriod: 2, endPeriod: 3 }), 1)).toBe(true);
  expect(coursesConflict(a, course('b', { startPeriod: 3, endPeriod: 4 }), 1)).toBe(false);
  expect(coursesConflict(a, course('b', { weekday: 2 }), 1)).toBe(false);
  expect(coursesConflict(a, course('b', { weeks: [2, 4] }), 1)).toBe(false);
  expect(coursesConflict(a, a, 1)).toBe(false);
});
it('传递重叠只形成一个可点击组，保留全部细节；非本周课程不冒充本周冲突', () => {
  const values = [course('a'), course('b', { startPeriod: 2, endPeriod: 3 }), course('c', { startPeriod: 3, endPeriod: 4 })];
  const blocks = courseBlocks(coursesForWeek(values, 1, false, true), 1);
  expect(blocks).toHaveLength(1); expect(blocks[0]).toMatchObject({ startPeriod: 1, endPeriod: 4, conflict: true });
  expect(blocks[0].courses).toHaveLength(3);
  const alternating = [course('odd'), course('even', { weeks: [2, 4] })];
  expect(courseBlocks(coursesForWeek(alternating, 2, true, true), 2)[0].conflict).toBe(false);
});
it('同名课颜色不随学期、出现顺序或空格改变', () => {
  expect(courseColorIndex(' 中医基础理论 ')).toBe(courseColorIndex('中医基础理论'));
  expect(coursesForWeek([course('a', { name: '中医基础理论' }), course('b', { name: '中医基础理论' })], 1, false, true).map((c) => c.color)).toEqual([coursePalette[courseColorIndex('中医基础理论')], coursePalette[courseColorIndex('中医基础理论')]]);
});
const luminance = (hex: string) => {
  const values = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
};
it('深浅模式课程块和灰色课文字对比度至少 4.5:1', () => {
  const colors = [...coursePalette.flatMap((p) => [p.light, p.dark]), ...[lightTheme, darkTheme].map((t) => ({ background: t.inactive, text: t.inactiveText }))];
  for (const color of colors) {
    const a = luminance(color.background), b = luminance(color.text);
    expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(4.5);
  }
});
it('真实录制没有钟点时明确使用配置，不把大节编号当作时间；超过配置的节次不猜测', () => {
  expect(parsePeriodTimes(capture('timetable.html'))).toEqual([]);
  const times = resolvePeriodTimes(undefined, 12);
  expect(times[0].source).toBe('configured'); expect(times[11]).toMatchObject({ period: 12, startTime: null, source: 'unknown' });
});
it('只读取明确节次钟点；学校数据优先，损坏/冲突/倒序时间被拒绝', () => {
  const snippet = '<table><tr><td>第1节</td><td>8:00-8:45</td></tr><tr><td>第2节<br>08:55—09:40</td></tr></table>';
  const times = parsePeriodTimes(capture('timetable.html') + snippet);
  expect(times).toEqual([{ period: 1, startTime: '08:00', endTime: '08:45' }, { period: 2, startTime: '08:55', endTime: '09:40' }]);
  expect(resolvePeriodTimes(times, 11)[0].source).toBe('school'); expect(resolvePeriodTimes(times, 11)[2].source).toBe('configured');
  expect(parsePeriodTimes(snippet.replace('8:00-8:45', '25:00-26:00'))).toEqual([]);
  expect(parsePeriodTimes(snippet + '<table><tr><td>第1节</td><td>09:00-09:45</td></tr></table>')).toEqual([]);
});
