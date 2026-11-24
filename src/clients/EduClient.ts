import type { Course, Credentials, EduSession, Exam, Grade, LoginAnswer, Semester } from '@/types/edu';

/** 所有教务读取均经过此接口；不包含提交作业、签到等写操作。 */
export interface EduClient {
  login(credentials: Credentials, answer?: LoginAnswer): Promise<EduSession>;
  logout(): Promise<void>;
  getSemesters(): Promise<Semester[]>;
  getTimetable(semesterId: string): Promise<Course[]>;
  getExams(semesterId: string): Promise<Exam[]>;
  getGrades(semesterId: string): Promise<Grade[]>;
}
