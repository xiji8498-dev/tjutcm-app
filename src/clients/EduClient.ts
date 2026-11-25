import type { Course, Credentials, EduSession, Exam, Grade, LevelExam, LoginAnswer, Semester } from '@/types/edu';

/** 所有教务读取均经过此接口；不包含提交作业、签到等写操作。 */
export interface EduClient {
  login(credentials: Credentials, answer?: LoginAnswer): Promise<EduSession>;
  logout(): Promise<void>;
  getSemesters(signal?: AbortSignal): Promise<Semester[]>;
  getTimetable(semesterId: string, signal?: AbortSignal): Promise<Course[]>;
  getExams(semesterId: string, signal?: AbortSignal): Promise<Exam[]>;
  getGrades(semesterId: string, signal?: AbortSignal): Promise<Grade[]>;
  getLevelExams(signal?: AbortSignal): Promise<LevelExam[]>;
}
