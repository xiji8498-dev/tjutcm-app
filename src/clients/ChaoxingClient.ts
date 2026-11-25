import type { Credentials } from '@/types/edu';
import type {
  ChaoxingCourse,
  ChaoxingCourseTasks,
  ChaoxingSession,
  ChaoxingSnapshot,
} from '@/types/chaoxing';

/** 所有学习通访问均经过此只读接口；严禁包含签到、提交作业、在线答题或刷课等写操作。 */
export interface ChaoxingClient {
  login(credentials: Credentials, signal?: AbortSignal): Promise<ChaoxingSession>;
  logout(): Promise<void>;
  getCourses(signal?: AbortSignal): Promise<ChaoxingCourse[]>;
  getCourseTasks(course: ChaoxingCourse, signal?: AbortSignal): Promise<ChaoxingCourseTasks>;
  fetchSnapshot(signal?: AbortSignal): Promise<ChaoxingSnapshot>;
}
