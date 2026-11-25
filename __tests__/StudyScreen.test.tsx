import * as Linking from 'expo-linking';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import appConfig from '../app.json';
import StudyScreen from '@/app/(tabs)/study';
import { parseGrades } from '@/clients/jiaowu/academic';
import { RealEduClient } from '@/clients/RealEduClient';
import { EduProvider } from '@/features/edu/EduProvider';
import { ExamsView } from '@/features/study/ExamsView';
import { partitionAndSortExams } from '@/features/study/exams';
import { summarizeSemesterGrades } from '@/features/study/gpa';
import { LIBRARY_RESERVATION_URL } from '@/features/study/LibraryView';
import { validAccountCache, type AccountCache } from '@/storage/accountCache';
import { academicFixture, OTHER_TERM, TERM } from './capture.fixtures';
import { memoryStores, SAVED_LOGIN, TEST_SESSION } from './session.fixtures';

function multiSemesterCache(): AccountCache {
  return {
    schemaVersion: 1,
    accountId: TEST_SESSION.accountId,
    semesters: [TERM, OTHER_TERM],
    semesterId: TERM.id,
    lastSyncAt: '2026-11-25T08:00:00.000Z',
    settings: {},
    data: {
      [TERM.id]: {
        grades: [
          { id: 'g1', semesterId: TERM.id, courseName: '中医基础理论', credits: 4, score: 90, gradePoint: 4.0, courseNature: '专业基础课' },
          { id: 'g2', semesterId: TERM.id, courseName: '大学英语', credits: 2, score: 80, gradePoint: 3.0, courseNature: '公共课程（1）' },
          { id: 'g3', semesterId: TERM.id, courseName: '创新创业导论', credits: 1, score: '通过', gradePoint: null, courseNature: '创新创业类' },
        ],
        exams: [
          { id: 'e-past', semesterId: TERM.id, courseName: '医古文期中', date: '2026-11-10', startTime: '09:00', endTime: '11:00', location: '敏讷园甲101', seat: '09' },
          { id: 'e-later', semesterId: TERM.id, courseName: '系统解剖学', date: '2026-12-05', startTime: '14:00', endTime: '16:00', location: '敏讷园甲202', seat: '15' },
          { id: 'e-soon', semesterId: TERM.id, courseName: '中医诊断学', date: '2026-11-26', startTime: '09:00', endTime: '11:00', location: '勤拙园乙102', seat: '21' },
        ],
      },
      [OTHER_TERM.id]: {
        grades: [
          { id: 'g4', semesterId: OTHER_TERM.id, courseName: '中药学', credits: 3, score: 85, gradePoint: 3.5, courseNature: '专业课' },
        ],
      },
    },
    levelExams: [
      {
        id: 'lvl-1',
        courseName: '全国大学英语四、六级考试（英语四级）',
        writtenScore: '512',
        machineScore: '0',
        totalScore: '512',
        writtenLevel: null,
        machineLevel: null,
        totalLevel: null,
        examDate: '2025-12-13',
      },
    ],
  };
}

describe('阶段 5.4：学习页计算逻辑与界面', () => {
  it('录制成绩样本的学分加权平均绩点与总学分计算准确，跳过“通过”与 0 学分课程的绩点分母', () => {
    const parsed = parseGrades(academicFixture('grades'), TERM);
    const summary = summarizeSemesterGrades(parsed);
    expect(summary.courseCount).toBe(26);
    expect(summary.gpaCredits).toBe(17.3);
    expect(summary.totalCredits).toBe(32.8);
    expect(summary.weightedGpa).toBe(2.34);

    const withFailure = summarizeSemesterGrades([
      { id: 'f1', semesterId: TERM.id, courseName: '高等数学', credits: 4, score: 55, gradePoint: 0 },
      { id: 'f2', semesterId: TERM.id, courseName: '线性代数', credits: 2, score: 90, gradePoint: 4 },
    ]);
    expect(withFailure.totalCredits).toBe(2);
    expect(withFailure.gpaCredits).toBe(6);
    expect(withFailure.weightedGpa).toBe(1.33);
  });

  it('成绩页支持多学期分组、学期筛选、显示课程性质/加权绩点/总学分/计算说明与等级考试分组', async () => {
    const cache = multiSemesterCache();
    expect(validAccountCache(cache, TEST_SESSION.accountId)).toBe(true);
    const client = new RealEduClient();
    jest.spyOn(client, 'getGrades').mockResolvedValue(cache.data[TERM.id].grades!);
    jest.spyOn(client, 'getLevelExams').mockResolvedValue([
      ...cache.levelExams!,
      {
        id: 'lvl-2',
        courseName: '全国计算机等级考试（二级）',
        writtenScore: null,
        machineScore: null,
        totalScore: null,
        writtenLevel: null,
        machineLevel: '优秀',
        totalLevel: '优秀',
        examDate: '2026-03-28',
      },
    ]);

    await render(
      <EduProvider {...memoryStores(SAVED_LOGIN, cache)} initialClient={client} autoSync={false}>
        <StudyScreen />
      </EduProvider>,
    );

    expect(await screen.findByText('3.67')).toBeTruthy();
    expect(screen.getByText('7')).toBeTruthy();
    expect(screen.getByText('中药学')).toBeTruthy();
    expect(screen.getByText('课程性质：专业基础课')).toBeTruthy();
    expect(screen.getByText(/计算方法：平均绩点 = ∑\(课程绩点 × 学分\)/)).toBeTruthy();
    expect(screen.getByText('等级考试')).toBeTruthy();
    expect(screen.getByText('全国大学英语四、六级考试（英语四级）')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: `选择学期：${TERM.name}` }));
    expect(screen.queryByText('中药学')).toBeNull();
    expect(screen.getByText('中医基础理论')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: '读取成绩' }));
    expect(await screen.findByText('全国计算机等级考试（二级）')).toBeTruthy();
    expect(client.getGrades).toHaveBeenCalledWith(TERM.id, expect.any(Object));
    expect(client.getLevelExams).toHaveBeenCalledTimes(1);
  });

  it('考试安排按时间升序排列、显示北京时间倒计时，并将已结束考试默认折叠在下方', async () => {
    const fixedNow = new Date('2026-11-25T10:00:00+08:00');
    const cache = multiSemesterCache();
    const ranked = partitionAndSortExams(cache.data[TERM.id].exams!, fixedNow);
    expect(ranked.upcoming.map((item) => item.exam.courseName)).toEqual(['中医诊断学', '系统解剖学']);
    expect(ranked.upcoming[0].countdownLabel).toBe('还有 1 天（明天）');
    expect(ranked.upcoming[1].countdownLabel).toBe('还有 10 天');
    expect(ranked.finished.map((item) => item.exam.courseName)).toEqual(['医古文期中']);

    await render(
      <EduProvider {...memoryStores(SAVED_LOGIN, cache)} initialClient={new RealEduClient()} autoSync={false}>
        <ExamsView now={fixedNow} />
      </EduProvider>,
    );

    expect(await screen.findByText('中医诊断学')).toBeTruthy();
    expect(screen.getByText('还有 1 天（明天）')).toBeTruthy();
    expect(screen.getByText('地点：勤拙园乙102 · 座位号：21')).toBeTruthy();

    expect(screen.queryByText('医古文期中')).toBeNull();
    const foldToggle = screen.getByRole('button', { name: '已结束的考试（1 场）' });
    expect(foldToggle.props.accessibilityState).toMatchObject({ expanded: false });
    await fireEvent.press(foldToggle);
    expect(await screen.findByText('医古文期中')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '已结束的考试（1 场）' }));
    expect(screen.queryByText('医古文期中')).toBeNull();
  });

  it('图书馆预约页嵌入 yuyue.tjutcm.edu.cn、开启 Cookie 持久化、支持返回/刷新/在 Safari 打开及加载失败提示', async () => {
    const openSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);
    const seatPageWithQuery = new URL('seat?session=do-not-leak', LIBRARY_RESERVATION_URL).href;
    const expectedCleanUrl = new URL('seat', LIBRARY_RESERVATION_URL).href;
    try {
      await render(
        <EduProvider {...memoryStores(SAVED_LOGIN, multiSemesterCache())} initialClient={new RealEduClient()} autoSync={false}>
          <StudyScreen />
        </EduProvider>,
      );

      await fireEvent.press(screen.getByRole('tab', { name: '图书馆' }));
      expect(await screen.findByText('图书馆座位预约')).toBeTruthy();

      const webview = screen.getByTestId('library-webview');
      expect(webview.props.source).toEqual({ uri: LIBRARY_RESERVATION_URL });
      expect(webview.props.sharedCookiesEnabled).toBe(true);
      expect(webview.props.thirdPartyCookiesEnabled).toBe(true);
      expect(webview.props.domStorageEnabled).toBe(true);
      expect(webview.props.incognito).toBe(false);

      const backButton = screen.getByRole('button', { name: '返回' });
      expect(backButton).toBeDisabled();

      await act(async () => {
        webview.props.onNavigationStateChange({
          canGoBack: true,
          url: seatPageWithQuery,
        });
      });
      expect(screen.getByRole('button', { name: '返回' })).not.toBeDisabled();

      await fireEvent.press(screen.getByRole('button', { name: '在 Safari 打开' }));
      expect(openSpy).toHaveBeenCalledWith(expectedCleanUrl);

      await act(async () => {
        webview.props.onError();
      });
      expect(await screen.findByText('无法打开图书馆预约页面')).toBeTruthy();
      expect(screen.getByText(/校园网 Wi-Fi/)).toBeTruthy();

      await fireEvent.press(screen.getByRole('button', { name: '刷新' }));
      expect(screen.queryByText('无法打开图书馆预约页面')).toBeNull();
    } finally {
      openSpy.mockRestore();
    }
  });

  it('app.json 的 iOS ATS 例外覆盖 yuyue.tjutcm.edu.cn 且未全局关闭 ATS', () => {
    const ats = appConfig.expo.ios.infoPlist.NSAppTransportSecurity as Record<string, unknown>;
    expect(ats.NSAllowsArbitraryLoads).toBeUndefined();
    const domains = ats.NSExceptionDomains as Record<string, Record<string, unknown>>;
    expect(domains['tjutcm.edu.cn']).toEqual({
      NSExceptionAllowsInsecureHTTPLoads: true,
      NSIncludesSubdomains: true,
    });
  });
});
