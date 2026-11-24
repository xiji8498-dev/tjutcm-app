import { NotImplementedError } from '@/shared/NotImplementedError';
import type { AcademicScope, CachedSnapshot } from '@/types/edu';

export interface CacheStore {
  read(scope: AcademicScope): Promise<CachedSnapshot | null>;
  write(snapshot: CachedSnapshot): Promise<void>;
}

/** 待实现原子持久化、账号/学期隔离及损坏文件备份。 */
export class FileCacheStore implements CacheStore {
  async read(_scope: AcademicScope): Promise<CachedSnapshot | null> {
    throw new NotImplementedError('缓存读取');
  }

  async write(_snapshot: CachedSnapshot): Promise<void> {
    throw new NotImplementedError('缓存写入');
  }
}
