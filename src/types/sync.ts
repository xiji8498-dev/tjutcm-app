export type SyncPhase =
  | 'first-use'
  | 'idle'
  | 'offline'
  | 'syncing'
  | 'up-to-date'
  | 'failed';

export interface SyncStatus {
  phase: SyncPhase;
  lastSuccessAt: string | null;
  needsLogin: boolean;
}

export type SyncTrigger = 'startup' | 'network-change' | 'foreground' | 'manual';

export interface SyncConfiguration {
  probeUrl: string;
  probeTimeoutMs: number;
  campusSsids: string[];
  minSyncIntervalSeconds: number;
  networkPollSeconds: number;
  autoSyncEnabled: boolean;
}
