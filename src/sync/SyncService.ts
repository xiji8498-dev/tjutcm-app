import { NotImplementedError } from '@/shared/NotImplementedError';
import type { AcademicScope, AcademicSnapshot } from '@/types/edu';

export interface SyncService {
  sync(scope: AcademicScope): Promise<AcademicSnapshot>;
}

/** 待实现完整抓取及会话失效时的一次重新登录。 */
export class AcademicSyncService implements SyncService {
  async sync(_scope: AcademicScope): Promise<AcademicSnapshot> {
    throw new NotImplementedError('教务同步');
  }
}
