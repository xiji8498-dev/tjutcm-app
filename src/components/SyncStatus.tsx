import { Text } from 'react-native';
import type { SyncPhase, SyncStatus as SyncStatusValue } from '@/types/sync';

const labels: Record<SyncPhase, string> = {
  'first-use': '首次使用',
  idle: '空闲',
  offline: '离线使用缓存',
  syncing: '同步中',
  'up-to-date': '已是最新',
  failed: '同步失败',
};

/** 仅定义状态展示接口，尚未连接同步调度器。 */
export function SyncStatus({ status }: { status: SyncStatusValue }) {
  return <Text accessibilityRole="text">{labels[status.phase]}</Text>;
}
