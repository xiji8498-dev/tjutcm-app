export const RECORDING_MODES = [
  {
    choice: '1',
    aliases: ['1', 'a', 'jiaowu_extra', '教务补充'],
    id: 'jiaowu_extra',
    title: '教务补充',
    entryUrl: 'http://jiaowu.tjutcm.edu.cn/jsxsd/',
    domains: ['tjutcm.edu.cn'],
    outputSubdir: 'jiaowu_extra',
    requiresCampusNetwork: true,
    requiresPhone: false,
    categories: ['login', 'level-exams', 'timetable', 'period-times', 'grades'],
    steps: [
      '在浏览器中手动输入学号、密码、验证码登录教务系统。',
      '打开「等级考试成绩」（或名称类似的社会考试/四六级成绩）页面，等待表格加载完成。',
      '打开「学期课表」页面，等待课表加载完成。',
      '如果系统内有「节次时间表 / 作息时间」页面或说明，打开并等待加载完成（没有可跳过）。',
    ],
  },
  {
    choice: '2',
    aliases: ['2', 'b', 'library', '图书馆预约', '图书馆'],
    id: 'library',
    title: '图书馆预约',
    entryUrl: 'http://yuyue.tjutcm.edu.cn/',
    domains: ['tjutcm.edu.cn'],
    outputSubdir: 'library',
    requiresCampusNetwork: true,
    requiresPhone: false,
    categories: ['login', 'seats', 'reservations'],
    steps: [
      '在打开的 http://yuyue.tjutcm.edu.cn/ 中手动登录（若跳转到学校统一身份认证，同样手动完成登录）。',
      '打开「座位列表 / 选座」页面，等待场馆/阅览室和座位列表加载完成。',
      '打开「我的预约」（或预约记录）页面，等待记录加载完成。',
      '如果当前系统允许，手动预约一个座位，随后立即取消该预约，以便记录预约与取消请求。',
    ],
  },
  {
    choice: '3',
    aliases: ['3', 'c', 'chaoxing', '学习通'],
    id: 'chaoxing',
    title: '学习通',
    entryUrl: 'https://passport2.chaoxing.com/',
    domains: ['chaoxing.com'],
    outputSubdir: 'chaoxing',
    requiresCampusNetwork: false,
    requiresPhone: true,
    categories: ['login', 'courses', 'homework', 'exams'],
    steps: [
      '在打开的 https://passport2.chaoxing.com/ 中用【手机号 + 密码】手动登录（请勿使用扫码登录，以便完整记录密码加密脚本与提交字段）。',
      '登录成功后打开「课程列表」页面，等待课程加载完成。',
      '点进任意一门课程，打开「作业列表」页面并等待加载完成。',
      '在同一门课程（或有考试的课程）中打开「考试列表」页面并等待加载完成。',
    ],
  },
];

export function resolveMode(input) {
  const normalized = String(input ?? '').trim().toLowerCase();
  const matched = RECORDING_MODES.find((mode) => mode.aliases.includes(normalized));
  if (!matched) throw new Error('invalid recording mode');
  return matched;
}
