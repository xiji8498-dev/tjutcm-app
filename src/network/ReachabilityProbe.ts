export interface ReachabilityProbe { isReachable(): Promise<boolean> }
type Fetcher = (url: string, options: { method: string; signal: AbortSignal; credentials: 'omit'; headers: Record<string, string> }) => Promise<{ status: number; url: string }>;

/** R2：HEAD 失败后 GET；硬截止 3 秒，只接受教务主机的最终响应。 */
export class HttpReachabilityProbe implements ReachabilityProbe {
  constructor(private readonly fetcher?: Fetcher) {}
  async isReachable(): Promise<boolean> {
    const controller = new AbortController();
    let expire!: (value: boolean) => void;
    const deadline = new Promise<boolean>((resolve) => { expire = resolve; });
    const timer = setTimeout(() => { controller.abort(); expire(false); }, 3000);
    const check = async () => {
      const fetch = this.fetcher ?? (await import('expo/fetch')).fetch;
      for (const method of ['HEAD', 'GET']) {
        if (controller.signal.aborted) return false;
        try {
          const response = await fetch('http://jiaowu.tjutcm.edu.cn/', { method, signal: controller.signal, credentials: 'omit', headers: { 'Cache-Control': 'no-store' } });
          if (new URL(response.url).hostname === 'jiaowu.tjutcm.edu.cn' && response.status >= 200 && response.status < 400) return true;
        } catch { /* 不输出底层异常。 */ }
      }
      return false;
    };
    try { return await Promise.race([check().catch(() => false), deadline]); }
    finally { clearTimeout(timer); controller.abort(); }
  }
}
