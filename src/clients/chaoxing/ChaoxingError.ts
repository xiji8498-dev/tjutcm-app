export type ChaoxingErrorReason =
  | 'credentials'
  | 'verification_required'
  | 'weak_password'
  | 'expired'
  | 'relogin_failed'
  | 'network'
  | 'schema'
  | 'aborted';

const MESSAGES: Record<ChaoxingErrorReason, string> = {
  credentials: '学习通账号或密码错误，请核对手机号与密码后重试。',
  verification_required: '学习通本次登录要求额外安全验证，请稍后再试或在“我的”页重新绑定。',
  weak_password: '学习通提示密码安全等级过低需先修改密码，请先在学习通官方端修改密码后再绑定。',
  expired: '学习通登录状态已过期，请前往“我的”页重新验证绑定。',
  relogin_failed: '学习通会话已过期，自动重新登录失败，请前往“我的”页重新绑定账号。',
  network: '无法连接学习通服务，请检查网络后重试。',
  schema: '学习通页面结构与预期不符，暂时无法读取课程作业与考试。',
  aborted: '已取消学习通同步。',
};

/**
 * 隔离网络层与服务端原始异常，绝不在错误消息中拼接手机号、密码、Cookie 或页面原文。
 */
export class ChaoxingError extends Error {
  readonly reason: ChaoxingErrorReason;

  constructor(reason: ChaoxingErrorReason, safeOverrideMessage?: string) {
    super(safeOverrideMessage ?? MESSAGES[reason]);
    this.name = 'ChaoxingError';
    this.reason = reason;
  }
}

export function mapSafeLoginFailureHint(rawMessage?: unknown): string | undefined {
  if (typeof rawMessage !== 'string') return undefined;
  if (/密码错误|用户名或密码错误|账号或密码/.test(rawMessage)) {
    return '学习通手机号或密码错误，请核对后重试。';
  }
  if (/不存在|未注册/.test(rawMessage)) {
    return '该手机号尚未注册或未开通学习通账号，请核对后重试。';
  }
  if (/频繁|稍后再试|锁定/.test(rawMessage)) {
    return '学习通登录尝试过于频繁，请稍后再试。';
  }
  return undefined;
}
