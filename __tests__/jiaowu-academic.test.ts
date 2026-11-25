import { examQuery, gradeQuery, parseExams, parseGrades, parseLevelExams, parseSemesters, parseTimetable, parseWeeks, selectedSemester, timetableQuery, timetableShowsAllWeeks } from '@/clients/jiaowu/academic';
import { parseLoggedInSession, parseLoginPage } from '@/clients/jiaowu/protocol';
import { extractEncodingAlphabet } from '@/clients/jiaowu/encoding';
import { EduDataError } from '@/clients/jiaowu/EduDataError';
import { academicFixture, capture, OTHER_TERM, TERM, replaceCaptureText } from './capture.fixtures';

it('实际脱敏登录表单可解析；缺失秘密编码表明确拒绝，主页仅用合成身份验证', () => {
  expect(parseLoginPage(capture('login.html'))).toMatchObject({ action: 'http://jiaowu.tjutcm.edu.cn/jsxsd/xk/LoginToXk' });
  expect(() => extractEncodingAlphabet(capture('conwork.js.txt'))).toThrow();
  expect(parseLoggedInSession(academicFixture('home'), 'demo-student-001')).toEqual({ accountId: 'demo-student-001', displayName: '演示同学' });
});
it('被脱敏的学期字段不可用，不能猜 ID；实时表单元数据支持切换学期', () => {
  expect(() => parseSemesters(capture('timetable.html'))).toThrow(EduDataError);
  const html = academicFixture('timetable');
  expect(parseSemesters(html)).toEqual([TERM, OTHER_TERM]);
  expect(selectedSemester(html)).toBe(TERM.id);
  expect(timetableShowsAllWeeks(html)).toBe(true);
  expect(timetableShowsAllWeeks(html.replace('value="1"', 'value="1" selected'))).toBe(false);
  expect(timetableQuery(html, OTHER_TERM)).toEqual({ cj0701id: '', demo: '', zc: '', xnxq01id: OTHER_TERM.id });
});
it('考试和成绩从运行时表单读取选项值，而非硬编码猜测隐藏值', () => {
  expect(examQuery(academicFixture('exam-query'), TERM)).toEqual({ xnxqid: TERM.id, xqlb: '', xqlbmc: '' });
  expect(gradeQuery(academicFixture('grade-query'), TERM)).toEqual({ kksj: TERM.id, kcxz: '', kcmc: '', xsfs: 'fixture-all' });
  expect(() => gradeQuery(capture('grade-query.html'), TERM)).toThrow(EduDataError);
  expect(() => examQuery(academicFixture('exam-query'), { ...TERM, id: 'unknown', name: '未知学期' })).toThrow(EduDataError);
});
it('原始录制课表拆分同格多课、忽略简略重复层，保留全部周次与空老师/地点', () => {
  const items = parseTimetable(capture('timetable.html'), TERM.id);
  expect(items).toHaveLength(33);
  expect(items[0]).toMatchObject({ weekday: 1, startPeriod: 1, endPeriod: 2, weeks: [4, 5, 6, 7, 8, 9] });
  expect(items[1]).toMatchObject({ weekday: 1, weeks: [20] });
  expect(items.filter((item) => item.weeks.includes(24))).toHaveLength(1);
  expect(items.some((item) => item.weeks.join(',') === '12,14,16')).toBe(true);
  expect(items.some((item) => !item.location)).toBe(true);
  expect(items.some((item) => !item.teacher)).toBe(true);
  expect(items.some((item) => item.startPeriod === 9 && item.endPeriod === 11)).toBe(true);
  expect(new Set(items.map((item) => item.id)).size).toBe(items.length);
  expect(items.every((item) => item.semesterId === TERM.id)).toBe(true);
});
it.each([
  ['1-7(单周)', [1, 3, 5, 7]], ['2-8(双周)', [2, 4, 6, 8]],
  ['1-3,6,8-9(周)', [1, 2, 3, 6, 8, 9]], ['1,1,2（周）', [1, 2]],
])('周次解析 %s', (value, expected) => expect(parseWeeks(value as string)).toEqual(expected));
it.each(['0-2(周)', '8-2(周)', '1-99(周)', '待定', '1,,2(周)'])('损坏周次不返回误导排课：%s', (value) => expect(() => parseWeeks(value)).toThrow(EduDataError));
it('直接解析录制中的 5 门考试，时间跨年并保留空座位', () => {
  const items = parseExams(capture('exams.html'), TERM.id);
  expect(items).toHaveLength(5);
  expect(items[0]).toMatchObject({ date: '2026-12-26', startTime: '10:30', endTime: '12:10', seat: null });
  expect(items.at(-1)?.date).toBe('2027-01-14');
});
it('录制中 26 门成绩保留文字“通过”、空绩点与课程性质，不捏造数字', () => {
  const items = parseGrades(academicFixture('grades'), TERM);
  expect(items).toHaveLength(26);
  expect(items[0]).toMatchObject({ score: 84, credits: 3, gradePoint: 3.4, courseNature: '公共课程（1）' });
  expect(items[2]).toMatchObject({ score: 60, credits: 1.5, gradePoint: 1, courseNature: '专业基础课' });
  expect(items[7]).toMatchObject({ score: 70, credits: 4, gradePoint: 2, courseNature: '专业课' });
  expect(items.at(-1)).toMatchObject({ score: '通过', credits: 0.5, gradePoint: null, courseNature: '数字素养选修课' });
  expect(() => parseGrades(academicFixture('grades', OTHER_TERM), TERM)).toThrow(EduDataError);
  expect(() => parseGrades(capture('grades.html'), TERM)).toThrow(EduDataError);
});
it('解析录制双表头等级考试成绩表，同时兼容分数类与等级类成绩及空表', () => {
  const items = parseLevelExams(capture('level-exams.html'));
  expect(items).toEqual([
    {
      id: 'level-exam:1',
      courseName: '全国大学英语四、六级考试（英语四级）',
      writtenScore: '512',
      machineScore: '0',
      totalScore: '512',
      writtenLevel: null,
      machineLevel: null,
      totalLevel: null,
      examDate: '2025-12-13',
    },
    {
      id: 'level-exam:2',
      courseName: '全国大学英语四、六级考试（英语六级）',
      writtenScore: '486',
      machineScore: '0',
      totalScore: '486',
      writtenLevel: null,
      machineLevel: null,
      totalLevel: null,
      examDate: '2026-06-13',
    },
    {
      id: 'level-exam:3',
      courseName: '全国计算机等级考试（二级 MS Office 高级应用）',
      writtenScore: null,
      machineScore: null,
      totalScore: null,
      writtenLevel: null,
      machineLevel: '优秀',
      totalLevel: '优秀',
      examDate: '2026-03-28',
    },
  ]);
  const emptyHtml = `
    <table id="dataList">
      <tr><th rowspan="2">序号</th><th rowspan="2">考级课程(等级)</th><th colspan="3">分数类成绩</th><th colspan="3">等级类成绩</th><th rowspan="2">考级时间</th></tr>
      <tr><th>笔试</th><th>机试</th><th>总成绩</th><th>笔试</th><th>机试</th><th>总成绩</th></tr>
      <tr><td colspan="9">未查询到数据</td></tr>
    </table>`;
  expect(parseLevelExams(emptyHtml)).toEqual([]);
  expect(() => parseLevelExams('<input type="password" id="userPassword">')).toThrow('D02');
  expect(() => parseLevelExams(replaceCaptureText(capture('level-exams.html'), '考级课程(等级)', '未知表头'))).toThrow(EduDataError);
  expect(() => parseLevelExams(capture('level-exams.html').replace('2025-12-13', '2025-02-30'))).toThrow(EduDataError);
  expect(() => parseLevelExams(capture('level-exams.html') + '<a>下一页</a>')).toThrow('D03');
});
it('考试待定与空表正常表示；缺表、改表头和损坏日期明确报错', () => {
  const empty = '<table id="dataList"><tr><th>课程名称</th><th>考试时间</th><th>考场</th><th>座位号</th></tr><tr><td colspan="4">暂无数据</td></tr></table>';
  expect(parseExams(empty, TERM.id)).toEqual([]);
  expect(parseExams(capture('exams.html').replace('2026-12-26 10:30~12:10', '待定'), TERM.id)[0].date).toBeNull();
  for (const html of ['', replaceCaptureText(capture('exams.html'), '考试时间', '未知时间'), capture('exams.html').replace('2026-12-26', '2026-02-30')]) {
    expect(() => parseExams(html, TERM.id)).toThrow(EduDataError);
  }
});
it('登录超时、未知分页与损坏课表不能伪装成空数据', () => {
  expect(() => parseTimetable('<input type="password" id="userPassword">', TERM.id)).toThrow('D02');
  expect(() => parseTimetable(replaceCaptureText(capture('timetable.html'), '星期一', '未知列'), TERM.id)).toThrow('D03');
  expect(() => parseGrades(academicFixture('grades') + '<a>下一页</a>', TERM)).toThrow('D03');
});
