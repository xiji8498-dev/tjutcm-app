import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import ProfileScreen from '@/app/(tabs)/profile';
import type { ChaoxingClient } from '@/clients/ChaoxingClient';
import { ChaoxingError } from '@/clients/chaoxing/ChaoxingError';
import { MockChaoxingClient } from '@/clients/MockChaoxingClient';
import { EduProvider } from '@/features/edu/EduProvider';
import { cachedAccount, memoryStores, SAVED_LOGIN } from './session.fixtures';

it('绑定学习通前先验证登录：验证失败不保存凭据，验证成功才写入钥匙串并打码显示，解绑删除凭据', async () => {
  const stores = memoryStores(SAVED_LOGIN, cachedAccount());
  const mockChaoxing: ChaoxingClient = new MockChaoxingClient();
  const loginSpy = jest
    .spyOn(mockChaoxing, 'login')
    .mockRejectedValueOnce(new ChaoxingError('credentials'))
    .mockResolvedValueOnce({ maskedPhone: '138****0000' });

  const view = await render(
    <EduProvider {...stores} initialChaoxingClient={mockChaoxing} autoSync={false}>
      <ProfileScreen />
    </EduProvider>,
  );
  await screen.findByText('合成同学');

  // 第一次：密码错误 -> 验证失败，绝不写入钥匙串
  await fireEvent.changeText(screen.getByLabelText('学习通手机号'), '13800000000');
  await fireEvent.changeText(screen.getByLabelText('学习通密码'), 'wrong-password');
  await fireEvent.press(screen.getByRole('button', { name: '绑定学习通' }));

  expect(await screen.findByText(/账号或密码错误/)).toBeTruthy();
  expect(stores.loginStore.save).not.toHaveBeenCalled();
  expect(screen.getByText('未绑定')).toBeTruthy();
  expect(screen.queryByText('wrong-password')).toBeNull();

  // 第二次：验证通过 -> 保存到钥匙串并打码展示，密码清空
  await fireEvent.changeText(screen.getByLabelText('学习通密码'), 'synthetic-chaoxing-password');
  await fireEvent.press(screen.getByRole('button', { name: '绑定学习通' }));

  expect(await screen.findByText('已绑定：138****0000')).toBeTruthy();
  expect(loginSpy).toHaveBeenCalledTimes(2);
  expect(stores.loginStore.save).toHaveBeenCalledWith('chaoxing', {
    account: '13800000000',
    password: 'synthetic-chaoxing-password',
  });
  expect(screen.queryByText('13800000000')).toBeNull();
  expect(screen.queryByText('synthetic-chaoxing-password')).toBeNull();

  await view.unmount();
  await render(
    <EduProvider {...stores} initialChaoxingClient={mockChaoxing} autoSync={false}>
      <ProfileScreen />
    </EduProvider>,
  );
  expect(await screen.findByText('已绑定：138****0000')).toBeTruthy();

  await fireEvent.press(screen.getByRole('button', { name: '解绑学习通' }));
  await fireEvent.press(screen.getByRole('button', { name: '确认操作' }));
  await waitFor(async () => {
    expect(await stores.loginStore.load('chaoxing')).toBeNull();
  });
  expect(await screen.findByLabelText('学习通手机号')).toHaveProp('value', '');
});

it('清除缓存先确认，清除后账号保留；设置可保存读回并拒绝无效日期', async () => {
  const stores = memoryStores(SAVED_LOGIN, cachedAccount());
  const view = await render(<EduProvider {...stores} autoSync={false}><ProfileScreen /></EduProvider>);
  await screen.findByText('合成同学');
  await fireEvent(screen.getByLabelText('显示周末'), 'valueChange', false);
  await fireEvent.changeText(screen.getByLabelText('学期开始日期'), '2026-02-30');
  await fireEvent.press(screen.getByRole('button', { name: '保存开学日期' }));
  expect(await screen.findByText('请输入有效日期，格式为 YYYY-MM-DD。')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('学期开始日期'), '2026-09-01');
  await fireEvent.press(screen.getByRole('button', { name: '保存开学日期' }));
  await view.unmount();
  await render(<EduProvider {...stores} autoSync={false}><ProfileScreen /></EduProvider>);
  expect(await screen.findByLabelText('学期开始日期')).toHaveProp('value', '2026-09-01');
  expect(screen.getByLabelText('显示周末')).toHaveProp('value', false);
  await fireEvent.press(screen.getByRole('button', { name: '清除缓存' }));
  expect(stores.cacheStore.clearAccount).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: '确认操作' }));
  expect(await screen.findByText('本地缓存已清除。')).toBeTruthy();
  expect(screen.getByText('合成同学')).toBeTruthy();
  expect(await stores.loginStore.loadLogin()).toEqual(SAVED_LOGIN);
  expect(await stores.cacheStore.readAccount(SAVED_LOGIN.session.accountId)).toBeNull();
});
