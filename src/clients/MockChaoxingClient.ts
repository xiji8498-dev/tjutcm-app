import { chaoxingDemoData } from '@/mock/chaoxingDemoData';
import { maskChaoxingPhone } from './chaoxing/crypto';
import type { ChaoxingClient } from './ChaoxingClient';
import type {
  ChaoxingCourse,
  ChaoxingCourseTasks,
  ChaoxingSession,
  ChaoxingSnapshot,
} from '@/types/chaoxing';
import type { Credentials } from '@/types/edu';

/** 只使用本地虚构演示数据；不向外部发起请求，也不持久化或记录传入凭据。 */
export class MockChaoxingClient implements ChaoxingClient {
  private readonly data: ChaoxingSnapshot;

  constructor(data: ChaoxingSnapshot = chaoxingDemoData) {
    this.data = this.copy(data);
  }

  async login(credentials: Credentials): Promise<ChaoxingSession> {
    return { maskedPhone: maskChaoxingPhone(credentials.account || '13800000000') };
  }

  async logout(): Promise<void> {
    // 演示客户端无网络会话。
  }

  async getCourses(): Promise<ChaoxingCourse[]> {
    return this.copy(this.data.courses);
  }

  async getCourseTasks(course: ChaoxingCourse): Promise<ChaoxingCourseTasks> {
    return {
      homework: this.copy(this.data.homework.filter((item) => item.courseId === course.courseId)),
      exams: this.copy(this.data.exams.filter((item) => item.courseId === course.courseId)),
    };
  }

  async fetchSnapshot(): Promise<ChaoxingSnapshot> {
    return this.copy(this.data);
  }

  private copy<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
  }
}
