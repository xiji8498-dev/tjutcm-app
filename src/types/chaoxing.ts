/** 学习通作业状态：对齐 DESIGN_V2 第四节（未交 / 已交 / 已批改）。 */
export type ChaoxingHomeworkStatus = 'unsubmitted' | 'submitted' | 'graded';

/** 学习通考试状态。 */
export type ChaoxingExamStatus = 'upcoming' | 'pending' | 'in_progress' | 'completed' | 'expired';

export interface ChaoxingCourse {
  id: string;
  courseId: string;
  clazzId: string;
  cpi: string;
  name: string;
  teacher: string;
  entryUrl?: string;
  ended: boolean;
}

export interface ChaoxingHomework {
  id: string;
  courseId: string;
  clazzId: string;
  courseName: string;
  title: string;
  status: ChaoxingHomeworkStatus;
  rawStatus: string;
  /** 截止时间（优先规范为 YYYY-MM-DD HH:mm，无明确时间则为 null）。 */
  deadline: string | null;
  /** 页面展示的剩余时间提示（如有）。 */
  remainingText: string | null;
}

export interface ChaoxingExam {
  id: string;
  courseId: string;
  clazzId: string;
  courseName: string;
  title: string;
  status: ChaoxingExamStatus;
  rawStatus: string;
  startTime: string | null;
  endTime: string | null;
  timeText: string | null;
}

export interface ChaoxingCourseTasks {
  homework: ChaoxingHomework[];
  exams: ChaoxingExam[];
}

export interface ChaoxingSession {
  /** 仅保存打码后的手机号展示值（如 138****0000），不在会话对象中暴露完整手机号或密码。 */
  maskedPhone: string;
}

export interface ChaoxingSnapshot {
  courses: ChaoxingCourse[];
  homework: ChaoxingHomework[];
  exams: ChaoxingExam[];
  /** 部分课程读取失败时记录对应课程名称，其余成功课程数据仍正常返回。 */
  partialCourseErrors: string[];
}

/** 写入本机 AccountCache 的只读学习通数据快照（不含手机号、密码与 Cookie）。 */
export interface ChaoxingCacheData {
  courses: ChaoxingCourse[];
  homework: ChaoxingHomework[];
  exams: ChaoxingExam[];
  lastSyncAt: string | null;
  partialCourseErrors?: string[];
}
