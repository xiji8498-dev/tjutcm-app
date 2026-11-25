import { act, fireEvent, render, screen, within } from '@testing-library/react-native';
import { Dimensions, Text, Pressable } from 'react-native';
import { TimetableScreen } from '@/features/timetable/TimetableScreen';
import { EduProvider, useEdu } from '@/features/edu/EduProvider';
import { cachedAccount, memoryStores, SAVED_LOGIN } from './session.fixtures';
import { TERM } from './capture.fixtures';
import type { Course } from '@/types/edu';
import type { TimetableSettings } from '@/storage/accountCache';

jest.mock('expo-symbols', () => ({ SymbolView: () => null }));

const today = new Date('2026-09-15T12:00:00+08:00');
function courses(): Course[] {
  return [
    { id: 'first', semesterId: TERM.id, name: '合成基础课', teacher: '甲老师', location: '勤拙园甲101', weekday: 1, startPeriod: 1, endPeriod: 2, weeks: [1, 2] },
    { id: 'overlap', semesterId: TERM.id, name: '合成重叠课', teacher: '乙老师', location: '勤拙园乙102', weekday: 1, startPeriod: 2, endPeriod: 3, weeks: [2] },
    { id: 'odd', semesterId: TERM.id, name: '合成单周课', teacher: '丙老师', location: '敏讷园甲102', weekday: 2, startPeriod: 9, endPeriod: 11, weeks: [1] },
    { id: 'sunday', semesterId: TERM.id, name: '合成周末课', teacher: '', location: '', weekday: 7, startPeriod: 5, endPeriod: 6, weeks: [2] },
  ];
}
function SettingsControls() {
  const state = useEdu();
  const update = (values: Partial<TimetableSettings>) => { void state.saveSettings({ ...state.settings, ...values }); };
  return <>
    <Pressable accessibilityLabel="测试显示灰色课" onPress={() => update({ showOtherWeeks: true })}><Text>显示灰色</Text></Pressable>
    <Pressable accessibilityLabel="测试隐藏周末" onPress={() => update({ showWeekends: false })}><Text>隐藏周末</Text></Pressable>
    <Pressable accessibilityLabel="测试修改开学日期" onPress={() => update({ startDate: '2026-09-14' })}><Text>改日期</Text></Pressable>
  </>;
}
function fixture(data: Course[] | undefined = courses(), startDate: string | null = '2026-09-07', endDate: string | null = null) {
  const cache = cachedAccount(); cache.semesters[0] = { ...TERM, startDate, endDate };
  cache.data[TERM.id].timetable = data;
  return memoryStores(SAVED_LOGIN, cache);
}
it('显示当周网格、今天高亮、课程三层信息（课名/教师/完整教室）与更新后的作息时间', async () => {
  await render(<EduProvider {...fixture()} autoSync={false}><TimetableScreen now={today} /></EduProvider>);
  await screen.findByRole('header', { name: /第 2 周/ });
  const grid = within(screen.getByTestId('current-week-grid'));
  expect(grid.getByText('09-14')).toBeTruthy();
  expect(grid.getByText('今天')).toBeTruthy();
  expect(grid.getByText('08:30')).toBeTruthy();
  expect(grid.getByText('17:55')).toBeTruthy();
  expect(grid.getByText('20:15')).toBeTruthy();
  expect(grid.getByText('甲老师')).toBeTruthy();
  expect(grid.getByText('勤拙园甲101')).toBeTruthy();
  await fireEvent.press(grid.getByRole('button', { name: /合成基础课.*包含2门课程/ }));
  expect(screen.getByRole('header', { name: '此时段共 2 门课' })).toBeTruthy();
  expect(screen.getByText('教师：甲老师')).toBeTruthy(); expect(screen.getByText('教师：乙老师')).toBeTruthy();
  expect(screen.getByText('教室：勤拙园乙102')).toBeTruthy(); expect(screen.getByText('本周存在时间重叠，请核对教务安排。')).toBeTruthy();
  expect(screen.getByText('钟点：08:30—10:05（作息时间）')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: '关闭弹窗' }));
  await fireEvent.press(screen.getByRole('button', { name: '选择周数' }));
  await fireEvent.press(screen.getByRole('button', { name: '第3周' }));
  expect(screen.getByRole('header', { name: /第 3 周/ })).toBeTruthy(); expect(screen.getByText(/第 3 周没有排课/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: '回到本周' })); expect(screen.getByRole('header', { name: /第 2 周/ })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: '选择周数' }));
  await fireEvent.press(screen.getByRole('button', { name: '第20周' }));
  expect(screen.getByRole('header', { name: /第 20 周/ })).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: '回到本周' }));
  expect(screen.getByRole('header', { name: /第 2 周/ })).toBeTruthy();
  expect(within(screen.getByTestId('current-week-grid')).getByText('09-14')).toBeTruthy();
});
it('设置实时影响灰色课程、周末列、开学日期与当前周', async () => {
  await render(<EduProvider {...fixture()} autoSync={false}><SettingsControls /><TimetableScreen now={today} /></EduProvider>);
  await screen.findByRole('header', { name: /第 2 周/ });
  expect(within(screen.getByTestId('current-week-grid')).queryByRole('button', { name: /合成单周课/ })).toBeNull();
  await fireEvent.press(screen.getByLabelText('测试显示灰色课'));
  expect(within(screen.getByTestId('current-week-grid')).getByRole('button', { name: /合成单周课.*非本周/ })).toBeTruthy();
  await fireEvent.press(screen.getByLabelText('测试隐藏周末'));
  expect(within(screen.getByTestId('current-week-grid')).queryByText('周日')).toBeNull();
  expect(within(screen.getByTestId('current-week-grid')).queryByRole('button', { name: /合成周末课/ })).toBeNull();
  await fireEvent.press(screen.getByLabelText('测试修改开学日期'));
  expect(await screen.findByRole('header', { name: /第 1 周/ })).toBeTruthy();
});
it.each([
  ['missing', undefined, null, null, '还没同步课表'],
  ['empty', [], '2026-09-07', null, '本学期课表为空'],
  ['before', courses(), '2026-10-05', null, '学期尚未开始'],
  ['after', courses(), '2026-08-03', '2026-09-13', '本学期已结束'],
] as const)('空态/日期范围 %s', async (_label, data, start, end, message) => {
  const stores = fixture(data === undefined ? courses() : [...data], start, end);
  if (data === undefined) {
    const cache = await stores.cacheStore.readAccount(SAVED_LOGIN.session.accountId);
    delete cache!.data[TERM.id].timetable; await stores.cacheStore.writeAccount(cache!);
  }
  await render(<EduProvider {...stores} autoSync={false}><TimetableScreen now={today} /></EduProvider>);
  expect(await screen.findByText(new RegExp(message))).toBeTruthy();
  if (start === null) expect(screen.getByText('设置开学日期')).toBeTruthy();
});
it('快速分页时最多绘制三周网格，不为整学期创建课程块', async () => {
  await render(<EduProvider {...fixture()} autoSync={false}><TimetableScreen now={today} /></EduProvider>);
  await screen.findByRole('header', { name: /第 2 周/ });
  const width = Dimensions.get('window').width;
  await act(async () => {
    await fireEvent.scroll(screen.getByTestId('week-pager'), { nativeEvent: { contentOffset: { x: 4 * width, y: 0 }, layoutMeasurement: { width, height: 600 }, contentSize: { width: 30 * width, height: 600 } } });
  });
  expect(screen.getByRole('header', { name: /第 5 周/ })).toBeTruthy();
  expect(screen.getAllByTestId(/^(?:current-week-grid|adjacent-week-\d+)$/, { includeHiddenElements: true }).length).toBeLessThanOrEqual(3);
});

it('跟随系统深色模式，课程块和背景均使用深色主题', async () => {
  const native = jest.requireActual<typeof import('react-native')>('react-native');
  const appearance = jest.spyOn(native, 'useColorScheme').mockReturnValue('dark');
  try {
    await render(<EduProvider {...fixture()} autoSync={false}><TimetableScreen now={today} /></EduProvider>);
    await screen.findByRole('header', { name: /第 2 周/ });
    const block = within(screen.getByTestId('current-week-grid')).getByRole('button', { name: /合成基础课.*包含2门课程/ });
    expect(block).toHaveStyle({ backgroundColor: expect.stringMatching(/^#/) });
    await fireEvent.press(block);
    expect(screen.getByRole('header', { name: '此时段共 2 门课' })).toHaveStyle({ color: '#F0F4FA' });
  } finally { appearance.mockRestore(); }
});

it('窄屏重排保留选中周并重建可见网格，不出现空白分页', async () => {
  await render(<EduProvider {...fixture()} autoSync={false}><TimetableScreen now={today} /></EduProvider>);
  await screen.findByRole('header', { name: /第 2 周/ });
  await fireEvent.press(screen.getByRole('button', { name: '下一周' }));
  expect(screen.getByRole('header', { name: /第 3 周/ })).toBeTruthy();
  await fireEvent(screen.getByTestId('week-pager-container'), 'layout', { nativeEvent: { layout: { x: 0, y: 0, width: 320, height: 500 } } });
  expect(screen.getByRole('header', { name: /第 3 周/ })).toBeTruthy();
  expect(screen.getByTestId('current-week-grid')).toHaveStyle({ width: 320 });
});
