import type { SyncConfiguration } from '@/types/sync';

export const defaultSyncConfiguration: Readonly<SyncConfiguration> = {
  probeUrl: 'http://jiaowu.tjutcm.edu.cn/',
  probeTimeoutMs: 3000,
  campusSsids: [],
  minSyncIntervalSeconds: 21600,
  networkPollSeconds: 60,
  autoSyncEnabled: true,
};
