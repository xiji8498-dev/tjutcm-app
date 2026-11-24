import { NotImplementedError } from '@/shared/NotImplementedError';

export interface ReachabilityProbe {
  isReachable(): Promise<boolean>;
}

/** 待接入 HEAD/GET、超时及最终域名核对；阶段 0 不发请求。 */
export class HttpReachabilityProbe implements ReachabilityProbe {
  async isReachable(): Promise<boolean> {
    throw new NotImplementedError('教务可达性检测');
  }
}
