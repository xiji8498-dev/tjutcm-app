import { renderRouter, screen } from 'expo-router/testing-library';
import { fireEvent } from '@testing-library/react-native';

import TabLayout from '@/app/(tabs)/_layout';
import TimetableScreen from '@/app/(tabs)/index';
import ExamsScreen from '@/app/(tabs)/exams';
import GradesScreen from '@/app/(tabs)/grades';
import ProfileScreen from '@/app/(tabs)/profile';
import { ExpoHttpTransport } from '@/clients/jiaowu/http';

jest.mock('expo-symbols', () => ({ SymbolView: () => null }));

it('四个标签共享真实模式，未登录不发数据请求且保留人工验证码入口', async () => {
  const requests = jest.spyOn(ExpoHttpTransport.prototype, 'request').mockRejectedValue(new Error('离线测试禁止联网'));
  await renderRouter({
    '(tabs)/_layout': TabLayout,
    '(tabs)/index': TimetableScreen,
    '(tabs)/exams': ExamsScreen,
    '(tabs)/grades': GradesScreen,
    '(tabs)/profile': ProfileScreen,
  }, { initialUrl: '/' });

  expect(screen.getByText('请先到“我的”登录教务系统。')).toBeTruthy();
  for (const [label, description] of [
    ['考试', '请先到“我的”登录教务系统。'],
    ['成绩', '请先到“我的”登录教务系统。'],
    ['我的', '连接校园网或学校 VPN 后登录。'],
    ['课表', '请先到“我的”登录教务系统。'],
  ]) {
    // iOS 底部标签使用 button 角色，并把标签序号放进无障碍名称。
    await fireEvent.press(screen.getByRole('button', { name: new RegExp(`^${label}, tab,`) }));
    expect(await screen.findByText(description)).toBeTruthy();
    if (label === '我的') {
      expect(screen.getByLabelText('学号')).toBeTruthy();
      expect(screen.getByLabelText('密码')).toBeTruthy();
    } else expect(screen.getByText('真实教务 · 数据仅保留在本次应用内存')).toBeTruthy();
  }
  expect(requests).not.toHaveBeenCalled();
  requests.mockRestore();
});
