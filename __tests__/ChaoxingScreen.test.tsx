import { act, fireEvent, render, screen } from '@testing-library/react-native';
import ChaoxingScreen from '@/app/(tabs)/chaoxing';
import { ChaoxingError } from '@/clients/chaoxing/ChaoxingError';
import { MockChaoxingClient } from '@/clients/MockChaoxingClient';
import { ChaoxingView } from '@/features/chaoxing/ChaoxingView';
import { parseBeijingDateTimeMs } from '@/features/chaoxing/sorting';
import { EduProvider } from '@/features/edu/EduProvider';
import { chaoxingDemoData } from '@/mock/chaoxingDemoData';
import { cachedAccount, memoryStores, SAVED_LOGIN } from './session.fixtures';

jest.mock('expo-router', () => {
  const actual = jest.requireActual('expo-router');
  const React = require('react');
  const { Text } = require('react-native');
  return {
    ...actual,
    Link: ({ children }: { children: React.ReactNode }) => <Text>{children}</Text>,
    useFocusEffect: (effect: () => void | (() => void)) => {
      React.useEffect(() => effect(), [effect]);
    },
  };
});

describe('学习通标签页（未绑定提示、快到期标红、30 分钟同步间隔、离线缓存）', () => {
  it('未绑定时显示明确提示与“去绑定”入口', async () => {
    await render(
      <ChaoxingView
        chaoxingPhone={null}
        data={null}
        syncing={false}
        message=""
        onRefresh={() => {}}
      />,
    );
    expect(screen.getByText('还未绑定学习通账号')).toBeTruthy();
    expect(screen.getByText('去绑定')).toBeTruthy();
  });

  it('已绑定时展示作业和考试两部分，距离截止 48 小时内的未交作业标红显示“快到期”', async () => {
    const fixedNow = parseBeijingDateTimeMs('2026-11-26 05:00')!;
    const onRefresh = jest.fn();

    await render(
      <ChaoxingView
        chaoxingPhone="13800138000"
        data={{
          courses: chaoxingDemoData.courses,
          homework: chaoxingDemoData.homework,
          exams: chaoxingDemoData.exams,
          lastSyncAt: '2026-11-26T00:00:00.000Z',
        }}
        syncing={false}
        message=""
        nowMs={fixedNow}
        onRefresh={onRefresh}
      />,
    );

    expect(screen.getByText(/账号：138\*\*\*\*8000/)).toBeTruthy();
    expect(screen.getByText(/上次更新时间：/)).toBeTruthy();
    expect(screen.getByText('作业')).toBeTruthy();
    expect(screen.getByText('考试')).toBeTruthy();

    // 2026-11-26 20:00 距离 05:00 仅 15 小时 -> 标红快到期
    expect(screen.getByTestId('chaoxing-hw-urgent-demo-cx-hw-1')).toBeTruthy();
    expect(screen.getByText('快到期')).toBeTruthy();
    // 2026-12-03 截止的未交作业不标红
    expect(screen.getByTestId('chaoxing-hw-demo-cx-hw-2')).toBeTruthy();

    // 已交 / 已批改状态文案符合 DESIGN_V2
    expect(screen.getByText('已交')).toBeTruthy();
    expect(screen.getByText('已批改')).toBeTruthy();

    // 考试部分显示开始和结束时间
    expect(screen.getByText('针灸学阶段性在线理论测试')).toBeTruthy();
    expect(screen.getByText(/2026-12-10 19:00 至 2026-12-10 20:30/)).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: '刷新学习通' }));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it('遵循 30 分钟自动同步间隔，离线失败时保留本地缓存和上次更新时间，手动刷新可立即触发', async () => {
    const recentSyncIso = new Date(Date.now() - 5 * 60 * 1000).toISOString(); // 5 分钟前刚同步过
    const initialAccountCache = {
      ...cachedAccount(),
      chaoxing: {
        courses: chaoxingDemoData.courses,
        homework: chaoxingDemoData.homework,
        exams: chaoxingDemoData.exams,
        lastSyncAt: recentSyncIso,
      },
    };
    const stores = memoryStores(SAVED_LOGIN, initialAccountCache);
    await stores.loginStore.save('chaoxing', {
      account: '13800138000',
      password: 'synthetic-password',
    });

    const chaoxingClient = new MockChaoxingClient();
    const fetchSpy = jest
      .spyOn(chaoxingClient, 'fetchSnapshot')
      .mockRejectedValueOnce(new ChaoxingError('network'));

    await render(
      <EduProvider
        {...stores}
        initialChaoxingClient={chaoxingClient}
        probe={{ isReachable: async () => false }}
      >
        <ChaoxingScreen />
      </EduProvider>,
    );

    // 恢复后显示缓存中的作业，且因距上次同步不足 30 分钟，不自动触发网络抓取
    expect(await screen.findByText('第四章 解表药功效鉴别练习')).toBeTruthy();
    expect(fetchSpy).not.toHaveBeenCalled();

    // 手动刷新绕过 30 分钟限制；模拟离线失败，仍保留本地缓存与上次更新时间并提示离线缓存
    await act(async () => {
      await fireEvent.press(screen.getByRole('button', { name: '刷新学习通' }));
    });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
    expect(await screen.findByText(/当前显示本地缓存/)).toBeTruthy();
    expect(screen.getByText('第四章 解表药功效鉴别练习')).toBeTruthy();
    expect(screen.getByText(/上次更新时间：(?!尚未同步)/)).toBeTruthy();
  });
});
