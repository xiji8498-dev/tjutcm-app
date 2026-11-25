/** 演示与真实客户端共用的领域类型；日期为 ISO 格式，时间为当地 HH:mm。 */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface PeriodTime {
  period: number;
  startTime: string;
  endTime: string;
}

export interface Semester {
  id: string;
  name: string;
  startDate: string | null;
  endDate: string | null;
  weekCount: number | null;
  current?: boolean;
  /** 仅在教务 HTML 明确给出节次与钟点映射时保存，缺失时使用独立配置。 */
  periodTimes?: PeriodTime[];
}

export interface Course {
  id: string;
  semesterId: string;
  name: string;
  teacher: string;
  location: string;
  weekday: Weekday;
  startPeriod: number;
  endPeriod: number;
  weeks: number[];
}

export interface Exam {
  id: string;
  semesterId: string;
  courseName: string;
  date: string | null;
  startTime: string | null;
  endTime: string | null;
  location: string;
  seat: string | null;
}

export interface Grade {
  id: string;
  semesterId: string;
  courseName: string;
  credits: number | null;
  score: number | string | null;
  gradePoint: number | null;
  courseNature?: string;
}

export interface LevelExam {
  id: string;
  courseName: string;
  writtenScore: string | null;
  machineScore: string | null;
  totalScore: string | null;
  writtenLevel: string | null;
  machineLevel: string | null;
  totalLevel: string | null;
  examDate: string | null;
}

export interface Credentials {
  account: string;
  password: string;
}

/** 本地验证码挑战标识不包含服务器 Cookie；图片仅保存在内存。 */
export interface LoginChallenge {
  id: string;
  imageDataUri: string;
}

export interface LoginAnswer {
  challengeId: string;
  captcha: string;
}

/** 会话的非敏感信息；Cookie、Token 不属于展示数据。 */
export interface EduSession {
  accountId: string;
  displayName: string;
}

export interface AcademicScope {
  accountId: string;
  semesterId: string;
}

export interface AcademicSnapshot {
  semester: Semester;
  courses: Course[];
  exams: Exam[];
  grades: Grade[];
  levelExams?: LevelExam[];
}

export interface CachedSnapshot {
  scope: AcademicScope;
  schemaVersion: number;
  lastSyncAt: string;
  data: AcademicSnapshot;
}
