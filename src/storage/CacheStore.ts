import * as FileSystem from 'expo-file-system/legacy';
import type { AcademicScope, CachedSnapshot } from '@/types/edu';
import { emptyAccountCache, validAccountCache, type AccountCache, type AccountCacheStore } from './accountCache';

export interface CacheStore {
  read(scope: AcademicScope): Promise<CachedSnapshot | null>;
  write(snapshot: CachedSnapshot): Promise<void>;
}

/** 异步 IO；串行写入和删除，防止退出后在途写入复活缓存。 */
export class FileCacheStore implements CacheStore, AccountCacheStore {
  private queue: Promise<unknown> = Promise.resolve();
  private directory(): string {
    if (!FileSystem.documentDirectory) throw new Error('当前设备不支持本地缓存。');
    return `${FileSystem.documentDirectory}academic-cache/`;
  }
  private async committedFiles(id: string): Promise<string[]> {
    if (!(await FileSystem.getInfoAsync(this.directory())).exists) return [];
    const prefix = `${encodeURIComponent(id)}.json.`;
    return (await FileSystem.readDirectoryAsync(this.directory())).filter((file) => file.startsWith(prefix)
      && /^\d{16}$/.test(file.slice(prefix.length))).sort();
  }
  private serial<T>(work: () => Promise<T>): Promise<T> {
    const next = this.queue.then(work); this.queue = next.catch(() => {}); return next;
  }
  async readAccount(accountId: string): Promise<AccountCache | null> {
    await this.queue;
    const latest = (await this.committedFiles(accountId)).at(-1);
    if (!latest) return null;
    const path = `${this.directory()}${latest}`, info = await FileSystem.getInfoAsync(path);
    if (!info.exists) return null;
    try {
      if (info.isDirectory || info.size > 8 * 1024 * 1024) throw new Error('缓存格式错误');
      const value: unknown = JSON.parse(await FileSystem.readAsStringAsync(path));
      if (!validAccountCache(value, accountId)) throw new Error('缓存格式错误');
      return value;
    } catch {
      await FileSystem.moveAsync({ from: path, to: `${path}.corrupt-${Date.now()}` });
      return null;
    }
  }
  writeAccount(value: AccountCache): Promise<void> {
    const contents = JSON.stringify(value);
    return this.serial(async () => {
      await FileSystem.makeDirectoryAsync(this.directory(), { intermediates: true });
      // Expo moveAsync 会先删除目标；用全新代号避免覆盖窗口，旧版在提交前始终可读。
      const oldFiles = await this.committedFiles(value.accountId);
      const version = Math.max(Date.now(), Number(oldFiles.at(-1)?.slice(-16) ?? 0) + 1);
      const destination = `${this.directory()}${encodeURIComponent(value.accountId)}.json.${String(version).padStart(16, '0')}`;
      const temporary = `${destination}.tmp`;
      await FileSystem.writeAsStringAsync(temporary, contents);
      await FileSystem.moveAsync({ from: temporary, to: destination });
      for (const file of oldFiles) await FileSystem.deleteAsync(`${this.directory()}${file}`, { idempotent: true });
    });
  }
  clearAccount(accountId: string): Promise<void> {
    return this.serial(async () => {
      const info = await FileSystem.getInfoAsync(this.directory());
      if (!info.exists) return;
      const prefix = `${encodeURIComponent(accountId)}.json`;
      for (const file of await FileSystem.readDirectoryAsync(this.directory())) {
        if (file === prefix || file.startsWith(`${prefix}.`)) await FileSystem.deleteAsync(`${this.directory()}${file}`, { idempotent: true });
      }
    });
  }
  async read(scope: AcademicScope): Promise<CachedSnapshot | null> {
    const cache = await this.readAccount(scope.accountId), data = cache?.data[scope.semesterId];
    const semester = cache?.semesters.find((s) => s.id === scope.semesterId);
    if (!cache?.lastSyncAt || !semester || !data?.timetable || !data.exams || !data.grades) return null;
    return { schemaVersion: 1, scope, lastSyncAt: cache.lastSyncAt, data: { semester, courses: data.timetable, exams: data.exams, grades: data.grades } };
  }
  async write(snapshot: CachedSnapshot): Promise<void> {
    const cache = await this.readAccount(snapshot.scope.accountId) ?? emptyAccountCache(snapshot.scope.accountId);
    cache.semesters = [...cache.semesters.filter((s) => s.id !== snapshot.scope.semesterId), snapshot.data.semester];
    cache.semesterId = snapshot.scope.semesterId;
    cache.data[snapshot.scope.semesterId] = { timetable: snapshot.data.courses, exams: snapshot.data.exams, grades: snapshot.data.grades };
    cache.lastSyncAt = snapshot.lastSyncAt;
    await this.writeAccount(cache);
  }
}
