import { NotImplementedError } from '@/shared/NotImplementedError';

export interface NetworkState {
  isConnected: boolean | null;
  /** iOS 不读取 SSID，保持 null。 */
  ssid: string | null;
}

export type Unsubscribe = () => void;

export interface NetworkWatcher {
  subscribe(listener: (state: NetworkState) => void): Unsubscribe;
}

export class DeviceNetworkWatcher implements NetworkWatcher {
  subscribe(_listener: (state: NetworkState) => void): Unsubscribe {
    throw new NotImplementedError('网络变化监听');
  }
}
