import { demoData } from '@/mock/demoData';
import type { AcademicSnapshot, Course, Credentials, EduSession, Exam, Grade, LevelExam, Semester } from '@/types/edu';
import type { EduClient } from './EduClient';

/** 只使用本地虚构数据；不校验、不保存、不记录传入的凭据。 */
export class MockEduClient implements EduClient {
  private readonly data: AcademicSnapshot;

  constructor(data: AcademicSnapshot = demoData) {
    this.data = this.copy(data);
  }

  async login(_credentials: Credentials): Promise<EduSession> {
    return { accountId: 'demo-student', displayName: '演示同学' };
  }

  async logout(): Promise<void> {
    // 演示客户端没有网络会话或持久凭据。
  }

  async getSemesters(): Promise<Semester[]> {
    return this.copy([this.data.semester]);
  }

  async getTimetable(semesterId: string): Promise<Course[]> {
    this.assertSemester(semesterId);
    return this.copy(this.data.courses);
  }

  async getExams(semesterId: string): Promise<Exam[]> {
    this.assertSemester(semesterId);
    return this.copy(this.data.exams);
  }

  async getGrades(semesterId: string): Promise<Grade[]> {
    this.assertSemester(semesterId);
    return this.copy(this.data.grades);
  }

  async getLevelExams(): Promise<LevelExam[]> {
    return this.copy(this.data.levelExams ?? []);
  }

  private assertSemester(semesterId: string): void {
    if (semesterId !== this.data.semester.id) {
      throw new Error('演示客户端不支持该学期');
    }
  }

  private copy<T>(value: T): T {
    // 数据限定为 JSON 领域模型，避免调用方修改共享演示数据。
    return JSON.parse(JSON.stringify(value)) as T;
  }
}
