import { AuthError } from '@/clients/jiaowu/AuthError';
import { bytesToBase64, encodeSchoolValue, extractEncodingAlphabet } from '@/clients/jiaowu/encoding';
import { TEST_ALPHABET, packedEncoder } from './jiaowu.fixtures';

describe('录制证据中的编码流程', () => {
  it('解包词典数据，不运行 eval 或网站函数体', () => {
    expect(extractEncodingAlphabet(packedEncoder())).toBe(TEST_ALPHABET);
  });

  it('从服务器数据读取可变编码表，不能硬编码被脱敏的字母顺序', () => {
    const rotated = `${TEST_ALPHABET.slice(1, 62)}A+/=`;
    expect(extractEncodingAlphabet(packedEncoder(rotated))).toBe(rotated);
    expect(encodeSchoolValue('test', rotated)).not.toBe(encodeSchoolValue('test', TEST_ALPHABET));
  });

  it.each([['f', 'Zg=='], ['fo', 'Zm8='], ['foo', 'Zm9v'], ['test', 'dGVzdA=='], ['é', '6Q==']])('遵循 charCodeAt 与原始 padding：%s', (input, encoded) => {
    expect(encodeSchoolValue(input, TEST_ALPHABET)).toBe(encoded);
  });

  it.each([
    packedEncoder().replace(TEST_ALPHABET.slice(0, 62), '<已隐藏>'),
    'eval("do something")',
    packedEncoder().replace('enc1', 'unknownStep'),
    packedEncoder('A'.repeat(62) + '+/='),
  ])('缺失、未知或损坏脚本会停止，不能猜测编码表', (source) => {
    expect(() => extractEncodingAlphabet(source)).toThrow(AuthError);
  });

  it('图片使用独立的标准字节 Base64，不将图片编码当作学校密码规则', () => {
    expect(bytesToBase64(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]))).toBe('/9j/2Q==');
    expect(bytesToBase64(new Uint8Array())).toBe('');
  });
});
