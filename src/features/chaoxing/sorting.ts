import type {
  ChaoxingExam,
  ChaoxingHomework,
  ChaoxingHomeworkStatus,
} from '@/types/chaoxing';

/** 未交作业距离截止不足 48 小时（含）时标红提示“快到期”。 */
export const URGENT_HOMEWORK_WINDOW_MS = 48 * 60 * 60 * 1_000;

/** 按北京时间（UTC+8）解析 YYYY-MM-DD HH:mm 或 YYYY-MM-DD。 */
export function parseBeijingDateTimeMs(raw: string | null | undefined): number | null {
  if (!raw) return null;
  const match = raw
    .trim()
    .match(/^(20\d{2})-(\d{2})-(\d{2})(?:\s+(\d{2}):(\d{2})(?::(\d{2}))?)?$/);
  if (!match) return null;
  const [, y, m, d, hh = '23', mm = '59', ss = '00'] = match;
  const iso = `${y}-${m}-${d}T${hh}:${mm}:${ss}+08:00`;
  const ms = Date.parse(iso);
  return Number.isFinite(ms) ? ms : null;
}

export function homeworkStatusLabel(status: ChaoxingHomeworkStatus): string {
  switch (status) {
    case 'unsubmitted':
      return '未交';
    case 'submitted':
      return '已交';
    case 'graded':
      return '已批改';
  }
}

export function examStatusLabel(exam: Pick<ChaoxingExam, 'status'>): string {
  switch (exam.status) {
    case 'in_progress':
      return '进行中';
    case 'upcoming':
      return '未开始';
    case 'pending':
      return '待参加';
    case 'completed':
      return '已完成';
    case 'expired':
      return '已结束';
  }
}

function parseRemainingHoursHint(remainingText: string | null): number | null {
  if (!remainingText) return null;
  const dayMatch = remainingText.match(/(\d+)\s*天/);
  const hourMatch = remainingText.match(/(\d+)\s*小时/);
  const minuteMatch = remainingText.match(/(\d+)\s*分/);
  if (!dayMatch && !hourMatch && !minuteMatch) return null;
  const days = dayMatch ? Number(dayMatch[1]) : 0;
  const hours = hourMatch ? Number(hourMatch[1]) : 0;
  const minutes = minuteMatch ? Number(minuteMatch[1]) : 0;
  return days * 24 + hours + minutes / 60;
}

/**
 * 判断作业是否属于“快到期未交”（需标红）：
 * 仅对未交作业生效，距离截止时间在 0～48 小时内（或页面剩余提示不超过 48 小时）。
 */
export function isHomeworkDueSoon(
  item: ChaoxingHomework,
  nowMs: number = Date.now(),
): boolean {
  if (item.status !== 'unsubmitted') return false;
  const deadlineMs = parseBeijingDateTimeMs(item.deadline);
  if (deadlineMs !== null) {
    const diff = deadlineMs - nowMs;
    return diff >= 0 && diff <= URGENT_HOMEWORK_WINDOW_MS;
  }
  const hintHours = parseRemainingHoursHint(item.remainingText);
  return hintHours !== null && hintHours >= 0 && hintHours <= 48;
}

export function isHomeworkOverdueUnsubmitted(
  item: ChaoxingHomework,
  nowMs: number = Date.now(),
): boolean {
  if (item.status !== 'unsubmitted') return false;
  const deadlineMs = parseBeijingDateTimeMs(item.deadline);
  return deadlineMs !== null && deadlineMs < nowMs;
}

export function formatHomeworkUrgencyNote(
  item: ChaoxingHomework,
  nowMs: number = Date.now(),
): string | null {
  if (item.status !== 'unsubmitted') return null;
  const deadlineMs = parseBeijingDateTimeMs(item.deadline);
  if (deadlineMs !== null) {
    const diff = deadlineMs - nowMs;
    if (diff < 0) return '已过截止时间';
    if (diff <= URGENT_HOMEWORK_WINDOW_MS) {
      const hours = Math.floor(diff / (60 * 60 * 1_000));
      if (hours < 1) return '快到期 · 不足 1 小时';
      return `快到期 · 剩余 ${hours} 小时`;
    }
    const days = Math.ceil(diff / (24 * 60 * 60 * 1_000));
    return `还有 ${days} 天截止`;
  }
  return item.remainingText;
}

function homeworkSortBucket(item: ChaoxingHomework, nowMs: number): number {
  if (item.status === 'unsubmitted') {
    const deadlineMs = parseBeijingDateTimeMs(item.deadline);
    if (deadlineMs === null || deadlineMs >= nowMs) return 0; // 未交且未过截止时间最优先
    return 1; // 未交但已过截止时间次之
  }
  return 2; // 已交 / 已批改排在后面
}

/**
 * 按截止时间排序：未交且即将截止的排在最前面，方便一眼看到紧急任务。
 */
export function sortChaoxingHomework(
  items: ChaoxingHomework[],
  nowMs: number = Date.now(),
): ChaoxingHomework[] {
  return [...items].sort((a, b) => {
    const bucketDiff = homeworkSortBucket(a, nowMs) - homeworkSortBucket(b, nowMs);
    if (bucketDiff !== 0) return bucketDiff;

    const aMs = parseBeijingDateTimeMs(a.deadline);
    const bMs = parseBeijingDateTimeMs(b.deadline);
    const bucket = homeworkSortBucket(a, nowMs);

    if (bucket === 0) {
      if (aMs !== null && bMs !== null && aMs !== bMs) return aMs - bMs;
      if (aMs !== null && bMs === null) return -1;
      if (aMs === null && bMs !== null) return 1;
    } else {
      if (aMs !== null && bMs !== null && aMs !== bMs) return bMs - aMs;
      if (aMs !== null && bMs === null) return -1;
      if (aMs === null && bMs !== null) return 1;
    }
    return a.title.localeCompare(b.title, 'zh-Hans-CN');
  });
}

function examSortBucket(item: ChaoxingExam): number {
  if (item.status === 'in_progress') return 0;
  if (item.status === 'upcoming' || item.status === 'pending') return 1;
  return 2;
}

export function sortChaoxingExams(items: ChaoxingExam[]): ChaoxingExam[] {
  return [...items].sort((a, b) => {
    const bucketDiff = examSortBucket(a) - examSortBucket(b);
    if (bucketDiff !== 0) return bucketDiff;

    const aMs = parseBeijingDateTimeMs(a.startTime ?? a.endTime);
    const bMs = parseBeijingDateTimeMs(b.startTime ?? b.endTime);
    const bucket = examSortBucket(a);

    if (bucket <= 1) {
      if (aMs !== null && bMs !== null && aMs !== bMs) return aMs - bMs;
      if (aMs !== null && bMs === null) return -1;
      if (aMs === null && bMs !== null) return 1;
    } else {
      if (aMs !== null && bMs !== null && aMs !== bMs) return bMs - aMs;
      if (aMs !== null && bMs === null) return -1;
      if (aMs === null && bMs !== null) return 1;
    }
    return a.title.localeCompare(b.title, 'zh-Hans-CN');
  });
}
