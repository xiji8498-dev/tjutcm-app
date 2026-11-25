export type EduDataErrorCode = 'not-authenticated' | 'expired' | 'schema' | 'semester' | 'cancelled';
const messages: Record<EduDataErrorCode, string> = {
  'not-authenticated': '本机网络会话不可用，请到“我的”退出后重新登录；已有缓存仍可查看。（D01）',
  expired: '教务网络会话已失效，请到“我的”退出后重新获取验证码登录；已有缓存仍可查看。（D02）',
  schema: '教务数据格式未通过校验，请保留此提示并反馈。（D03）',
  semester: '教务页面未提供匹配的学期，请刷新学期后重试。（D04）',
  cancelled: '本次教务读取已取消。（D05）',
};
/** 不附带 URL、原始正文、Cookie 或底层异常。 */
export class EduDataError extends Error {
  constructor(readonly code: EduDataErrorCode) { super(messages[code]); this.name = 'EduDataError'; }
}
