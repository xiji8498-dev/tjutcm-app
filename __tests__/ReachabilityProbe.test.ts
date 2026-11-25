import { HttpReachabilityProbe } from '@/network/ReachabilityProbe';
const response = (status = 200, url = 'http://jiaowu.tjutcm.edu.cn/') => ({ status, url });
it('HEAD 成功不 GET；HEAD 失败可 GET，但校园认证页不算可达', async () => {
  const fetcher = jest.fn().mockResolvedValueOnce(response(405)).mockResolvedValueOnce(response());
  expect(await new HttpReachabilityProbe(fetcher).isReachable()).toBe(true);
  expect(fetcher.mock.calls.map((call) => call[1].method)).toEqual(['HEAD', 'GET']);
  fetcher.mockReset().mockResolvedValue(response(200, 'http://portal.example.test/'));
  expect(await new HttpReachabilityProbe(fetcher).isReachable()).toBe(false);
  fetcher.mockReset().mockResolvedValue(response());
  expect(await new HttpReachabilityProbe(fetcher).isReachable()).toBe(true); expect(fetcher).toHaveBeenCalledTimes(1);
});
it('底层 fetch 不响应 abort 也在 3 秒截止', async () => {
  jest.useFakeTimers();
  try {
    const fetcher = jest.fn((_url: string, _options: { signal: AbortSignal }) => new Promise<{ status: number; url: string }>(() => {}));
    const result = new HttpReachabilityProbe(fetcher).isReachable();
    await jest.advanceTimersByTimeAsync(3000); expect(await result).toBe(false);
    expect(fetcher.mock.calls[0]?.[1]?.signal.aborted).toBe(true);
  } finally { jest.useRealTimers(); }
});
