import test from 'node:test';
import assert from 'node:assert/strict';
import { load } from 'cheerio';
import { parse } from 'acorn';
import { Redactor, HIDDEN, STUDENT, NAME, isSchoolUrl } from '../src/redact.mjs';

const identity = { studentId: '202699990001', name: '测试同学' };
const create = () => new Redactor(identity);

test('域名按主机边界匹配，不接受伪装后缀、userinfo 或非 HTTP 协议', () => {
  for (const url of ['http://tjutcm.edu.cn/', 'https://jiaowu.tjutcm.edu.cn/', 'https://AUTH.TJUTCM.EDU.CN/a']) assert.equal(isSchoolUrl(url), true);
  for (const url of ['https://evil-tjutcm.edu.cn/', 'https://tjutcm.edu.cn.evil.test/', 'https://tjutcm.edu.cn@evil.test/', 'file:///tjutcm.edu.cn', 'invalid']) assert.equal(isSchoolUrl(url), false);
});

test('学号姓名在原文、URL、JSON Unicode、HTML 实体和 Base64 表示中均替换', () => {
  const redactor = create();
  for (const value of [identity.studentId, identity.name]) {
    const samples = [value, encodeURIComponent(value), encodeURIComponent(encodeURIComponent(value)), Buffer.from(value).toString('base64'),
      value.split('').map((char) => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`).join(''),
      value.split('').map((char) => `&#${char.charCodeAt(0)};`).join('')];
    for (const source of samples) assert.equal(redactor.text(source), value === identity.studentId ? STUDENT : NAME);
  }
});

test('字面密码中的正则特殊字符不影响脱敏', () => {
  const redactor = create();
  const secret = 'P@ss.+[x](a)$!';
  redactor.remember(secret);
  assert.equal(redactor.text(`before ${secret} after`), `before ${HIDDEN} after`);
  assert.equal(redactor.text(encodeURIComponent(secret)), HIDDEN);
});

test('URL 保留路径、参数名与重复参数，隐藏 userinfo、查询值、fragment 和路径会话', () => {
  const redactor = create();
  const source = `https://demo:ClearPassword@jiaowu.tjutcm.edu.cn/user/${identity.studentId};jsessionid=CookieSecret?xh=${identity.studentId}&name=${encodeURIComponent(identity.name)}&ticket=TicketSecret&x=a&x=b#TokenSecret`;
  const output = redactor.url(source);
  for (const secret of ['demo:', 'ClearPassword', identity.studentId, identity.name, 'CookieSecret', 'TicketSecret', 'TokenSecret', 'x=a', 'x=b']) assert.equal(output.includes(secret), false);
  assert.ok(output.includes(`xh=${STUDENT}`));
  assert.ok(output.includes(`name=${NAME}`));
  assert.ok(output.includes(`x=${HIDDEN}&x=${HIDDEN}`));
});

test('表单和 Cookie 只返回名字，已学到的值在其他正文中也被隐藏', () => {
  const redactor = create();
  assert.deepEqual(redactor.learnRequestBody('username=202699990001&password=ClearPass123&opaque=EncryptedValue123&yzm=2468', 'application/x-www-form-urlencoded'), ['username', 'password', 'opaque', 'yzm']);
  assert.deepEqual(redactor.cookieHeader('JSESSIONID=CookieSecret123; route=RouteCookie123'), ['JSESSIONID', 'route']);
  assert.deepEqual(redactor.cookieHeader('AuthCookie=ResponseCookie123; Path=/; HttpOnly', true), ['AuthCookie']);
  for (const secret of ['ClearPass123', 'EncryptedValue123', '2468', 'CookieSecret123', 'RouteCookie123', 'ResponseCookie123']) assert.equal(redactor.text(secret), HIDDEN);
});

test('JSON 与 multipart 请求保留嵌套字段名，不保留任何值', () => {
  const redactor = create();
  assert.deepEqual(redactor.learnRequestBody('{"login":{"password":"NestedSecret123"},"items":[{"opaque":"CipherSecret123"}]}', 'application/json'), ['login.password', 'items.0.opaque']);
  const multipart = '--xyz\r\nContent-Disposition: form-data; name="password"\r\n\r\nMultipartSecret123\r\n--xyz--\r\n';
  assert.deepEqual(redactor.learnRequestBody(multipart, 'multipart/form-data; boundary=xyz'), ['password']);
  for (const secret of ['NestedSecret123', 'CipherSecret123', 'MultipartSecret123']) assert.equal(redactor.text(secret), HIDDEN);
});

test('JSON 隐藏各类认证值、数字验证码、嵌套 JSON 和身份，保留课程/分数结构', () => {
  const redactor = create();
  redactor.remember('7788');
  const output = JSON.parse(redactor.json(JSON.stringify({
    xh: Number(identity.studentId), studentName: identity.name,
    password: 'clear', encrypted_password: 'cipher', access_token: 'token-value',
    csrf: 'csrf-value', captcha: 1234, cookie: { arbitrary: 'cookie-value' },
    arbitraryNumber: 7788, extra: '{"token":"NestedToken123"}',
    courses: [{ courseName: '中药学', score: 88 }],
  })));
  assert.equal(output.xh, STUDENT);
  assert.equal(output.studentName, NAME);
  for (const key of ['password', 'encrypted_password', 'access_token', 'csrf', 'captcha', 'cookie', 'arbitraryNumber']) assert.equal(output[key], HIDDEN);
  assert.equal(JSON.parse(output.extra).token, HIDDEN);
  assert.deepEqual(output.courses, [{ courseName: '中药学', score: 88 }]);
});

test('HTML 保留表单字段与脚本引用，隐藏输入、textarea、属性、注释和内嵌脚本里的秘密', () => {
  const redactor = create();
  const source = `<html><title>登录</title><body><p>${identity.name} ${identity.studentId}</p>
    <input name="username" value="${identity.studentId}"><input type="password" name="password" value="HtmlPassword123">
    <input name="opaque" value="EncryptedPass123"><textarea>TextareaSecret123</textarea>
    <div data-config='{"token":"AttrToken123"}' data-url="/next?ticket=ShortTicket"></div>
    <img src="data:image/png;base64,xyz"><!-- password: CommentSecret123 -->
    <script src="/js/login.js?token=ScriptToken123"></script>
    <script>const captcha='CaptchaSecret123'; function encryptPassword(value) { return value.split('').reverse().join(''); }</script>
    </body></html>`;
  const output = redactor.html(source);
  for (const secret of [identity.name, identity.studentId, 'HtmlPassword123', 'EncryptedPass123', 'TextareaSecret123', 'AttrToken123', 'ShortTicket', 'CommentSecret123', 'ScriptToken123', 'CaptchaSecret123']) assert.equal(output.includes(secret), false, secret);
  const $ = load(output);
  assert.equal($('input[name=password]').attr('value'), HIDDEN);
  assert.equal($('input[name=username]').attr('value'), HIDDEN);
  assert.ok($('script[src]').attr('src').includes('/js/login.js'));
  assert.ok(output.includes('function encryptPassword'));
});

test('JavaScript 保留加密函数结构，隐藏变量、对象、类属性、默认参数及 Unicode 身份', () => {
  const redactor = create();
  const source = `const password='PlainSecret123'; const config={encryptedPwd:'CipherSecret123', token:'StaticToken123'};
    class Config { captcha='CaptchaValue123'; }
    const {ticket='TicketValue123'} = config;
    window['to'+'ken']='ComputedToken123';
    const person='\\u6d4b\\u8bd5\\u540c\\u5b66';
    function encryptPassword(value) { return value.split('').reverse().join(''); }`;
  const output = redactor.javascript(source);
  for (const secret of ['PlainSecret123', 'CipherSecret123', 'StaticToken123', 'CaptchaValue123', 'TicketValue123', 'ComputedToken123', '\\u6d4b', identity.name]) assert.equal(output.includes(secret), false, secret);
  assert.ok(output.includes('function encryptPassword(value)'));
  assert.doesNotThrow(() => parse(output, { ecmaVersion: 'latest' }));
});

test('JWT、长加密值、Bearer 和 data URI 在普通文本中隐藏', () => {
  const redactor = create();
  for (const source of ['eyJhbGciOiJIUzI1NiJ9.eyJ1aWQiOiIxIn0.signature123', 'Bearer ActualBearer123', '0123456789abcdef0123456789abcdef', 'data:image/png;base64,abc123']) {
    assert.ok(redactor.text(source).includes(HIDDEN));
  }
});

test('不合法 JSON/JavaScript 不会原样输出', () => {
  const redactor = create();
  for (const output of [redactor.json('{ broken: SecretInvalid123'), redactor.javascript('const @ SecretInvalid123')]) {
    assert.equal(output.includes('SecretInvalid123'), false);
    assert.ok(output.includes(HIDDEN));
  }
});

test('较晚才发现的认证值仍能清理早期正文，不破坏占位符', () => {
  const redactor = create();
  const earlier = `const initial='LateSecret123'; const student='${identity.studentId}';`;
  redactor.learnRequestBody('password=LateSecret123', 'application/x-www-form-urlencoded');
  const output = redactor.javascript(earlier);
  assert.equal(output.includes('LateSecret123'), false);
  assert.ok(output.includes(STUDENT));
});

test('meta CSRF、Set-Cookie 和 CSS 中的验证码查询值不泄漏', () => {
  const redactor = create();
  const output = redactor.html('<meta name="csrf-token" content="MetaSecret123"><meta http-equiv="set-cookie" content="SID=CookieInMeta123; Path=/"><style></style><div style="background-image:url(/captcha?randomCode=StyleCode123)">MetaSecret123 CookieInMeta123</div>');
  for (const secret of ['MetaSecret123', 'CookieInMeta123', 'StyleCode123']) assert.equal(output.includes(secret), false, secret);
  assert.equal(load(output)('meta[name=csrf-token]').attr('content'), HIDDEN);
});

test('URL 编码 Cookie 的已解码值也会被隐藏', () => {
  const redactor = create();
  redactor.cookieHeader('SID=Cookie%2BEncoded%2FSecret123');
  assert.equal(redactor.text('Cookie+Encoded/Secret123'), HIDDEN);
});

test('JavaScript 存储 Token、设置 Cookie 和认证头的字面值被隐藏，键名仍可分析', () => {
  const redactor = create();
  const output = redactor.javascript("localStorage.setItem('token', 'StorageSecret123'); setCookie('SID', 'CookieJsSecret123'); headers.set('Authorization', 'Bearer HeaderSecret123');");
  for (const secret of ['StorageSecret123', 'CookieJsSecret123', 'HeaderSecret123']) assert.equal(output.includes(secret), false);
  assert.ok(output.includes("'token'"));
  assert.ok(output.includes("'SID'"));
});
