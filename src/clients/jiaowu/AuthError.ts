export type AuthErrorCode = 'network' | 'protocol' | 'captcha' | 'credentials' | 'challenge' | 'busy' | 'identity' | 'unsupported' | 'cancelled';

const messages: Record<AuthErrorCode, string> = {
  network: '暂时无法连接教务系统，请检查校园网或学校 VPN 后重试。',
  protocol: '教务登录页面或编码脚本已变化，暂时无法安全登录。',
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
  constructor(readonly code: AuthErrorCode) {
    super(messages[code]);
    this.name = 'AuthError';
  }
}
