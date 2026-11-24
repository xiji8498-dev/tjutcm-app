import { NotImplementedError } from '@/shared/NotImplementedError';
import type { SyncStatus, SyncTrigger } from '@/types/sync';
import type { Unsubscribe } from '@/network/NetworkWatcher';

export interface SyncScheduler {
  start(): void;
  stop(): void;
  requestSync(trigger: SyncTrigger): Promise<void>;
  subscribe(listener: (status: SyncStatus) => void): Unsubscribe;
}

/** 待实现启动延迟、节流、去抖及单任务互斥。 */
export class DefaultSyncScheduler implements SyncScheduler {
  start(): void {
    throw new NotImplementedError('同步调度启动');
  }

  stop(): void {
    throw new NotImplementedError('同步调度停止');
  }

  async requestSync(_trigger: SyncTrigger): Promise<void> {
    throw new NotImplementedError('同步调度');
  }

  subscribe(_listener: (status: SyncStatus) => void): Unsubscribe {
    throw new NotImplementedError('同步状态订阅');
  }
}
