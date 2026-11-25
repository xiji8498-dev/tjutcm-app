import type { Exam } from '@/types/edu';
import { schoolToday } from '@/features/timetable/calendar';

const DAY_MS = 86400000;

export interface RankedExam {
  exam: Exam;
  finished: boolean;
  countdownLabel: string;
  urgent: boolean;
}

function beijingTimestamp(date: string | null, time: string | null, fallbackTime: string): number | null {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const resolved = time && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : fallbackTime;
  const parsed = Date.parse(`${date}T${resolved}:00+08:00`);
  return Number.isFinite(parsed) ? parsed : null;
}

function dayIndex(isoDate: string): number {
  return Math.floor(Date.parse(`${isoDate}T00:00:00Z`) / DAY_MS);
}

/**
 * 按北京时间对考试安排排序、计算倒计时并拆分“即将到来 / 进行中”与“已结束”：
 * - 有明确时间的未结束考试按开考时间升序排列，时间待定的排在后面；
 * - 已结束考试按开考时间降序（最近结束在前）归入折叠分组。
 */
export function partitionAndSortExams(exams: Exam[], now = new Date()): {
  upcoming: RankedExam[];
  finished: RankedExam[];
} {
  const nowMs = now.getTime();
  const today = schoolToday(now);
  const todayDay = dayIndex(today);

  const upcomingWithSort: { item: RankedExam; sortKey: number }[] = [];
  const finishedWithSort: { item: RankedExam; sortKey: number }[] = [];

  for (const exam of exams) {
    const startMs = beijingTimestamp(exam.date, exam.startTime, '00:00');
    const endMs = beijingTimestamp(exam.date, exam.endTime ?? exam.startTime, '23:59');

    if (startMs === null || endMs === null || !exam.date) {
      upcomingWithSort.push({
        item: { exam, finished: false, countdownLabel: '时间待定', urgent: false },
        sortKey: Number.MAX_SAFE_INTEGER,
      });
      continue;
    }

    if (nowMs > endMs) {
      finishedWithSort.push({
        item: { exam, finished: true, countdownLabel: '已结束', urgent: false },
        sortKey: startMs,
      });
      continue;
    }

    if (nowMs >= startMs) {
      upcomingWithSort.push({
        item: { exam, finished: false, countdownLabel: '考试进行中', urgent: true },
        sortKey: startMs,
      });
      continue;
    }

    const diffDays = dayIndex(exam.date) - todayDay;
    let countdownLabel: string;
    let urgent = false;

    if (diffDays <= 0) {
      urgent = true;
      const minutesLeft = Math.max(1, Math.ceil((startMs - nowMs) / 60000));
      if (minutesLeft >= 60) {
        const hours = Math.floor(minutesLeft / 60);
        const mins = minutesLeft % 60;
        countdownLabel = mins > 0 ? `今天 · 还有 ${hours} 小时 ${mins} 分钟` : `今天 · 还有 ${hours} 小时`;
      } else {
        countdownLabel = `今天 · 还有 ${minutesLeft} 分钟`;
      }
    } else if (diffDays === 1) {
      urgent = true;
      countdownLabel = '还有 1 天（明天）';
    } else {
      urgent = diffDays <= 7;
      countdownLabel = `还有 ${diffDays} 天`;
    }

    upcomingWithSort.push({
      item: { exam, finished: false, countdownLabel, urgent },
      sortKey: startMs,
    });
  }

  upcomingWithSort.sort((a, b) => a.sortKey - b.sortKey || a.item.exam.courseName.localeCompare(b.item.exam.courseName, 'zh-CN'));
  finishedWithSort.sort((a, b) => b.sortKey - a.sortKey || a.item.exam.courseName.localeCompare(b.item.exam.courseName, 'zh-CN'));

  return {
    upcoming: upcomingWithSort.map((entry) => entry.item),
    finished: finishedWithSort.map((entry) => entry.item),
  };
}

export function formatSyncTimeLabel(lastSyncAt: string | null): string {
  if (!lastSyncAt) return '尚未自动同步 · 校园网下至少间隔 6 小时自动同步，也可随时手动刷新';
  const parsed = new Date(lastSyncAt);
  if (!Number.isFinite(parsed.getTime())) return '可随时手动刷新';
  const beijing = new Date(parsed.getTime() + 8 * 3600000).toISOString();
  return `上次同步：${beijing.slice(0, 10)} ${beijing.slice(11, 16)}（校园网自动同步间隔 ≥ 6 小时）`;
}
