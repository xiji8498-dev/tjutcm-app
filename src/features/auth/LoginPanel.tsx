import { useAppTheme, type AppTheme } from '@/theme/useAppTheme';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RealEduClient } from '@/clients/RealEduClient';
import { AuthError } from '@/clients/jiaowu/AuthError';
import type { Credentials, EduSession, LoginChallenge } from '@/types/edu';

type LoginClient = Pick<RealEduClient, 'prepareLogin' | 'login' | 'logout'>;
type Phase = 'idle' | 'preparing' | 'ready' | 'submitting' | 'signed-in' | 'error';

export function LoginPanel({ client: providedClient, onSignedIn, onCleared, signedInSession, footer }: {
  client?: LoginClient; onSignedIn?: (value: EduSession, credentials: Credentials) => void | Promise<void>; onCleared?: () => void | Promise<void>;
  signedInSession?: EduSession; footer?: ReactNode;
}) {
  const theme = useAppTheme(), styles = useMemo(() => makeStyles(theme), [theme]);
  const [client] = useState<LoginClient>(() => providedClient ?? new RealEduClient());
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [challenge, setChallenge] = useState<LoginChallenge>();
  const [localSession, setSession] = useState<EduSession>();
  const session = signedInSession ?? localSession;
  const [phase, setPhase] = useState<Phase>('idle');
  const [message, setMessage] = useState('');
  const generation = useRef(0);
  const busy = useRef(false);
  const pending = phase === 'preparing' || phase === 'submitting';
  const displayedGeneration = generation.current;

  useEffect(() => () => {
    generation.current++;
    if (!providedClient) void client.logout().catch(() => {});
  }, [client, providedClient]);

  function failure(error: unknown) {
    setChallenge(undefined);
    setPhase('error');
    setMessage(error instanceof AuthError ? error.code === 'network' ? '请连接校园网或学校 VPN 后登录' : error.message : '登录未完成，请重新获取验证码后重试。');
  }

  async function prepare() {
    if (busy.current) return;
    busy.current = true;
    const current = ++generation.current;
    setChallenge(undefined);
    setCaptcha('');
    setMessage('');
    setPhase('preparing');
    try {
      const value = await client.prepareLogin();
      if (current !== generation.current) return;
      setChallenge(value);
      setPhase('ready');
    } catch (error) {
      if (current === generation.current) failure(error);
    } finally {
      if (current === generation.current) busy.current = false;
    }
  }

  async function submit() {
    if (busy.current || !challenge || !account.trim() || !password || !captcha.trim()) return;
    busy.current = true;
    const current = ++generation.current;
    const credentials = { account: account.trim(), password };
    const answer = { challengeId: challenge.id, captcha: captcha.trim() };
    setPassword('');
    setCaptcha('');
    setChallenge(undefined);
    setMessage('');
    setPhase('submitting');
    try {
      const value = await client.login(credentials, answer);
      if (current !== generation.current) return;
      await onSignedIn?.(value, credentials);
      if (current !== generation.current) return;
      setSession(value);
      setPhase('signed-in');
    } catch (error) {
      if (current === generation.current) failure(error);
    } finally {
      if (current === generation.current) busy.current = false;
    }
  }

  async function clearLogin() {
    generation.current++;
    busy.current = false;
    await client.logout();
    setSession(undefined);
    setChallenge(undefined);
    setAccount('');
    setPassword('');
    setCaptcha('');
    setMessage('');
    setPhase('idle');
    await onCleared?.();
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text accessibilityRole="header" style={styles.title}>{session ? '已登录' : '教务登录'}</Text>
          {session ? (
            <View style={styles.group}>
              <Text style={styles.name}>{session.displayName}</Text>
              <Text style={styles.description}>账号：{session.accountId}</Text>
              <Text style={styles.description}>登录已验证。请到课表、考试或成绩页选择学期并读取数据。</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="清除本机登录" onPress={() => { void clearLogin(); }} style={styles.primary}>
                <Text style={styles.buttonText}>清除本机登录</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Text style={styles.description}>连接校园网或学校 VPN 后登录。</Text>
              <Text style={styles.note}>学校入口使用 HTTP，请在可信网络下操作。密码仅保存在系统钥匙串中。</Text>
              <View style={styles.group}>
                <Text style={styles.label}>学号</Text>
                <TextInput accessibilityLabel="学号" value={account} onChangeText={setAccount} editable={!pending}
                  placeholder="请输入学号" autoCapitalize="none" autoCorrect={false} autoComplete="off" style={styles.input} />
                <Text style={styles.label}>密码</Text>
                <TextInput accessibilityLabel="密码" value={password} onChangeText={setPassword} editable={!pending}
                  placeholder="请输入教务密码" secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete="off" textContentType="none" style={styles.input} />
              </View>
              <View style={styles.group}>
                <View style={styles.captchaRow}>
                  {challenge ? <Image accessibilityLabel="验证码图片" accessible source={{ uri: challenge.imageDataUri }} style={styles.captchaImage}
                    onError={() => {
                      if (displayedGeneration !== generation.current) return;
                      setChallenge(undefined);
                      setPhase('error');
                      setMessage('验证码图片无法显示，请重新获取。');
                      void client.logout().catch(() => {});
                    }} /> : <Text style={styles.description}>{phase === 'preparing' ? '正在获取验证码…' : '先获取验证码'}</Text>}
                  <Pressable accessibilityRole="button" accessibilityLabel={challenge ? '换一张验证码' : '获取验证码'} accessibilityState={{ disabled: pending }}
                    disabled={pending} onPress={() => { void prepare(); }} style={[styles.secondary, pending && styles.disabled]}>
                    <Text style={styles.link}>{challenge ? '换一张' : '获取验证码'}</Text>
                  </Pressable>
                </View>
                <Text style={styles.label}>验证码</Text>
                <TextInput accessibilityLabel="验证码" value={captcha} onChangeText={setCaptcha} editable={!pending && !!challenge}
                  placeholder="请输入图片中的字符" maxLength={6} autoCapitalize="none" autoCorrect={false} autoComplete="off" style={styles.input} />
              </View>
              {message ? <Text accessibilityRole="alert" style={styles.error}>{message}</Text> : null}
              <Pressable accessibilityRole="button" accessibilityLabel={phase === 'submitting' ? '正在登录' : '登录'}
                accessibilityState={{ disabled: pending || !challenge || !account.trim() || !password || !captcha.trim(), busy: pending }}
                disabled={pending || !challenge || !account.trim() || !password || !captcha.trim()} onPress={() => { void submit(); }}
                style={[styles.primary, (pending || !challenge || !account.trim() || !password || !captcha.trim()) && styles.disabled]}>
                {phase === 'submitting' ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>登录</Text>}
              </Pressable>
              <Text style={styles.note}>登录失败后请重新获取验证码，不会自动重试密码。</Text>
              {pending ? <Pressable accessibilityRole="button" accessibilityLabel="取消本次登录" onPress={() => { void clearLogin(); }} style={styles.secondary}>
                <Text style={styles.link}>取消本次登录</Text>
              </Pressable> : null}
            </>
          )}
          {footer}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const makeStyles = (theme: AppTheme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background },
  content: { padding: 24, gap: 16, paddingBottom: 40 },
  title: { color: theme.text, fontSize: 28, fontWeight: '700' },
  description: { color: theme.secondary, fontSize: 16, lineHeight: 24 },
  note: { color: theme.muted, fontSize: 14, lineHeight: 22 },
  name: { color: theme.text, fontSize: 22, fontWeight: '600' },
  group: { gap: 12 },
  label: { color: theme.text, fontSize: 16, fontWeight: '600' },
  input: { minHeight: 48, borderWidth: 1, borderColor: theme.inputBorder, borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10, fontSize: 17, color: theme.text, backgroundColor: theme.surface },
  captchaRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  captchaImage: { width: 140, height: 64, resizeMode: 'contain', backgroundColor: theme.surface },
  secondary: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 },
  link: { color: theme.accent, fontSize: 16, fontWeight: '600' },
  primary: { minHeight: 50, borderRadius: 8, backgroundColor: theme.button, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: theme.buttonText, fontSize: 17, fontWeight: '600' },
  disabled: { opacity: 0.45 },
  error: { color: theme.danger, fontSize: 15, lineHeight: 23 },
});
