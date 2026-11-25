import { validStartDate } from '@/features/edu/settings';
it.each(['2026-09-01', '2024-02-29'])('接受真实日历日期 %s', (value) => expect(validStartDate(value)).toBe(true));
it.each(['2026-02-29', '2026-02-30', '2026-13-01', '2026-9-1', 'anything'])('拒绝无效日期 %s', (value) => expect(validStartDate(value)).toBe(false));
