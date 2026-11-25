import { TextDecoder } from '@kayahr/text-encoding/no-encodings';
import '@kayahr/text-encoding/encodings/gbk';
import '@kayahr/text-encoding/encodings/gb18030';

/** 仅按需加载；不替换全局解码器。 */
export function decodeLegacyText(bytes: Uint8Array, charset: string): string {
  return new TextDecoder(charset, { fatal: true }).decode(bytes);
}
