/** 全部虚构，只模仿录制中的协议形状，不包含录制的个人数据或会话值。 */
export const TEST_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
export const TEST_ACCOUNT = 'demo-student-001';
export const TEST_PASSWORD = 'synthetic-password!';
export const TEST_CAPTCHA = 'A9b2';

export const loginHtml = `<html><script src="/jsxsd/js/conwork.js"></script>
<form id="Form1" action="/jsxsd/xk/LoginToXk" method="post">
<input id="userAccount"><input id="userPassword" type="password">
<input id="encoded" name="encoded"><input name="RANDOMCODE">
<img id="SafeCodeImg" src="/jsxsd/verifycode.servlet"></form></html>`;

// 词典和位运算形状来自录制的 conwork.js；编码表是测试自己选定的公共合成值。
const payload = 'b 9="o+/=";p q(a){b e="";b 8,5,7="";b f,g,c,1="";b i=0;m{8=a.h(i++);5=a.h(i++);7=a.h(i++);f=8>>2;g=((8&3)<<4)|(5>>4);c=((5&s)<<2)|(7>>6);1=7&t;k(j(5)){c=1=l}v k(j(7)){1=l}e=e+9.d(f)+9.d(g)+9.d(c)+9.d(1);8=5=7="";f=g=c=1=""}u(i<a.n);r e}';

export function packedEncoder(alphabet = TEST_ALPHABET): string {
  const words = `|enc4||||chr2||chr3|chr1|keyStr|input|var|enc3|charAt|output|enc1|enc2|charCodeAt||isNaN|if|64|do|length|${alphabet.slice(0, 62)}|function|encodeInp|return|15|63|while|else`;
  return `eval(function(p,a,c,k,e,d){throw new Error('THIS MUST NEVER EXECUTE')}(${JSON.stringify(payload)},32,32,${JSON.stringify(words)}.split('|'),0,{}))`;
}

export const homeHtml = (account = TEST_ACCOUNT) => `<html><div id="Top1_divLoginName">演示同学(${account})</div></html>`;
