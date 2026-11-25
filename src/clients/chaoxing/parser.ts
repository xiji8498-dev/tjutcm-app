import { parseDocument } from 'htmlparser2';
import { findAll, getAttributeValue, textContent } from 'domutils';
import type { Element, AnyNode } from 'domhandler';
import { ChaoxingError, mapSafeLoginFailureHint } from './ChaoxingError';
import { isChaoxingHost, normalizeChaoxingUrl } from './http';
import type {
  ChaoxingCourse,
  ChaoxingExam,
  ChaoxingExamStatus,
  ChaoxingHomework,
  ChaoxingHomeworkStatus,
} from '@/types/chaoxing';

export interface ChaoxingLoginFormSpec {
  fields: {
    fid: string;
    pid: string;
    refer: string;
    forbidotherlogin: string;
    t: string;
    doubleFactorLogin: string;
    independentId: string;
    independentNameId: string;
    validate: string;
  };
  needVcode: boolean;
  loginScriptUrl: string | null;
}

export interface ChaoxingLoginResult {
  redirectUrl: string | null;
}

export interface ChaoxingCourseNav {
  homeworkUrl: string | null;
  examUrl: string | null;
}

function cleanText(raw: string): string {
  return raw.replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim();
}

function hasClass(el: Element, className: string): boolean {
  const raw = getAttributeValue(el, 'class');
  if (!raw) return false;
  return raw.split(/\s+/).includes(className);
}

export function isChaoxingLoginHtml(html: string): boolean {
  return (
    /passport2\.chaoxing\.com\/fanyalogin/i.test(html) ||
    (/id=["']userLogin["']/i.test(html) && /id=["']pwd["']/i.test(html)) ||
    (/<title>\s*登录\s*<\/title>/i.test(html) && /fanyalogin|phoneLogin/i.test(html))
  );
}

function collectInputMap(nodes: AnyNode[]): Map<string, string> {
  const map = new Map<string, string>();
  const inputs = findAll((el) => el.name === 'input', nodes);
  for (const input of inputs) {
    const id = getAttributeValue(input, 'id')?.trim();
    const name = getAttributeValue(input, 'name')?.trim();
    const value = getAttributeValue(input, 'value') ?? '';
    if (id && !map.has(id)) map.set(id, value);
    if (name && !map.has(name)) map.set(name, value);
  }
  return map;
}

export function parseChaoxingLoginForm(html: string, baseUrl: string): ChaoxingLoginFormSpec {
  const doc = parseDocument(html);
  const inputs = collectInputMap(doc.children);
  const hasPhoneInput =
    inputs.has('phone') ||
    inputs.has('uname') ||
    findAll((el) => el.name === 'form' && getAttributeValue(el, 'id') === 'userLogin', doc.children).length > 0;

  if (!hasPhoneInput) {
    throw new ChaoxingError('schema');
  }

  let loginScriptUrl: string | null = null;
  const scripts = findAll((el) => el.name === 'script', doc.children);
  for (const script of scripts) {
    const src = getAttributeValue(script, 'src')?.trim();
    if (src && /\/js\/fanya\/login\.js/i.test(src)) {
      try {
        const resolved = normalizeChaoxingUrl(src, baseUrl);
        loginScriptUrl = resolved.toString();
      } catch {
        loginScriptUrl = null;
      }
      break;
    }
  }

  const needVcodeVal = inputs.get('needVcode')?.trim() ?? '';

  return {
    fields: {
      fid: inputs.get('fid') ?? '-1',
      pid: inputs.get('pid') ?? '-1',
      refer: inputs.get('refer') || 'https://i.mooc.chaoxing.com',
      forbidotherlogin: inputs.get('forbidotherlogin') ?? '0',
      t: inputs.get('t') || 'true',
      doubleFactorLogin: inputs.get('doubleFactorLogin') ?? '0',
      independentId: inputs.get('independentId') ?? '0',
      independentNameId: inputs.get('independentNameId') ?? '0',
      validate: inputs.get('validate') ?? '',
    },
    needVcode: needVcodeVal === '1' || needVcodeVal.toLowerCase() === 'true',
    loginScriptUrl,
  };
}

function safeDecodeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (/^https?%3A%2F%2F/i.test(trimmed)) {
    try {
      return decodeURIComponent(trimmed);
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

export function parseChaoxingLoginResult(bodyText: string): ChaoxingLoginResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(bodyText);
  } catch {
    throw new ChaoxingError('schema');
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new ChaoxingError('schema');
  }

  const record = parsed as Record<string, unknown>;
  const status = record.status === true || record.status === 'true';

  if (status) {
    if (record.containTwoFactorLogin === true || record.containTwoFactorLogin === 'true') {
      throw new ChaoxingError('verification_required');
    }
    let redirectUrl: string | null = null;
    if (typeof record.url === 'string' && record.url.trim()) {
      const candidate = safeDecodeUrl(record.url);
      try {
        const normalized = normalizeChaoxingUrl(candidate);
        if (isChaoxingHost(normalized.hostname)) {
          redirectUrl = normalized.toString();
        }
      } catch {
        redirectUrl = null;
      }
    }
    return { redirectUrl };
  }

  if (record.needVcode === 1 || record.needVcode === '1' || record.needVcode === true) {
    throw new ChaoxingError('verification_required');
  }
  if (record.weakpwd === 1 || record.weakpwd === '1' || record.weakpwd === true) {
    throw new ChaoxingError('weak_password');
  }

  throw new ChaoxingError('credentials', mapSafeLoginFailureHint(record.msg2 ?? record.mes));
}

export function parseCourseListQueryParams(html: string): Record<string, string> {
  if (isChaoxingLoginHtml(html)) {
    throw new ChaoxingError('expired');
  }
  const doc = parseDocument(html);
  const inputs = collectInputMap(doc.children);
  return {
    courseType: inputs.get('courseType') ?? '1',
    courseFolderId: inputs.get('courseFolderId') ?? '0',
    baseEducation: inputs.get('baseEducation') ?? '0',
    superstarClass: inputs.get('superstarClass') ?? '',
    courseFolderSize: inputs.get('courseFolderSize') ?? '0',
  };
}

export function parseChaoxingCourseList(html: string, baseUrl: string): ChaoxingCourse[] {
  if (isChaoxingLoginHtml(html)) {
    throw new ChaoxingError('expired');
  }

  const doc = parseDocument(html);
  const courseListUl = findAll(
    (el) => el.name === 'ul' && (getAttributeValue(el, 'id') === 'courseList' || hasClass(el, 'course-list')),
    doc.children,
  );
  const emptyMarker =
    findAll((el) => hasClass(el, 'not-course') || hasClass(el, 'null-data'), doc.children).length > 0 ||
    /暂无课程/.test(html);

  if (courseListUl.length === 0 && !emptyMarker) {
    throw new ChaoxingError('schema');
  }
  if (courseListUl.length === 0) {
    return [];
  }

  const items = findAll((el) => el.name === 'li' && hasClass(el, 'course'), courseListUl);
  const courses: ChaoxingCourse[] = [];
  const seen = new Set<string>();

  for (const li of items) {
    const localInputs = collectInputMap(li.children);
    const courseId = (getAttributeValue(li, 'courseid') ?? localInputs.get('courseId') ?? '').trim();
    const clazzId = (getAttributeValue(li, 'clazzid') ?? localInputs.get('clazzId') ?? '').trim();
    const personId = (getAttributeValue(li, 'personid') ?? '').trim();
    if (!courseId || !clazzId) continue;

    const uniqueKey = `${courseId}-${clazzId}`;
    if (seen.has(uniqueKey)) continue;

    const nameEl = findAll((el) => hasClass(el, 'course-name'), li.children)[0];
    const name = cleanText(
      (nameEl ? getAttributeValue(nameEl, 'title') || textContent(nameEl) : '') || '',
    );
    if (!name) continue;

    const teacherEl =
      findAll((el) => el.name === 'p' && hasClass(el, 'line2'), li.children)[0] ??
      findAll((el) => el.name === 'p' && hasClass(el, 'color3'), li.children)[0];
    const teacher = cleanText(
      (teacherEl ? getAttributeValue(teacherEl, 'title') || textContent(teacherEl) : '') || '任课教师',
    );

    const anchors = findAll((el) => el.name === 'a' && !!getAttributeValue(el, 'href'), li.children);
    let entryUrl: string | undefined;
    let cpi = personId || '0';

    for (const anchor of anchors) {
      const href = getAttributeValue(anchor, 'href')?.trim() ?? '';
      if (!href || href.startsWith('javascript:')) continue;
      if (/stucoursemiddle|mycourse\/stu/i.test(href)) {
        try {
          const normalized = normalizeChaoxingUrl(href, baseUrl);
          entryUrl = normalized.toString();
          cpi = normalized.searchParams.get('cpi') || cpi;
          break;
        } catch {
          // 跳过非学习通或无效链接
        }
      }
    }

    const endedTip = findAll((el) => hasClass(el, 'not-open-tip'), li.children);
    const ended =
      endedTip.length > 0 ||
      endedTip.some((el) => /结束|结课/.test(textContent(el))) ||
      /课程已结束/.test(textContent(li));

    seen.add(uniqueKey);
    courses.push({
      id: uniqueKey,
      courseId,
      clazzId,
      cpi,
      name,
      teacher,
      entryUrl,
      ended,
    });
  }

  return courses;
}

export function parseChaoxingCourseNav(html: string, baseUrl: string): ChaoxingCourseNav {
  if (isChaoxingLoginHtml(html)) {
    throw new ChaoxingError('expired');
  }

  const doc = parseDocument(html);
  const navContainers = findAll((el) => hasClass(el, 'stuNavigationList'), doc.children);
  const inputs = collectInputMap(doc.children);

  const courseid = inputs.get('courseid') ?? inputs.get('courseId') ?? '';
  const clazzid = inputs.get('clazzid') ?? inputs.get('clazzId') ?? '';
  if (navContainers.length === 0 && !courseid) {
    throw new ChaoxingError('schema');
  }

  const cpi = inputs.get('cpi') ?? '0';
  const enc = inputs.get('enc') ?? '';
  const userId = inputs.get('userId') ?? '';
  const openc = inputs.get('openc') ?? '';
  const workEnc = inputs.get('workEnc') ?? '';
  const examEnc = inputs.get('examEnc') ?? '';
  const t = inputs.get('t') ?? '1';
  const enc2 = inputs.get('enc2') ?? '';

  const findNavDataUrl = (dataname: string): string | null => {
    const li = findAll(
      (el) => el.name === 'li' && getAttributeValue(el, 'dataname') === dataname,
      navContainers.length > 0 ? navContainers : doc.children,
    )[0];
    if (!li) return null;
    const anchor = findAll((el) => el.name === 'a', li.children)[0];
    if (!anchor) return null;
    const raw = (getAttributeValue(anchor, 'data-url') ?? getAttributeValue(anchor, 'href') ?? '').trim();
    if (!raw || raw.startsWith('javascript:')) return null;
    return raw;
  };

  let homeworkUrl: string | null = null;
  const rawWorkUrl = findNavDataUrl('zy');
  if (rawWorkUrl && courseid && clazzid) {
    const url = normalizeChaoxingUrl(rawWorkUrl, baseUrl);
    if (!url.searchParams.has('courseId')) url.searchParams.set('courseId', courseid);
    if (!url.searchParams.has('classId')) url.searchParams.set('classId', clazzid);
    if (!url.searchParams.has('cpi')) url.searchParams.set('cpi', cpi);
    if (!url.searchParams.has('ut')) url.searchParams.set('ut', 's');
    if (t && !url.searchParams.has('t')) url.searchParams.set('t', t);
    if (enc && !url.searchParams.has('stuenc')) url.searchParams.set('stuenc', enc);
    if (workEnc && !url.searchParams.has('enc')) url.searchParams.set('enc', workEnc);
    homeworkUrl = url.toString();
  }

  let examUrl: string | null = null;
  const rawExamUrl = findNavDataUrl('ks');
  if (rawExamUrl && courseid && clazzid) {
    const url = normalizeChaoxingUrl(rawExamUrl, baseUrl);
    if (!url.searchParams.has('courseid')) url.searchParams.set('courseid', courseid);
    if (!url.searchParams.has('clazzid')) url.searchParams.set('clazzid', clazzid);
    if (!url.searchParams.has('cpi')) url.searchParams.set('cpi', cpi);
    if (!url.searchParams.has('ut')) url.searchParams.set('ut', 's');
    if (t && !url.searchParams.has('t')) url.searchParams.set('t', t);
    if (userId && !url.searchParams.has('userId')) url.searchParams.set('userId', userId);
    if (enc2 && !url.searchParams.has('enc2')) url.searchParams.set('enc2', enc2);
    if (enc && !url.searchParams.has('stuenc')) url.searchParams.set('stuenc', enc);
    if (examEnc && !url.searchParams.has('enc')) url.searchParams.set('enc', examEnc);
    if (openc && !url.searchParams.has('openc')) url.searchParams.set('openc', openc);
    examUrl = url.toString();
  }

  return { homeworkUrl, examUrl };
}

function pad2(value: string): string {
  return value.padStart(2, '0');
}

export function normalizeChaoxingDateTime(raw: string): string | null {
  const match = raw
    .trim()
    .match(/^(20\d{2})[-./](\d{1,2})[-./](\d{1,2})(?:\s+(\d{1,2}):(\d{2})(?::\d{2})?)?$/);
  if (!match) return null;
  const [, year, month, day, hour, minute] = match;
  if (hour !== undefined && minute !== undefined) {
    return `${year}-${pad2(month)}-${pad2(day)} ${pad2(hour)}:${minute}`;
  }
  return `${year}-${pad2(month)}-${pad2(day)} 23:59`;
}

function extractDateTimes(text: string): string[] {
  const matches = text.match(/20\d{2}[-./]\d{1,2}[-./]\d{1,2}(?:\s+\d{1,2}:\d{2}(?::\d{2})?)?/g) ?? [];
  const results: string[] = [];
  for (const item of matches) {
    const normalized = normalizeChaoxingDateTime(item);
    if (normalized) results.push(normalized);
  }
  return results;
}

function normalizeHomeworkStatus(rawStatus: string, scoreText: string): ChaoxingHomeworkStatus {
  const combined = `${rawStatus} ${scoreText}`;
  if (/已批阅|已批改|\d+(?:\.\d+)?\s*分/.test(combined)) {
    return 'graded';
  }
  if (/待批阅|已交|已提交|已完成/.test(rawStatus)) {
    return 'submitted';
  }
  return 'unsubmitted';
}

function normalizeExamStatus(rawStatus: string, scoreText: string): ChaoxingExamStatus {
  const combined = `${rawStatus} ${scoreText}`;
  if (/未开始|尚未开始/.test(rawStatus)) return 'upcoming';
  if (/进行中|考试中|作答中/.test(rawStatus)) return 'in_progress';
  if (/已完成|已交|已提交|待批阅|已批阅|已批改|\d+(?:\.\d+)?\s*分/.test(combined)) {
    return 'completed';
  }
  if (/已过期|已结束|缺考|超时/.test(rawStatus)) return 'expired';
  return 'pending';
}

function extractTaskIdFromElement(li: Element, fallbackPrefix: string, index: number): string {
  const dataAttr = getAttributeValue(li, 'data')?.trim() ?? '';
  if (dataAttr) {
    const specificMatch = dataAttr.match(
      /(?:^|[?&])(?:workId|taskrefId|examId|paperId|testPaperId|examRelationId)=([A-Za-z0-9_-]+)/i,
    );
    if (specificMatch) return `${fallbackPrefix}-${specificMatch[1]}`;
    const genericIdMatch = dataAttr.match(/(?:^|[?&])id=([A-Za-z0-9_-]+)/i);
    if (genericIdMatch) return `${fallbackPrefix}-${genericIdMatch[1]}`;
  }
  const onclickNodes = findAll((el) => !!getAttributeValue(el, 'onclick'), [li]);
  for (const node of onclickNodes) {
    const onclick = getAttributeValue(node, 'onclick') ?? '';
    const fnIdMatch = onclick.match(/(?:goTest|lookUpPaper|answerList|viewPaper)\([^)]*?['"]?(\d{4,})['"]?/);
    if (fnIdMatch) return `${fallbackPrefix}-${fnIdMatch[1]}`;
  }
  return `${fallbackPrefix}-${index + 1}`;
}

function extractItemTitle(li: Element): string {
  const rightContent = findAll((el) => hasClass(el, 'right-content'), li.children)[0];
  const scope = rightContent ? rightContent.children : li.children;

  const titleCandidates = findAll(
    (el) =>
      (el.name === 'p' || el.name === 'span' || el.name === 'h3' || el.name === 'a') &&
      (hasClass(el, 'overHidden2') || hasClass(el, 'titTxt')),
    scope,
  );
  if (titleCandidates.length > 0) {
    return cleanText(textContent(titleCandidates[0]));
  }

  const paragraphs = findAll(
    (el) => el.name === 'p' && !hasClass(el, 'status') && !hasClass(el, 'time'),
    scope,
  );
  for (const p of paragraphs) {
    const text = cleanText(textContent(p));
    if (text) return text;
  }
  return '';
}

function validateTaskListDocument(html: string) {
  if (isChaoxingLoginHtml(html)) {
    throw new ChaoxingError('expired');
  }
  const doc = parseDocument(html);
  const taskContainers = findAll((el) => hasClass(el, 'task-list'), doc.children);
  if (taskContainers.length === 0) {
    throw new ChaoxingError('schema');
  }
  const bottomLists = findAll((el) => hasClass(el, 'bottomList'), taskContainers);
  const items =
    bottomLists.length > 0
      ? findAll((el) => el.name === 'li', bottomLists)
      : [];
  return { taskContainers, items };
}

export function parseChaoxingHomeworkList(
  html: string,
  course: Pick<ChaoxingCourse, 'courseId' | 'clazzId' | 'name'>,
): ChaoxingHomework[] {
  const { items } = validateTaskListDocument(html);
  if (items.length === 0) return [];

  const list: ChaoxingHomework[] = [];
  items.forEach((li, index) => {
    const title = extractItemTitle(li);
    if (!title) return;

    const statusEl = findAll((el) => hasClass(el, 'status'), li.children)[0];
    const scoreEl = findAll((el) => hasClass(el, 'numspan'), li.children)[0];
    const timeEls = findAll((el) => hasClass(el, 'time'), li.children);

    const statusLabel = cleanText(statusEl ? textContent(statusEl) : '');
    const scoreText = cleanText(scoreEl ? textContent(scoreEl) : '');
    const status = normalizeHomeworkStatus(statusLabel, scoreText);
    const rawStatus = cleanText([statusLabel, scoreText].filter(Boolean).join(' ')) || '未交';

    const fullText = cleanText(
      timeEls.length > 0 ? timeEls.map((el) => textContent(el)).join(' ') : textContent(li),
    );
    const explicitDeadlineMatch = fullText.match(
      /截止(?:时间)?[：:\s]*(20\d{2}[-./]\d{1,2}[-./]\d{1,2}(?:\s+\d{1,2}:\d{2}(?::\d{2})?)?)/,
    );
    let deadline: string | null = null;
    if (explicitDeadlineMatch) {
      deadline = normalizeChaoxingDateTime(explicitDeadlineMatch[1]);
    } else {
      const timestamps = extractDateTimes(fullText);
      if (timestamps.length >= 2) {
        deadline = timestamps[timestamps.length - 1];
      } else if (timestamps.length === 1) {
        deadline = timestamps[0];
      }
    }

    const remainingMatch = cleanText(textContent(li)).match(/(剩余\s*\d+[^<\n\r，。；]*)/);
    const remainingText = remainingMatch ? cleanText(remainingMatch[1]) : null;

    list.push({
      id: extractTaskIdFromElement(li, `hw-${course.courseId}-${course.clazzId}`, index),
      courseId: course.courseId,
      clazzId: course.clazzId,
      courseName: course.name,
      title,
      status,
      rawStatus,
      deadline,
      remainingText,
    });
  });

  return list;
}

export function parseChaoxingExamList(
  html: string,
  course: Pick<ChaoxingCourse, 'courseId' | 'clazzId' | 'name'>,
): ChaoxingExam[] {
  const { items } = validateTaskListDocument(html);
  if (items.length === 0) return [];

  const list: ChaoxingExam[] = [];
  items.forEach((li, index) => {
    const title = extractItemTitle(li);
    if (!title) return;

    const statusEl = findAll((el) => hasClass(el, 'status'), li.children)[0];
    const scoreEl = findAll((el) => hasClass(el, 'numspan'), li.children)[0];
    const timeEls = findAll((el) => hasClass(el, 'time'), li.children);

    const statusLabel = cleanText(statusEl ? textContent(statusEl) : '');
    const scoreText = cleanText(scoreEl ? textContent(scoreEl) : '');
    const status = normalizeExamStatus(statusLabel, scoreText);
    const rawStatus = cleanText([statusLabel, scoreText].filter(Boolean).join(' ')) || '待做';

    const rawTimeBlock = cleanText(
      timeEls.length > 0 ? timeEls.map((el) => textContent(el)).join(' ') : '',
    );
    const searchTarget = rawTimeBlock || cleanText(textContent(li));
    const timestamps = extractDateTimes(searchTarget);

    let startTime: string | null = null;
    let endTime: string | null = null;
    if (timestamps.length >= 2) {
      startTime = timestamps[0];
      endTime = timestamps[1];
    } else if (timestamps.length === 1) {
      const sameDayEndMatch = searchTarget.match(
        /(20\d{2}[-./]\d{1,2}[-./]\d{1,2})\s+\d{1,2}:\d{2}(?::\d{2})?\s*(?:至|-|~|—)\s*(\d{1,2}:\d{2})/,
      );
      if (sameDayEndMatch) {
        startTime = timestamps[0];
        const datePrefix = timestamps[0].slice(0, 10);
        const [endHour, endMinute] = sameDayEndMatch[2].split(':');
        endTime = `${datePrefix} ${pad2(endHour)}:${endMinute}`;
      } else if (/截止|结束/.test(searchTarget)) {
        endTime = timestamps[0];
      } else {
        startTime = timestamps[0];
      }
    }

    const timeText =
      startTime && endTime
        ? `${startTime} 至 ${endTime}`
        : rawTimeBlock.replace(/^考试时间[：:\s]*/, '').trim() || startTime || endTime || null;

    list.push({
      id: extractTaskIdFromElement(li, `exam-${course.courseId}-${course.clazzId}`, index),
      courseId: course.courseId,
      clazzId: course.clazzId,
      courseName: course.name,
      title,
      status,
      rawStatus,
      startTime,
      endTime,
      timeText,
    });
  });

  return list;
}
