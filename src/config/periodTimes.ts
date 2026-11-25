import type { PeriodTime } from '@/types/edu';

/** 学校作息节次时间配置（第 1—11 节）；若教务课表页面返回明确逐节时间，仍优先使用教务返回值。 */
export const configuredPeriodTimes: PeriodTime[] = [
  { period: 1, startTime: '08:30', endTime: '09:15' },
  { period: 2, startTime: '09:20', endTime: '10:05' },
  { period: 3, startTime: '10:20', endTime: '11:05' },
  { period: 4, startTime: '11:10', endTime: '11:55' },
  { period: 5, startTime: '13:30', endTime: '14:15' },
  { period: 6, startTime: '14:20', endTime: '15:05' },
  { period: 7, startTime: '15:20', endTime: '16:05' },
  { period: 8, startTime: '16:10', endTime: '16:55' },
  { period: 9, startTime: '17:55', endTime: '18:40' },
  { period: 10, startTime: '18:45', endTime: '19:30' },
  { period: 11, startTime: '19:35', endTime: '20:15' },
];

export function resolvePeriodTimes(school: PeriodTime[] | undefined, count: number) {
  return Array.from({ length: Math.max(configuredPeriodTimes.length, Math.min(20, count)) }, (_, i) => {
    const fromSchool = school?.find((entry) => entry.period === i + 1);
    const time = fromSchool ?? configuredPeriodTimes.find((entry) => entry.period === i + 1);
    return {
      period: i + 1,
      startTime: time?.startTime ?? null,
      endTime: time?.endTime ?? null,
      source: fromSchool ? ('school' as const) : time ? ('configured' as const) : ('unknown' as const),
    };
  });
}
