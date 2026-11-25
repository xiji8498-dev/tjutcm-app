import { renderRouter, screen } from 'expo-router/testing-library';
import { router } from 'expo-router';
import { act, fireEvent } from '@testing-library/react-native';
import RootLayout from '@/app/_layout';
import TabLayout from '@/app/(tabs)/_layout';
import TimetableScreen from '@/app/(tabs)/index';
import StudyScreen from '@/app/(tabs)/study';
import ChaoxingScreen from '@/app/(tabs)/chaoxing';
import ProfileScreen from '@/app/(tabs)/profile';
import LoginScreen from '@/app/login';
import { EduProvider } from '@/features/edu/EduProvider';
import { AuthNavigator } from '@/features/auth/AuthNavigator';
import { ExpoHttpTransport } from '@/clients/jiaowu/http';
import { RealEduClient } from '@/clients/RealEduClient';
import { SecureCredentialStore } from '@/security/CredentialStore';
import { memoryStores, SAVED_LOGIN, cachedAccount } from './session.fixtures';

jest.mock('expo-symbols', () => ({ SymbolView: () => null }));
const routes = {
  '(tabs)/_layout': TabLayout, '(tabs)/index': TimetableScreen, '(tabs)/study': StudyScreen,
  '(tabs)/chaoxing': ChaoxingScreen, '(tabs)/profile': ProfileScreen, login: LoginScreen,
};

it.each(['/', '/study', '/chaoxing', '/profile'])('未登录直接访问 %s 进入登录页，不请求教务', async (url) => {
  const requests = jest.spyOn(ExpoHttpTransport.prototype, 'request').mockRejectedValue(new Error('禁止联网'));
  const stores = memoryStores();
  await renderRouter({ ...routes, _layout: () => <EduProvider {...stores} autoSync={false}><AuthNavigator /></EduProvider> }, { initialUrl: url });
  expect(await screen.findByText('教务登录')).toBeTruthy();
  expect(screen).toHavePathname('/login');
  expect(screen.queryByRole('button', { name: /^课表, tab,/ })).toBeNull();
  expect(requests).not.toHaveBeenCalled(); requests.mockRestore();
});

it('真实根布局在钥匙串读取期间只显示启动状态，不闪登录页', async () => {
  let finish!: (value: null) => void;
  const read = jest.spyOn(SecureCredentialStore.prototype, 'loadLogin').mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
  await renderRouter({ ...routes, _layout: RootLayout }, { initialUrl: '/' });
  expect(screen.getByLabelText('正在恢复本机账号')).toBeTruthy();
  expect(screen.queryByText('教务登录')).toBeNull();
  await act(async () => finish(null));
  expect(await screen.findByText('教务登录')).toBeTruthy(); read.mockRestore();
});

it('已登录且离线先显示缓存，四标签和学习子页可切换；登录路由也会回到课表', async () => {
  const stores = memoryStores(SAVED_LOGIN, cachedAccount()), client = new RealEduClient();
  const requests = jest.spyOn(client, 'getSemesters').mockRejectedValue(new Error('离线'));
  await renderRouter({ ...routes, _layout: () => <EduProvider {...stores} initialClient={client} autoSync={false}><AuthNavigator /></EduProvider> }, { initialUrl: '/login' });
  expect(await screen.findByText('离线缓存课程')).toBeTruthy(); expect(screen).toHavePathname('/');
  for (const label of ['学习', '学习通', '我的', '课表']) {
    await fireEvent.press(screen.getByRole('button', { name: new RegExp(`^${label}, tab,`) }));
    if (label === '学习') {
      await fireEvent.press(screen.getByRole('tab', { name: '考试' })); expect(await screen.findByRole('button', { name: '读取考试' })).toBeTruthy();
      await fireEvent.press(screen.getByRole('tab', { name: '图书馆' })); expect(await screen.findByText('图书馆座位预约')).toBeTruthy();
    }
    if (label === '学习通') { await fireEvent.press(screen.getByText('去绑定')); expect(await screen.findByText('教务账号')).toBeTruthy(); }
  }
  expect(requests).not.toHaveBeenCalled();
});

it('退出先确认，取消保留会话；确认后清除数据并禁止返回/深链接，重启仍未登录', async () => {
  const stores = memoryStores(SAVED_LOGIN, cachedAccount());
  const layout = () => <EduProvider {...stores} autoSync={false}><AuthNavigator /></EduProvider>;
  const view = await renderRouter({ ...routes, _layout: layout }, { initialUrl: '/profile' });
  await screen.findByText('教务账号');
  await fireEvent.press(screen.getByRole('button', { name: '退出登录' }));
  expect(screen.getByText('确认退出登录？')).toBeTruthy(); expect(stores.loginStore.signOut).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: '取消' })); expect(screen).toHavePathname('/profile');
  await fireEvent.press(screen.getByRole('button', { name: '退出登录' }));
  await fireEvent.press(screen.getByRole('button', { name: '确认操作' }));
  expect(await screen.findByText('教务登录')).toBeTruthy(); expect(screen).toHavePathname('/login');
  expect(stores.loginStore.signOut).toHaveBeenCalled(); expect(stores.cacheStore.clearAccount).toHaveBeenCalledWith(SAVED_LOGIN.session.accountId);
  expect(await stores.cacheStore.readAccount(SAVED_LOGIN.session.accountId)).toBeNull(); expect(await stores.loginStore.loadLogin()).toBeNull();
  await act(async () => { router.push('/study'); }); expect(screen).toHavePathname('/login');
  await act(async () => { if (router.canGoBack()) router.back(); }); expect(screen).toHavePathname('/login');
  await view.unmount();
  await renderRouter({ ...routes, _layout: layout }, { initialUrl: '/' });
  expect(await screen.findByText('教务登录')).toBeTruthy();
});

it('从开发演示退出也回到可操作的真实登录页', async () => {
  await renderRouter({ ...routes, _layout: () => <EduProvider {...memoryStores()} initialMock autoSync={false}><AuthNavigator /></EduProvider> }, { initialUrl: '/profile' });
  await screen.findByText('演示同学');
  await fireEvent.press(screen.getByRole('button', { name: '退出登录' }));
  await fireEvent.press(screen.getByRole('button', { name: '确认操作' }));
  expect(await screen.findByText('教务登录')).toBeTruthy(); expect(screen.getByLabelText('学号')).toBeTruthy();
  expect(screen).toHavePathname('/login');
});

it('登录页面验证成功后先同步一次，完成后自动进入课表', async () => {
  const client = new RealEduClient(), stores = memoryStores();
  jest.spyOn(client, 'prepareLogin').mockResolvedValue({ id: 'test-challenge', imageDataUri: 'data:image/png;base64,AA==' });
  jest.spyOn(client, 'login').mockResolvedValue(SAVED_LOGIN.session);
  const { id } = cachedAccount().semesters[0];
  jest.spyOn(client, 'getSemesters').mockResolvedValue(cachedAccount().semesters);
  jest.spyOn(client, 'getTimetable').mockResolvedValue(cachedAccount().data[id].timetable!);
  jest.spyOn(client, 'getExams').mockResolvedValue([]);
  let finish!: (values: []) => void;
  jest.spyOn(client, 'getGrades').mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
  await renderRouter({ ...routes, _layout: () => <EduProvider {...stores} initialClient={client} autoSync={false}><AuthNavigator /></EduProvider> }, { initialUrl: '/' });
  await screen.findByText('教务登录');
  await fireEvent.changeText(screen.getByLabelText('学号'), SAVED_LOGIN.credentials.account);
  await fireEvent.changeText(screen.getByLabelText('密码'), SAVED_LOGIN.credentials.password);
  await fireEvent.press(screen.getByRole('button', { name: '获取验证码' }));
  await screen.findByLabelText('验证码图片');
  await fireEvent.changeText(screen.getByLabelText('验证码'), 'test');
  await fireEvent.press(screen.getByRole('button', { name: '登录' }));
  expect(screen).toHavePathname('/login');
  expect(screen.getByRole('button', { name: '正在登录' })).toBeDisabled();
  await act(async () => finish([]));
  expect(await screen.findByText('离线缓存课程')).toBeTruthy(); expect(screen).toHavePathname('/');
  expect(client.getTimetable).toHaveBeenCalledTimes(1);
});
