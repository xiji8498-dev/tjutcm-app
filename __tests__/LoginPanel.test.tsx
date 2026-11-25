import { fireEvent, render, screen } from '@testing-library/react-native';
import { LoginPanel } from '@/features/auth/LoginPanel';
import { AuthError } from '@/clients/jiaowu/AuthError';
import { TEST_ACCOUNT, TEST_PASSWORD, TEST_CAPTCHA } from './jiaowu.fixtures';

const challenge = { id: 'synthetic-challenge', imageDataUri: 'data:image/jpeg;base64,/9j/2Q==' };

function mockClient() {
  return {
    prepareLogin: jest.fn().mockResolvedValue(challenge),
    login: jest.fn().mockResolvedValue({ accountId: TEST_ACCOUNT, displayName: '演示同学' }),
    logout: jest.fn().mockResolvedValue(undefined),
  };
}

async function fillForm() {
  await fireEvent.changeText(screen.getByLabelText('学号'), TEST_ACCOUNT);
  await fireEvent.changeText(screen.getByLabelText('密码'), TEST_PASSWORD);
  await fireEvent.press(screen.getByRole('button', { name: '获取验证码' }));
  await screen.findByLabelText('验证码图片');
  await fireEvent.changeText(screen.getByLabelText('验证码'), TEST_CAPTCHA);
}

it('初次进入不联网；填写并获取验证码后可以登录，再清除本机登录', async () => {
  const client = mockClient();
  await render(<LoginPanel client={client} />);
  expect(client.prepareLogin).not.toHaveBeenCalled();
  expect(client.login).not.toHaveBeenCalled();
  expect(screen.getByLabelText('密码').props.secureTextEntry).toBe(true);
  await fillForm();
  await fireEvent.press(screen.getByRole('button', { name: '登录' }));
  expect(await screen.findByText('已登录')).toBeTruthy();
  expect(client.login).toHaveBeenCalledWith({ account: TEST_ACCOUNT, password: TEST_PASSWORD }, { challengeId: challenge.id, captcha: TEST_CAPTCHA });
  expect(screen.getByText('登录已验证。请到课表、考试或成绩页选择学期并读取数据。')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: '清除本机登录' }));
  expect(await screen.findByLabelText('密码')).toHaveProp('value', '');
  expect(screen.getByLabelText('学号')).toHaveProp('value', '');
  expect(client.logout).toHaveBeenCalled();
});

it('提交期间禁用重复操作、立即清空密码；失败后要求新验证码且不显示底层秘密', async () => {
  const client = mockClient();
  let reject!: (error: Error) => void;
  client.login.mockImplementationOnce(() => new Promise((_, fail) => { reject = fail; }));
  await render(<LoginPanel client={client} />);
  await fillForm();
  await fireEvent.press(screen.getByRole('button', { name: '登录' }));
  expect(screen.getByLabelText('密码')).toHaveProp('value', '');
  expect(screen.getByRole('button', { name: '正在登录' })).toBeDisabled();
  reject(new Error(`raw ${TEST_PASSWORD} Cookie=synthetic-secret`));
  expect(await screen.findByRole('alert')).toHaveTextContent('登录未完成，请重新获取验证码后重试。');
  expect(screen.queryByText(new RegExp(TEST_PASSWORD))).toBeNull();
  expect(screen.getByRole('button', { name: '登录' })).toBeDisabled();
  expect(client.login).toHaveBeenCalledTimes(1);
});

it('网络不可用时显示固定提示，并允许重新获取验证码', async () => {
  const client = mockClient();
  client.prepareLogin.mockRejectedValueOnce(new AuthError('network'));
  await render(<LoginPanel client={client} />);
  await fireEvent.press(screen.getByRole('button', { name: '获取验证码' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('暂时无法连接教务系统，请检查校园网或学校 VPN 后重试。');
  await fireEvent.press(screen.getByRole('button', { name: '获取验证码' }));
  expect(await screen.findByLabelText('验证码图片')).toBeTruthy();
});

it('验证码请求挂起时可以取消，晚到图片不会重新出现', async () => {
  const client = mockClient();
  let finish!: (value: typeof challenge) => void;
  client.prepareLogin.mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }));
  await render(<LoginPanel client={client} />);
  await fireEvent.press(screen.getByRole('button', { name: '获取验证码' }));
  await fireEvent.press(screen.getByRole('button', { name: '取消本次登录' }));
  expect(client.logout).toHaveBeenCalled();
  expect(screen.getByRole('button', { name: '获取验证码' })).not.toBeDisabled();
  finish(challenge);
  await Promise.resolve();
  expect(screen.queryByLabelText('验证码图片')).toBeNull();
});
