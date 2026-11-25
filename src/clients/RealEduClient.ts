import type { Semester } from '@/types/edu';
import { JiaowuEduClient } from './JiaowuEduClient';
import { examQuery, gradeQuery, parseExams, parseGrades, parseLevelExams, parseSemesters, parseTimetable, selectedSemester, timetableQuery, timetableShowsAllWeeks } from './jiaowu/academic';
import { EduDataError } from './jiaowu/EduDataError';
import { replyText, type HttpReply, type SessionHttp } from './jiaowu/http';
import { JIAOWU_BASE } from './jiaowu/protocol';

export const EDU_PATHS = {
  timetable: 'xskb/xskb_list.do', examQuery: 'xsks/xsksap_query', exams: 'xsks/xsksap_list',
  gradeQuery: 'kscj/cjcx_query', grades: 'kscj/cjcx_list', levelExams: 'kscj/djkscj_list',
} as const;

function html(reply: HttpReply, path: string): string {
  const actualPath = new URL(reply.url).pathname;
  if (actualPath === '/jsxsd/' || actualPath === '/jsxsd/xk/LoginToXk' || (reply.location && /(?:LoginToXk|\/jsxsd\/$)/.test(reply.location))) throw new EduDataError('expired');
  if (reply.status !== 200 || actualPath !== `/jsxsd/${path}` || !/text\/html/i.test(reply.contentType)) throw new EduDataError('schema');
  return replyText(reply);
}
async function get(http: SessionHttp, signal: AbortSignal, path: string) {
  return html(await http.get(`${JIAOWU_BASE}${path}`, signal), path);
}
async function post(http: SessionHttp, signal: AbortSignal, path: string, fields: Record<string, string>) {
  const referer = path === EDU_PATHS.exams ? EDU_PATHS.examQuery : path === EDU_PATHS.grades ? EDU_PATHS.gradeQuery : path;
  return html(await http.once(`${JIAOWU_BASE}${path}`, signal, new URLSearchParams(fields).toString(), `${JIAOWU_BASE}${referer}`), path);
}

/** 方案 A：仅请求录制证明的只读查询接口，不执行网页脚本。 */
export class RealEduClient extends JiaowuEduClient {
  private semesters: Semester[] = [];

  override async logout(): Promise<void> { this.semesters = []; await super.logout(); }

  override async getSemesters(signal?: AbortSignal): Promise<Semester[]> {
    const values = await this.readAuthenticated(async (http, signal) => parseSemesters(await get(http, signal, EDU_PATHS.timetable)), signal);
    this.semesters = values;
    return values.map((value) => ({ ...value }));
  }
  private semester(id: string): Semester {
    const value = this.semesters.find((semester) => semester.id === id);
    if (!value) throw new EduDataError('semester');
    return value;
  }
  override async getTimetable(semesterId: string, signal?: AbortSignal) {
    return this.readAuthenticated(async (http, signal) => {
      const semester = this.semester(semesterId);
      let page = await get(http, signal, EDU_PATHS.timetable);
      if (selectedSemester(page) !== semesterId || !timetableShowsAllWeeks(page)) {
        page = await post(http, signal, EDU_PATHS.timetable, timetableQuery(page, semester));
      }
      if (selectedSemester(page) !== semesterId || !timetableShowsAllWeeks(page)) throw new EduDataError('semester');
      return parseTimetable(page, semesterId);
    }, signal);
  }
  override async getExams(semesterId: string, signal?: AbortSignal) {
    return this.readAuthenticated(async (http, signal) => {
      const semester = this.semester(semesterId);
      const query = examQuery(await get(http, signal, EDU_PATHS.examQuery), semester);
      return parseExams(await post(http, signal, EDU_PATHS.exams, query), semesterId);
    }, signal);
  }
  override async getGrades(semesterId: string, signal?: AbortSignal) {
    return this.readAuthenticated(async (http, signal) => {
      const semester = this.semester(semesterId);
      const query = gradeQuery(await get(http, signal, EDU_PATHS.gradeQuery), semester);
      return parseGrades(await post(http, signal, EDU_PATHS.grades, query), semester);
    }, signal);
  }
  override async getLevelExams(signal?: AbortSignal) {
    return this.readAuthenticated(async (http, signal) => parseLevelExams(await get(http, signal, EDU_PATHS.levelExams)), signal);
  }
}
