import CryptoJS from 'crypto-js';
import { ChaoxingError } from '@/clients/chaoxing/ChaoxingError';
import {
  DEFAULT_CHAOXING_TRANSFER_KEY,
  encryptByChaoxingAes,
  extractTransferKey,
  maskChaoxingPhone,
} from '@/clients/chaoxing/crypto';
import {
  parseChaoxingCourseList,
  parseChaoxingCourseNav,
  parseChaoxingExamList,
  parseChaoxingHomeworkList,
  parseChaoxingLoginForm,
  parseChaoxingLoginResult,
} from '@/clients/chaoxing/parser';
import {
  isHomeworkDueSoon,
  parseBeijingDateTimeMs,
  sortChaoxingExams,
  sortChaoxingHomework,
} from '@/features/chaoxing/sorting';
import {
  CAPTURED_COURSE_LIST_HTML,
  CAPTURED_EXAMS_EMPTY_HTML,
  CAPTURED_EXAMS_LIST_HTML,
  CAPTURED_HOMEWORK_EMPTY_HTML,
  CAPTURED_HOMEWORK_LIST_HTML,
  CAPTURED_LOGIN_HTML,
  CAPTURED_LOGIN_SCRIPT,
  makeCapturedCourseNavHtml,
} from './fixtures/chaoxing/chaoxingCapture.fixtures';

const PASSPORT_ORIGIN = 'https://passport2.chaoxing.com';
const SPACE_ORIGIN = 'https://i.mooc.chaoxing.com';
const MOOC_ORIGIN = 'https://mooc1-1.chaoxing.com';

describe('学习通登录加密与脚本密钥提取', () => {
  it('使用 AES-128-CBC (Key=IV=transferKey, PKCS#7) 加密并可逆还原，手机号安全打码', () => {
    const key = extractTransferKey(CAPTURED_LOGIN_SCRIPT);
    expect(key).toBe(DEFAULT_CHAOXING_TRANSFER_KEY);

    const cipherPhone = encryptByChaoxingAes('13800138000', key!);
    const cipherPwd = encryptByChaoxingAes('SyntheticPass#2026', key!);
    expect(cipherPhone).not.toContain('13800138000');
    expect(cipherPwd).not.toContain('SyntheticPass#2026');

    const keyWords = CryptoJS.enc.Utf8.parse(DEFAULT_CHAOXING_TRANSFER_KEY);
    const decrypted = CryptoJS.AES.decrypt(cipherPwd, keyWords, {
      iv: keyWords,
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    }).toString(CryptoJS.enc.Utf8);
    expect(decrypted).toBe('SyntheticPass#2026');

    expect(maskChaoxingPhone('13800138000')).toBe('138****8000');
    expect(maskChaoxingPhone('+86 13912345678')).toBe('139****5678');
  });

  it('解析登录页隐藏表单字段与 fanyalogin 响应结果', () => {
    const form = parseChaoxingLoginForm(CAPTURED_LOGIN_HTML, PASSPORT_ORIGIN);
    expect(form.fields.t).toBe('true');
    expect(form.fields.fid).toBe('-1');
    expect(form.needVcode).toBe(false);
    expect(form.loginScriptUrl).toContain('/js/fanya/login.js');

    const ok = parseChaoxingLoginResult(
      JSON.stringify({ status: true, url: encodeURIComponent(SPACE_ORIGIN) }),
    );
    expect(ok.redirectUrl).toBe(new URL('/', SPACE_ORIGIN).toString());

    expect(() =>
      parseChaoxingLoginResult(JSON.stringify({ status: false, msg2: '用户名或密码错误' })),
    ).toThrow(expect.objectContaining({ reason: 'credentials' }));

    expect(() =>
      parseChaoxingLoginResult(JSON.stringify({ status: false, needVcode: 1 })),
    ).toThrow(expect.objectContaining({ reason: 'verification_required' }));
  });
});

describe('学习通课程、导航、作业与考试 HTML 解析器', () => {
  it('从 courselistdata 解析课程列表并准确标记已结课课程', () => {
    const courses = parseChaoxingCourseList(CAPTURED_COURSE_LIST_HTML, MOOC_ORIGIN);
    expect(courses).toHaveLength(3);
    expect(courses[0]).toMatchObject({
      courseId: '24000101',
      clazzId: '91000101',
      cpi: '500001',
      name: '中药学',
      teacher: '郭老师',
      ended: false,
    });
    expect(courses[2]).toMatchObject({
      courseId: '23000999',
      name: '医学导论（往期）',
      ended: true,
    });
  });

  it('从课程主页 .stuNavigationList 组装只读作业与考试列表地址', () => {
    const nav = parseChaoxingCourseNav(
      makeCapturedCourseNavHtml('24000101', '91000101', '500001'),
      MOOC_ORIGIN,
    );
    expect(nav.homeworkUrl).toContain('/mooc2/work/list?');
    expect(nav.homeworkUrl).toContain('courseId=24000101');
    expect(nav.homeworkUrl).toContain('classId=91000101');
    expect(nav.homeworkUrl).toContain('enc=workenc-synthetic-24000101');

    expect(nav.examUrl).toContain('/exam-ans/mooc2/exam/exam-list?');
    expect(nav.examUrl).toContain('courseid=24000101');
    expect(nav.examUrl).toContain('enc=examenc-synthetic-24000101');
    expect(nav.examUrl).toContain('enc2=enc2-synthetic-24000101');
  });

  it('正确解析空状态与三类作业状态（未交 / 已交 / 已批改）及考试起止时间', () => {
    const course = { courseId: '24000101', clazzId: '91000101', name: '中药学' };
    expect(parseChaoxingHomeworkList(CAPTURED_HOMEWORK_EMPTY_HTML, course)).toEqual([]);
    expect(parseChaoxingExamList(CAPTURED_EXAMS_EMPTY_HTML, course)).toEqual([]);

    const homework = parseChaoxingHomeworkList(CAPTURED_HOMEWORK_LIST_HTML, course);
    expect(homework).toEqual([
      expect.objectContaining({
        id: 'hw-24000101-91000101-301001',
        courseName: '中药学',
        title: '第三章 解表药配伍辨析作业',
        status: 'unsubmitted',
        deadline: '2026-11-26 18:00',
      }),
      expect.objectContaining({
        id: 'hw-24000101-91000101-301002',
        title: '第二章 中药炮制与配伍禁忌',
        status: 'submitted',
        deadline: '2026-11-20 23:59',
      }),
      expect.objectContaining({
        id: 'hw-24000101-91000101-301003',
        title: '第一章 中药的起源与道地药材',
        status: 'graded',
        deadline: '2026-11-10 22:00',
      }),
    ]);

    const exams = parseChaoxingExamList(CAPTURED_EXAMS_LIST_HTML, {
      courseId: '24000102',
      clazzId: '91000102',
      name: '针灸学',
    });
    expect(exams).toEqual([
      expect.objectContaining({
        courseName: '针灸学',
        title: '经络腧穴阶段在线测验',
        status: 'upcoming',
        startTime: '2026-12-08 19:00',
        endTime: '2026-12-08 20:30',
      }),
      expect.objectContaining({
        courseName: '针灸学',
        title: '总论随堂理论小测',
        status: 'completed',
        startTime: '2026-11-05 14:00',
        endTime: '2026-11-05 15:00',
      }),
    ]);
  });

  it('遇到登录页识别为会话过期，遇到异常 HTML 识别为结构不符', () => {
    const course = { courseId: '24000101', clazzId: '91000101', name: '中药学' };
    expect(() => parseChaoxingHomeworkList(CAPTURED_LOGIN_HTML, course)).toThrow(
      new ChaoxingError('expired'),
    );
    expect(() => parseChaoxingHomeworkList('<html><body>unexpected</body></html>', course)).toThrow(
      new ChaoxingError('schema'),
    );
  });

  it('快到期作业（48 小时内未交）准确标红并排在首位', () => {
    const nowMs = parseBeijingDateTimeMs('2026-11-25 20:00')!;
    const homework = parseChaoxingHomeworkList(CAPTURED_HOMEWORK_LIST_HTML, {
      courseId: '24000101',
      clazzId: '91000101',
      name: '中药学',
    });
    const urgentLater = {
      ...homework[0],
      id: 'hw-later',
      title: '下周作业',
      deadline: '2026-12-05 20:00',
      remainingText: null,
    };

    expect(isHomeworkDueSoon(homework[0], nowMs)).toBe(true);
    expect(isHomeworkDueSoon(urgentLater, nowMs)).toBe(false);
    expect(isHomeworkDueSoon(homework[1], nowMs)).toBe(false);

    const sorted = sortChaoxingHomework([homework[2], urgentLater, homework[0]], nowMs);
    expect(sorted.map((item) => item.id)).toEqual([
      homework[0].id,
      'hw-later',
      homework[2].id,
    ]);

    const exams = parseChaoxingExamList(CAPTURED_EXAMS_LIST_HTML, {
      courseId: '24000102',
      clazzId: '91000102',
      name: '针灸学',
    });
    const sortedExams = sortChaoxingExams([exams[1], exams[0]]);
    expect(sortedExams[0].title).toBe('经络腧穴阶段在线测验');
  });
});
