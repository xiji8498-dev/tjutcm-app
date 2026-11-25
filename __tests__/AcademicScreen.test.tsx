import { fireEvent, render, screen, act } from '@testing-library/react-native';
import { Pressable, Text } from 'react-native';
import { RealEduClient } from '@/clients/RealEduClient';
import { AuthError } from '@/clients/jiaowu/AuthError';
import { AcademicScreen } from '@/features/edu/AcademicScreen';
import { EduProvider, useEdu } from '@/features/edu/EduProvider';
import type { Exam } from '@/types/edu';
import { TERM } from './capture.fixtures';
import { memoryStores } from './session.fixtures';

function Controls() {
  const state = useEdu();
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel="合成登录" onPress={() => state.signedIn({ accountId: 'synthetic-account', displayName: '演示同学' })}><Text>合成登录</Text></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="清除测试会话" onPress={() => { void state.client.logout(); state.clear(); }}><Text>清除测试会话</Text></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="切换测试模式" onPress={() => state.setMock(!state.isMock)}><Text>切换测试模式</Text></Pressable>
  </>;
}
it('演示开关可读虚构数据，切回真实模式清除结果并要求真实登录', async () => {
  await render(<EduProvider autoSync={false} {...memoryStores()} initialMock><Controls /><AcademicScreen kind="timetable" /></EduProvider>);
  await screen.findByRole('button', { name: '选择学期：2026—2027 学年第一学期（演示）' });
  expect(screen.queryByText('中医基础理论')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: '读取课表' }));
  expect(await screen.findByText('中医基础理论')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: '切换测试模式' }));
  expect(await screen.findByText('请先到“我的”登录教务系统。')).toBeTruthy();
  expect(screen.queryByText('中医基础理论')).toBeNull();
});
it('共享登录后才读取学期，手动读考试；刷新失败保留成功结果且隐藏原始异常', async () => {
  const client = new RealEduClient();
  const semesters = jest.spyOn(client, 'getSemesters').mockResolvedValue([TERM]);
  const exams = jest.spyOn(client, 'getExams').mockResolvedValue([{ id: 'synthetic-exam', semesterId: TERM.id, courseName: '合成考试', date: null, startTime: null, endTime: null, location: '', seat: null }]);
  await render(<EduProvider autoSync={false} {...memoryStores()} initialClient={client}><Controls /><AcademicScreen kind="exams" /></EduProvider>);
  expect(semesters).not.toHaveBeenCalled(); expect(exams).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: '合成登录' }));
  await screen.findByRole('button', { name: `选择学期：${TERM.name}` });
  expect(exams).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: '读取考试' }));
  expect(await screen.findByText('合成考试')).toBeTruthy();
  expect(screen.getByText('考试时间待定')).toBeTruthy();
  exams.mockRejectedValueOnce(new Error('raw-password Cookie=secret'));
  await fireEvent.press(screen.getByRole('button', { name: '读取考试' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/D06/);
  expect(screen.getByText('合成考试')).toBeTruthy();
  expect(screen.queryByText(/raw-password/)).toBeNull();
});
it('清除会话后，晚到结果不重新出现；重复点击不并发查询', async () => {
  const client = new RealEduClient();
  jest.spyOn(client, 'getSemesters').mockResolvedValue([TERM]);
  let finish!: (value: Exam[]) => void;
  const exams = jest.spyOn(client, 'getExams').mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
  await render(<EduProvider autoSync={false} {...memoryStores()} initialClient={client}><Controls /><AcademicScreen kind="exams" /></EduProvider>);
  await fireEvent.press(screen.getByRole('button', { name: '合成登录' }));
  await screen.findByRole('button', { name: `选择学期：${TERM.name}` });
  await fireEvent.press(screen.getByRole('button', { name: '读取考试' }));
  expect(screen.getByRole('button', { name: '读取考试' })).toBeDisabled();
  await fireEvent.press(screen.getByRole('button', { name: '读取考试' })); expect(exams).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByRole('button', { name: '清除测试会话' }));
  await act(async () => finish([{ id: 'late', semesterId: TERM.id, courseName: '晚到考试', date: null, startTime: null, endTime: null, location: '', seat: null }]));
  expect(screen.queryByText('晚到考试')).toBeNull();
  expect(screen.getByText('请先到“我的”登录教务系统。')).toBeTruthy();
});
it('学期读取失败显示固定网络提示，可重试', async () => {
  const client = new RealEduClient();
  jest.spyOn(client, 'getSemesters').mockRejectedValueOnce(new AuthError('network')).mockResolvedValue([TERM]);
  await render(<EduProvider autoSync={false} {...memoryStores()} initialClient={client}><Controls /><AcademicScreen kind="grades" /></EduProvider>);
  await fireEvent.press(screen.getByRole('button', { name: '合成登录' }));
  expect(await screen.findByRole('alert')).toHaveTextContent(/校园网或学校 VPN/);
  await fireEvent.press(screen.getByRole('button', { name: '刷新学期' }));
  expect(await screen.findByRole('button', { name: `选择学期：${TERM.name}` })).toBeTruthy();
});

it('学期请求挂起时仍可取消，重复刷新只保留一次请求', async () => {
  const client = new RealEduClient();
  let receivedSignal: AbortSignal | undefined;
  const semesters = jest.spyOn(client, 'getSemesters').mockImplementation((signal) => {
    receivedSignal = signal; return new Promise(() => {});
  });
  await render(<EduProvider autoSync={false} {...memoryStores()} initialClient={client}><Controls /><AcademicScreen kind="grades" /></EduProvider>);
  await fireEvent.press(screen.getByRole('button', { name: '合成登录' }));
  const cancel = await screen.findByRole('button', { name: '取消学期读取' });
  await fireEvent.press(screen.getByRole('button', { name: '刷新学期' }));
  expect(semesters).toHaveBeenCalledTimes(1);
  await fireEvent.press(cancel);
  expect(receivedSignal?.aborted).toBe(true);
  expect(screen.getByRole('button', { name: '刷新学期' })).not.toBeDisabled();
});

it('取消数据读取会传到客户端，晚到结果不覆盖保留数据', async () => {
  const client = new RealEduClient();
  jest.spyOn(client, 'getSemesters').mockResolvedValue([TERM]);
  let receivedSignal: AbortSignal | undefined, finish!: (exams: Exam[]) => void;
  jest.spyOn(client, 'getExams').mockImplementation((_term, signal) => {
    receivedSignal = signal; return new Promise((resolve) => { finish = resolve; });
  });
  await render(<EduProvider autoSync={false} {...memoryStores()} initialClient={client}><Controls /><AcademicScreen kind="exams" /></EduProvider>);
  await fireEvent.press(screen.getByRole('button', { name: '合成登录' }));
  await screen.findByRole('button', { name: `选择学期：${TERM.name}` });
  await fireEvent.press(screen.getByRole('button', { name: '读取考试' }));
  await fireEvent.press(screen.getByRole('button', { name: '取消读取' }));
  expect(receivedSignal?.aborted).toBe(true);
  expect(screen.getByRole('button', { name: '读取考试' })).not.toBeDisabled();
  await act(async () => finish([{ id: 'late', semesterId: TERM.id, courseName: '取消后的考试', date: null, startTime: null, endTime: null, location: '', seat: null }]));
  expect(screen.queryByText('取消后的考试')).toBeNull();
});

it('大量成绩只挂载可见窗口，避免一次创建整学期全部卡片', async () => {
  const client = new RealEduClient();
  jest.spyOn(client, 'getSemesters').mockResolvedValue([TERM]);
  jest.spyOn(client, 'getGrades').mockResolvedValue(Array.from({ length: 500 }, (_, index) => ({
    id: `grade-${index}`, semesterId: TERM.id, courseName: `合成成绩${index}`, credits: 1, score: 80, gradePoint: 3,
  })));
  await render(<EduProvider autoSync={false} {...memoryStores()} initialClient={client}><Controls /><AcademicScreen kind="grades" /></EduProvider>);
  await fireEvent.press(screen.getByRole('button', { name: '合成登录' }));
  await screen.findByRole('button', { name: `选择学期：${TERM.name}` });
  await fireEvent.press(screen.getByRole('button', { name: '读取成绩' }));
  expect(await screen.findByText('合成成绩0')).toBeTruthy();
  expect(screen.getAllByText(/^合成成绩\d+$/).length).toBeLessThan(30);
  expect(screen.queryByText('合成成绩499')).toBeNull();
});
