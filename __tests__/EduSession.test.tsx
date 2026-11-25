import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, Text } from 'react-native';
import { EduProvider, useEdu } from '@/features/edu/EduProvider';
import { RealEduClient } from '@/clients/RealEduClient';
import { TERM } from './capture.fixtures';
import { cachedAccount, memoryStores, SAVED_LOGIN } from './session.fixtures';

function Controls() {
  const state = useEdu();
  return <>
    <Text>{state.session ? '门禁已打开' : '门禁未打开'}</Text>
    <Text>{state.syncing ? '同步进行中' : '同步空闲'}</Text>
    <Text>{state.message}</Text>
    <Text>{JSON.stringify(state.cache?.data ?? {})}</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="完成首次登录" onPress={() => { void state.completeSignIn(SAVED_LOGIN.session, SAVED_LOGIN.credentials); }}><Text>首次登录</Text></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="同步" onPress={() => { void state.sync(); }}><Text>同步</Text></Pressable>
    <Pressable accessibilityRole="button" accessibilityLabel="退出" onPress={() => { void state.signOut(); }}><Text>退出</Text></Pressable>
  </>;
}
function syntheticClient() {
  const client = new RealEduClient();
  jest.spyOn(client, 'getSemesters').mockResolvedValue([TERM]);
  jest.spyOn(client, 'getTimetable').mockResolvedValue([]);
  jest.spyOn(client, 'getExams').mockResolvedValue([]);
  jest.spyOn(client, 'getGrades').mockResolvedValue([]);
  return client;
}
it('首次登录先持久化再完成一次同步，期间门禁关闭，成功后开放', async () => {
  const client = syntheticClient(), stores = memoryStores();
  let finish!: (values: []) => void;
  jest.spyOn(client, 'getGrades').mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
  await render(<EduProvider {...stores} initialClient={client} autoSync={false}><Controls /></EduProvider>);
  await fireEvent.press(screen.getByLabelText('完成首次登录'));
  expect(await screen.findByText('同步进行中')).toBeTruthy();
  expect(screen.getByText('门禁未打开')).toBeTruthy();
  expect(stores.loginStore.saveLogin).toHaveBeenCalled();
  await act(async () => finish([]));
  expect(await screen.findByText('门禁已打开')).toBeTruthy();
  expect(client.getTimetable).toHaveBeenCalledTimes(1); expect(client.getExams).toHaveBeenCalledTimes(1);
  expect((await stores.cacheStore.readAccount(SAVED_LOGIN.session.accountId))?.lastSyncAt).toBeTruthy();
});
it('离线手动同步保留缓存、账号和上次时间，不发数据请求', async () => {
  const client = syntheticClient(), cache = cachedAccount(), stores = memoryStores(SAVED_LOGIN, cache);
  await render(<EduProvider {...stores} initialClient={client} probe={{ isReachable: async () => false }} autoSync={false}><Controls /></EduProvider>);
  await screen.findByText('门禁已打开');
  await fireEvent.press(screen.getByLabelText('同步'));
  expect(await screen.findByText(/已保留本地缓存/)).toBeTruthy();
  expect(screen.getByText(/离线缓存课程/)).toBeTruthy();
  expect((await stores.cacheStore.readAccount(SAVED_LOGIN.session.accountId))?.lastSyncAt).toBe(cache.lastSyncAt);
  expect(client.getSemesters).not.toHaveBeenCalled();
});
it('退出取消在途同步；晚到结果不复活会话或缓存', async () => {
  const client = syntheticClient(), stores = memoryStores(SAVED_LOGIN, cachedAccount());
  let finish!: (values: []) => void;
  jest.spyOn(client, 'getGrades').mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
  await render(<EduProvider {...stores} initialClient={client} probe={{ isReachable: async () => true }} autoSync={false}><Controls /></EduProvider>);
  await screen.findByText('门禁已打开');
  await fireEvent.press(screen.getByLabelText('同步')); await screen.findByText('同步进行中');
  await fireEvent.press(screen.getByLabelText('退出'));
  await act(async () => finish([]));
  expect(screen.getByText('门禁未打开')).toBeTruthy(); expect(screen.queryByText(/离线缓存课程/)).toBeNull();
  expect(await stores.loginStore.loadLogin()).toBeNull(); expect(await stores.cacheStore.readAccount(SAVED_LOGIN.session.accountId)).toBeNull();
});
it('取消首次登录中的同步，已排队的钥匙串保存不会覆盖退出结果', async () => {
  const client = syntheticClient(), stores = memoryStores();
  let finish!: (values: []) => void;
  jest.spyOn(client, 'getGrades').mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
  await render(<EduProvider {...stores} initialClient={client} autoSync={false}><Controls /></EduProvider>);
  await fireEvent.press(screen.getByLabelText('完成首次登录')); await screen.findByText('同步进行中');
  await fireEvent.press(screen.getByLabelText('退出'));
  await act(async () => finish([]));
  expect(screen.getByText('门禁未打开')).toBeTruthy(); expect(await stores.loginStore.loadLogin()).toBeNull();
  expect(await stores.cacheStore.readAccount(SAVED_LOGIN.session.accountId)).toBeNull();
});

it('自动同步遵守 6 小时节流；手动同步绕过节流', async () => {
  jest.useFakeTimers();
  try {
    const probe = { isReachable: jest.fn(async () => false) };
    await render(<EduProvider {...memoryStores(SAVED_LOGIN, cachedAccount())} initialClient={syntheticClient()} probe={probe}><Controls /></EduProvider>);
    await screen.findByText('门禁已打开');
    await act(async () => { await jest.advanceTimersByTimeAsync(3000); });
    expect(probe.isReachable).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByLabelText('同步'));
    expect(probe.isReachable).toHaveBeenCalledTimes(1);
  } finally { jest.useRealTimers(); }
});
it('无成功缓存时恢复也不等待网络；3 秒后才开始自动探测', async () => {
  jest.useFakeTimers();
  try {
    const probe = { isReachable: jest.fn(async () => false) };
    const cache = cachedAccount(); cache.lastSyncAt = null;
    await render(<EduProvider {...memoryStores(SAVED_LOGIN, cache)} initialClient={syntheticClient()} probe={probe}><Controls /></EduProvider>);
    await screen.findByText('门禁已打开');
    expect(probe.isReachable).not.toHaveBeenCalled();
    await act(async () => { await jest.advanceTimersByTimeAsync(3000); });
    expect(probe.isReachable).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/离线缓存课程/)).toBeTruthy();
  } finally { jest.useRealTimers(); }
});
