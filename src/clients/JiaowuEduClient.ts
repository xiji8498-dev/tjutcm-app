import { NotImplementedError } from '@/shared/NotImplementedError';
import type { Course, Credentials, EduSession, Exam, Grade, Semester } from '@/types/edu';
import type { EduClient } from './EduClient';

/** 未接入真实协议，禁止在此阶段推测学校接口。 */
export class JiaowuEduClient implements EduClient {
  async login(_credentials: Credentials): Promise<EduSession> {
    throw new NotImplementedError('教务登录');
  }

  async logout(): Promise<void> {
    throw new NotImplementedError('教务退出');
  }

  async getSemesters(): Promise<Semester[]> {
    throw new NotImplementedError('学期读取');
  }

  async getTimetable(_semesterId: string): Promise<Course[]> {
    throw new NotImplementedError('课表读取');
  }

  async getExams(_semesterId: string): Promise<Exam[]> {
    throw new NotImplementedError('考试读取');
  }

  async getGrades(_semesterId: string): Promise<Grade[]> {
    throw new NotImplementedError('成绩读取');
  }
}
