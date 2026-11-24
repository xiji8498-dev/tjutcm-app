import { NotImplementedError } from '@/shared/NotImplementedError';
import type { Credentials } from '@/types/edu';

export interface CredentialStore {
  load(accountId: string): Promise<Credentials | null>;
  save(accountId: string, credentials: Credentials): Promise<void>;
  delete(accountId: string): Promise<void>;
}

/** 待接入系统 Keychain；禁止使用普通文件代替凭据存储。 */
export class SecureCredentialStore implements CredentialStore {
  async load(_accountId: string): Promise<Credentials | null> {
    throw new NotImplementedError('凭据读取');
  }

  async save(_accountId: string, _credentials: Credentials): Promise<void> {
    throw new NotImplementedError('凭据保存');
  }

  async delete(_accountId: string): Promise<void> {
    throw new NotImplementedError('凭据删除');
  }
}
