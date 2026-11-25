import { DomUtils as D, parseDocument } from 'htmlparser2';
import type { Course, Exam, Grade, LevelExam, PeriodTime, Semester, Weekday } from '@/types/edu';
import { EduDataError } from './EduDataError';

type Element = ReturnType<typeof D.getElementsByTagName>[number];
type Document = ReturnType<typeof parseDocument>;
function fail(): never { throw new EduDataError('schema'); }
const text = (element: Element) => D.textContent(element).replace(/\s+/g, ' ').trim();
const hidden = (value: string) => /<已隐藏>|<学号>|<姓名>/.test(value);
const checked = (value: string) => { if (hidden(value) || value.length > 500 || /[\x00-\x1f]/.test(value)) fail(); return value; };
const normalized = (value: string) => value.replace(/[\s—－–]/g, (char) => /\s/.test(char) ? '' : '-');

export function academicDocument(html: string): Document {
  const doc = parseDocument(html);
  if (D.getElementsByTagName('input', doc.children, true).some((el) => el.attribs.type?.toLowerCase() === 'password')) throw new EduDataError('expired');
  // 不执行登录跳转脚本；只识别明确的超时提示。
  if (/会话已过期|登录超时|请重新登录/.test(D.innerText(doc))) throw new EduDataError('expired');
  return doc;
}

function select(doc: Document, name: string): Element {
  return D.getElementsByTagName('select', doc.children, true).find((el) => el.attribs.name === name) ?? fail();
}
function options(el: Element) {
  return D.getElementsByTagName('option', el.children, true).filter((option) => !('disabled' in option.attribs)).map((option) => ({
    value: option.attribs.value ?? text(option), label: text(option), selected: 'selected' in option.attribs,
  }));
}
function termOptions(doc: Document, name: string) {
  const values = options(select(doc, name)).filter((option) => option.value && !/全部|请选择/.test(option.label));
  if (!values.length || values.some((o) => !checked(o.value) || !checked(o.label))) throw new EduDataError('semester');
  if (new Set(values.map((o) => o.value)).size !== values.length) fail();
  return values;
}
export function parseSemesters(html: string): Semester[] {
  const values = termOptions(academicDocument(html), 'xnxq01id');
  const periodTimes = parsePeriodTimes(html);
  return values.map((o, index) => ({ id: o.value, name: o.label, current: o.selected || (!values.some((v) => v.selected) && index === 0),
    startDate: null, endDate: null, weekCount: null,
    ...(o.value === (values.find((value) => value.selected) ?? values[0]).value && periodTimes.length ? { periodTimes } : {}) }));
}
export function selectedSemester(html: string): string {
  const values = termOptions(academicDocument(html), 'xnxq01id');
  return (values.find((o) => o.selected) ?? values[0]).value;
}
export function timetableShowsAllWeeks(html: string): boolean {
  const values = options(select(academicDocument(html), 'zc'));
  const current = values.find((o) => o.selected) ?? values[0];
  return !!current && /全部/.test(current.label);
}
function matchTerm(doc: Document, name: string, semester: Semester): string {
  const values = termOptions(doc, name);
  const match = values.find((o) => o.value === semester.id || normalized(o.label) === normalized(semester.name));
  if (!match) throw new EduDataError('semester');
  return match.value;
}
function defaultValue(doc: Document, name: string, label?: RegExp): { value: string; label: string } {
  const values = options(select(doc, name));
  const option = label ? values.find((o) => label.test(o.label)) : values.find((o) => o.selected) ?? values[0];
  if (!option) fail();
  return { value: checked(option.value), label: checked(option.label) };
}
function form(doc: Document, name: string): Element {
  const el = D.getElementsByTagName('form', doc.children, true).find((el) => el.attribs.name === name || el.attribs.id === name);
  if (!el || el.attribs.method?.toLowerCase() !== 'post') fail();
  return el;
}
export function timetableQuery(html: string, semester: Semester): Record<string, string> {
  const doc = academicDocument(html);
  const fields: Record<string, string> = {};
  // 只保留查询表单自身的 hidden；不复制登录/管理员切换表单或课表里的内部记录 ID。
  for (const el of D.getElementsByTagName('input', form(doc, 'Form1').children, true)) {
    if (['cj0701id', 'demo'].includes(el.attribs.name) && el.attribs.type === 'hidden') fields[el.attribs.name] = checked(el.attribs.value ?? '');
  }
  return { ...fields, xnxq01id: matchTerm(doc, 'xnxq01id', semester), zc: defaultValue(doc, 'zc', /全部/).value };
}
export function examQuery(html: string, semester: Semester): Record<string, string> {
  const doc = academicDocument(html); form(doc, 'ksapQueryForm');
  const category = defaultValue(doc, 'xqlb', /请选择/);
  return { xnxqid: matchTerm(doc, 'xnxqid', semester), xqlb: category.value, xqlbmc: category.value ? category.label : '' };
}
export function gradeQuery(html: string, semester: Semester): Record<string, string> {
  const doc = academicDocument(html); form(doc, 'kscjQueryForm');
  return { kksj: matchTerm(doc, 'kksj', semester), kcxz: defaultValue(doc, 'kcxz', /请选择/).value,
    kcmc: '', xsfs: defaultValue(doc, 'xsfs', /显示全部成绩/).value };
}

export function parseWeeks(value: string): number[] {
  const normalized = value.replace(/\s/g, '').replace(/[，、]/g, ',').replace(/[－—–~～]/g, '-').replace(/（/g, '(').replace(/）/g, ')');
  // 录制原文如 1-6,8-15(周)、4-10,14-16(双周)，同时兼容 V2 指定的“周(单)”形式。
  const match = /^([\d,-]+)(?:\((单|双)?周\)|周(?:\((单|双)(?:周)?\))?)$/.exec(normalized);
  if (!match) fail();
  const weeks = new Set<number>();
  const parity = match[2] ?? match[3];
  for (const part of match[1].split(',')) {
    const range = /^(\d{1,2})(?:[-－](\d{1,2}))?$/.exec(part);
    if (!range) fail();
    const start = Number(range[1]), end = Number(range[2] ?? range[1]);
    if (start < 1 || end > 60 || start > end) fail();
    for (let week = start; week <= end; week++) if (!parity || week % 2 === (parity === '单' ? 1 : 0)) weeks.add(week);
  }
  if (!weeks.size) fail();
  return [...weeks].sort((a, b) => a - b);
}
function cells(row: Element): Element[] { return row.children.filter((el): el is Element => el.type === 'tag' && ['td', 'th'].includes(el.name)); }
function table(doc: Document, id: string): Element { return D.getElementById(id, doc.children, true) ?? fail(); }

export function parsePeriodTimes(html: string): PeriodTime[] {
  const doc = academicDocument(html), result = new Map<number, PeriodTime>();
  for (const row of D.getElementsByTagName('tr', doc.children, true)) {
    const columns = cells(row);
    if (!columns.length) continue;
    // 只看明确编号的节次表头或两列时间表；不从课程内容、开考时间或“大节”猜钟点。
    const label = text(columns[0]);
    const match = /^(?:第)?(\d{1,2})节?(?:\s*(\d{1,2}:\d{2}\s*[-—–~～至]\s*\d{1,2}:\d{2}))?$/.exec(label);
    if (!match) continue;
    const range = match[2] ?? (columns.length === 2 ? text(columns[1]) : '');
    const times = /^(\d{1,2}:\d{2})\s*[-—–~～至]\s*(\d{1,2}:\d{2})$/.exec(range);
    if (!times) continue;
    const period = Number(match[1]), startTime = times[1].padStart(5, '0'), endTime = times[2].padStart(5, '0');
    if (period < 1 || period > 20 || ![startTime, endTime].every((time) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) || startTime >= endTime) return [];
    const previous = result.get(period);
    if (previous && (previous.startTime !== startTime || previous.endTime !== endTime)) return [];
    result.set(period, { period, startTime, endTime });
  }
  const sorted = [...result.values()].sort((a, b) => a.period - b.period);
  if (sorted.some((item, i) => i > 0 && item.startTime < sorted[i - 1].endTime)) return [];
  return sorted;
}

export function parseTimetable(html: string, semesterId: string): Course[] {
  const doc = academicDocument(html), grid = table(doc, 'kbtable');
  const rows = D.getElementsByTagName('tr', grid.children, true);
  if (!rows.length || cells(rows[0]).slice(1).map(text).join('|') !== '星期一|星期二|星期三|星期四|星期五|星期六|星期日') fail();
  const courses: Course[] = [];
  for (const row of rows.slice(1)) {
    const columns = cells(row);
    if (columns.length === 2 && /备注/.test(text(columns[0]))) continue;
    if (columns.length !== 8) fail();
    columns.slice(1).forEach((cell, index) => {
      const details = D.getElementsByTagName('div', cell.children, true).filter((el) => el.attribs.class?.split(/\s+/).includes('kbcontent'));
      if (!details.length && text(cell)) fail();
      for (const detail of details) {
        const spans = D.getElementsByTagName('span', detail.children, true);
        if (!spans.length && text(detail)) fail();
        for (const span of spans) {
          // 每个粗体课程名开始一个独立块，防止同格多课混合老师、周次和教室。
          const siblings = detail.children;
          const start = siblings.indexOf(span);
          if (start < 0) fail();
          let end = siblings.findIndex((node, i) => i > start && node.type === 'tag' && node.name === 'span');
          if (end < 0) end = siblings.length;
          const fonts = D.getElementsByTagName('font', siblings.slice(start + 1, end), true);
          const value = (title: string) => fonts.find((el) => el.attribs.title === title);
          const schedule = value('周次(节次)');
          const timing = schedule && /^(.*)[\[【](\d{1,2}(?:-\d{1,2})+)节[\]】]$/.exec(text(schedule));
          if (!timing) fail();
          const periods = timing[2].split('-').map(Number);
          const startPeriod = periods[0], endPeriod = periods[periods.length - 1];
          if (periods.length > 2 && !periods.every((value, i) => i === 0 || value === periods[i - 1] + 1)) fail();
          if (startPeriod < 1 || endPeriod > 20 || startPeriod > endPeriod) fail();
          const name = checked(text(span)); if (!name) fail();
          courses.push({ id: `${semesterId}:course:${courses.length + 1}`, semesterId, name,
            teacher: value('老师') ? checked(text(value('老师')!)) : '', location: value('教室') ? checked(text(value('教室')!)) : '',
            weekday: (index + 1) as Weekday, startPeriod, endPeriod, weeks: parseWeeks(timing[1]) });
        }
      }
    });
  }
  if (rows.length < 2) fail();
  return courses;
}
function dataRows(html: string, required: string[]) {
  const doc = academicDocument(html), grid = table(doc, 'dataList');
  const rows = D.getElementsByTagName('tr', grid.children, true).map(cells);
  if (!rows.length) fail();
  const headings = rows[0].map(text);
  if (required.some((label) => headings.filter((heading) => heading === label).length !== 1)) fail();
  // 录制样本为无分页的完整表；避免将未知分页结果当成完整学期。
  const pageCount = /共\s*(\d+)\s*页/.exec(D.innerText(doc));
  if ((pageCount && Number(pageCount[1]) > 1) || D.getElementsByTagName('a', doc.children, true).some((el) => /下一页/.test(text(el)))) fail();
  return rows.slice(1).filter((row) => {
    if (row.length === 1 && row[0].attribs.colspan && /^(暂无数据|暂无记录|无记录|没有数据|未查询到.*|没有查询到.*)$/.test(text(row[0]))) return false;
    if (row.length !== headings.length) fail();
    return true;
  }).map((row) => Object.fromEntries(headings.map((heading, i) => [heading, checked(text(row[i]))])));
}
const number = (value: string): number | null => {
  if (!value || value === '--' || value === '-') return null;
  if (!/^\d+(?:\.\d+)?$/.test(value)) return fail();
  const result = Number(value);
  if (!Number.isFinite(result)) fail();
  return result;
};
export function parseExams(html: string, semesterId: string): Exam[] {
  return dataRows(html, ['课程名称', '考试时间', '考场', '座位号']).map((row, index) => {
    const value = row['考试时间'];
    const match = /^(\d{4}-\d{2}-\d{2})\s+(\d{1,2}:\d{2})\s*[~～\-—]\s*(\d{1,2}:\d{2})$/.exec(value);
    if (value && !/^(待定|未安排|--)$/.test(value) && !match) fail();
    let date: string | null = null, startTime: string | null = null, endTime: string | null = null;
    if (match) {
      date = match[1]; startTime = match[2].padStart(5, '0'); endTime = match[3].padStart(5, '0');
      const parsedDate = new Date(`${date}T00:00:00Z`);
      if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date || ![startTime, endTime].every((time) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) || startTime >= endTime) fail();
    }
    if (!row['课程名称']) fail();
    return { id: `${semesterId}:exam:${index + 1}`, semesterId, courseName: row['课程名称'], date, startTime, endTime,
      location: row['考场'], seat: row['座位号'] || null };
  });
}
export function parseGrades(html: string, semester: Semester): Grade[] {
  return dataRows(html, ['开课学期', '课程名称', '成绩', '学分', '绩点']).map((row, index) => {
    if (![semester.id, semester.name].some((value) => normalized(value) === normalized(row['开课学期']))) throw new EduDataError('semester');
    if (!row['课程名称']) fail();
    const scoreText = row['成绩'];
    const courseNature = row['课程性质'];
    return {
      id: `${semester.id}:grade:${index + 1}`, semesterId: semester.id, courseName: row['课程名称'],
      score: /^\d+(\.\d+)?$/.test(scoreText) ? number(scoreText) : scoreText || null,
      credits: number(row['学分']), gradePoint: number(row['绩点']),
      ...(courseNature ? { courseNature } : {}),
    };
  });
}

function validCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

/** 解析 /jsxsd/kscj/djkscj_list 双表头（rowspan/colspan）等级考试成绩表。 */
export function parseLevelExams(html: string): LevelExam[] {
  const doc = academicDocument(html), grid = table(doc, 'dataList');
  const rows = D.getElementsByTagName('tr', grid.children, true).map(cells);
  if (rows.length < 2) fail();
  if (rows[0].map(text).join('|') !== '序号|考级课程(等级)|分数类成绩|等级类成绩|考级时间') fail();
  if (rows[1].map(text).join('|') !== '笔试|机试|总成绩|笔试|机试|总成绩') fail();
  const pageCount = /共\s*(\d+)\s*页/.exec(D.innerText(doc));
  if ((pageCount && Number(pageCount[1]) > 1) || D.getElementsByTagName('a', doc.children, true).some((el) => /下一页/.test(text(el)))) fail();
  return rows.slice(2).filter((row) => {
    if (row.length === 1 && row[0].attribs.colspan && /^(暂无数据|暂无记录|无记录|没有数据|未查询到.*|没有查询到.*)$/.test(text(row[0]))) return false;
    if (row.length !== 9) fail();
    return true;
  }).map((row, index) => {
    const values = row.map((cell) => checked(text(cell)));
    const courseName = values[1];
    if (!courseName) fail();
    const examDate = values[8] || null;
    if (examDate && !validCalendarDate(examDate)) fail();
    const clean = (cellValue: string) => cellValue || null;
    return {
      id: `level-exam:${index + 1}`,
      courseName,
      writtenScore: clean(values[2]),
      machineScore: clean(values[3]),
      totalScore: clean(values[4]),
      writtenLevel: clean(values[5]),
      machineLevel: clean(values[6]),
      totalLevel: clean(values[7]),
      examDate,
    };
  });
}
