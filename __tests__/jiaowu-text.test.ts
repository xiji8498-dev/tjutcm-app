import { replyText, type HttpReply } from '@/clients/jiaowu/http';
import { AuthError } from '@/clients/jiaowu/AuthError';

const gbkChinese = [0xd6, 0xd0, 0xce, 0xc4]; // 固定合成文本“中文”，不使用录制数据。
const ascii = (value: string) => [...value].map((char) => char.charCodeAt(0));
const reply = (bytes: number[], contentType = 'text/html'): HttpReply => ({
  url: 'http://jiaowu.tjutcm.edu.cn/jsxsd/', status: 200, contentType,
  setCookies: [], bytes: new Uint8Array(bytes),
});

afterEach(() => jest.restoreAllMocks());

describe('教务响应文字编码', () => {
  it.each(['GBK', 'gb2312', 'x-gbk', 'gb18030'])('按响应头 %s 读取中文，兼容仅支持 UTF-8 的 Hermes', (charset) => {
    jest.spyOn(globalThis, 'TextDecoder').mockImplementation(() => { throw new RangeError('native decoder unavailable'); });
    expect(replyText(reply(gbkChinese, `text/html; charset="${charset}"`))).toBe('中文');
  });

  it.each(['<meta charset="GBK">', '<meta http-equiv="Content-Type" content="text/html; charset=gb2312">'])('响应头缺少编码时读取 HTML 声明：%s', (meta) => {
    expect(replyText(reply([...ascii(meta), ...gbkChinese]))).toBe(`${meta}中文`);
  });

  it('响应头优先于 meta；脚本也使用其响应头编码', () => {
    const prefix = '<meta charset="utf-8">';
    expect(replyText(reply([...ascii(prefix), ...gbkChinese], 'text/html; charset=GBK'))).toBe(`${prefix}中文`);
    expect(replyText(reply([...ascii('//'), ...gbkChinese], 'application/javascript; charset=GBK'))).toBe('//中文');
  });

  it('保留 UTF-8 默认行为与 GB18030 四字节字符', () => {
    const value = '中文🙂';
    expect(replyText(reply([...new TextEncoder().encode(value)]))).toBe(value);
    expect(replyText(reply([0x90, 0x30, 0x81, 0x30], 'text/html; charset=gb18030'))).toBe('\u{10000}');
  });

  it.each([
    { bytes: [0xd6], type: 'text/html;charset=GBK' },
    { bytes: [0x90, 0x30], type: 'text/html;charset=GB18030' },
    { bytes: gbkChinese, type: 'text/html;charset=UTF-8' },
    { bytes: [65], type: 'text/html;charset=unknown' },
  ])('损坏或不支持的编码停止解析，只返回固定错误：$type', ({ bytes, type }) => {
    try {
      replyText(reply(bytes, type));
      throw new Error('expected rejection');
    } catch (error) {
      expect(error).toBeInstanceOf(AuthError);
      expect(error).toMatchObject({ code: 'protocol', step: 'text' });
      expect(String(error)).toContain('L05');
      expect((error as Error).cause).toBeUndefined();
    }
  });
});
