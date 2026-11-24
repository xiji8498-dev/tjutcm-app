export type AuthErrorCode = 'network' | 'protocol' | 'captcha' | 'credentials' | 'challenge' | 'busy' | 'identity' | 'unsupported' | 'cancelled';

export type AuthProtocolStep = 'page' | 'script' | 'image' | 'session' | 'text' | 'redirect';
const protocolMessages: Record<AuthProtocolStep, string> = {
  page: '无法识别教务登录页，请检查校园网或学校 VPN 后重试。（L01）',
  script: '无法读取学校的登录编码规则，请稍后重试。（L02）',
  image: '教务验证码图片获取失败，请重新获取。（L03）',
  session: '未能建立教务登录会话，请重新获取验证码。（L04）',
  text: '当前设备读取教务页面文字失败，请更新应用后重试。（L05）',
  redirect: '教务地址返回了未预期的跳转，已停止本次登录。（L06）',
};

const messages: Record<AuthErrorCode, string> = {
  network: '暂时无法连接教务系统，请检查校园网或学校 VPN 后重试。',
  protocol: '教务返回的内容未通过校验，暂时无法登录。',
  captcha: '验证码未通过，请重新获取验证码后输入。',
  credentials: '登录未成功，请核对账号、密码和验证码后重试。',
  challenge: '请先获取新的验证码，再提交登录。',
  busy: '正在处理登录，请稍候。',
  identity: '返回的账号信息不匹配，本次登录已停止。',
  unsupported: '请在 iPhone 的 Expo Go 或 iOS 模拟器中使用教务登录。',
  cancelled: '本次登录已取消。',
};

/** 只提供固定错误类别，不附带请求、响应、凭据或底层异常。 */
export class AuthError extends Error {
  constructor(readonly code: AuthErrorCode, readonly step?: AuthProtocolStep) {
    super(code === 'protocol' && step ? protocolMessages[step] : messages[code]);
    this.name = 'AuthError';
  }
}
