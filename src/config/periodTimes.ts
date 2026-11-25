import type { PeriodTime } from '@/types/edu';

/** 通用示例钟点，尚无学校录制依据；请按实际作息修改此文件，界面始终标注“配置时间，待核对”。 */
export const configuredPeriodTimes: PeriodTime[] = [
  { period: 1, startTime: '08:00', endTime: '08:45' },
  { period: 2, startTime: '08:55', endTime: '09:40' },
  { period: 3, startTime: '10:00', endTime: '10:45' },
  { period: 4, startTime: '10:55', endTime: '11:40' },
  { period: 5, startTime: '13:30', endTime: '14:15' },
  { period: 6, startTime: '14:25', endTime: '15:10' },
  { period: 7, startTime: '15:30', endTime: '16:15' },
  { period: 8, startTime: '16:25', endTime: '17:10' },
  { period: 9, startTime: '18:30', endTime: '19:15' },
  { period: 10, startTime: '19:25', endTime: '20:10' },
  { period: 11, startTime: '20:20', endTime: '21:05' },
];

export function resolvePeriodTimes(school: PeriodTime[] | undefined, count: number) {
  return Array.from({ length: Math.max(configuredPeriodTimes.length, Math.min(20, count)) }, (_, i) => {
    const fromSchool = school?.find((entry) => entry.period === i + 1);
    const time = fromSchool ?? configuredPeriodTimes.find((entry) => entry.period === i + 1);
    return { period: i + 1, startTime: time?.startTime ?? null, endTime: time?.endTime ?? null,
      source: fromSchool ? 'school' as const : time ? 'configured' as const : 'unknown' as const };
  });
}
