import { useAppTheme, type AppTheme } from '@/theme/useAppTheme';
import { useMemo, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import Constants from 'expo-constants';
import { maskChaoxingPhone } from '@/clients/chaoxing/crypto';
import { showDeveloperSwitch } from '@/config';
import { useEdu } from '@/features/edu/EduProvider';
import { type TimetableSettings } from '@/storage/accountCache';
import { validStartDate } from '@/features/edu/settings';

export default function ProfileScreen() {
  const theme = useAppTheme(), styles = useMemo(() => makeStyles(theme), [theme]);
  const state = useEdu();
  const [confirmation, setConfirmation] = useState<'logout' | 'clear' | 'unbind' | null>(null);
  const [phone, setPhone] = useState(''), [password, setPassword] = useState('');
  const dateKey = `${state.semesterId}:${state.settings.startDate ?? ''}`;
  const [dateDraft, setDateDraft] = useState<{ key: string; value: string }>();
  const date = dateDraft?.key === dateKey ? dateDraft.value : state.settings.startDate ?? '';
  const [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  const maskedPhone = state.chaoxingPhone ? maskChaoxingPhone(state.chaoxingPhone) : '未绑定';
  const chaoxingLastSync = state.chaoxingData?.lastSyncAt
    ? new Date(state.chaoxingData.lastSyncAt).toLocaleString()
    : '尚未同步';

  async function updateSettings(value: TimetableSettings) {
    setMessage('');
    try { await state.saveSettings(value); setMessage('课表设置已保存。'); }
    catch { setMessage('课表设置未能保存，请重试。'); }
  }
  async function bind() {
    if (busy || !/^1\d{10}$/.test(phone) || !password) return;
    const credentials = { account: phone, password };
    setPassword(''); setBusy(true); setMessage('');
    try {
      await state.bindChaoxing(credentials);
      setPhone('');
      setMessage('学习通账号验证通过，已安全保存到系统钥匙串。');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : '学习通账号验证失败，请核对手机号和密码后重试。');
    } finally {
      setBusy(false);
    }
  }
  async function confirm() {
    const action = confirmation;
    setConfirmation(null); setMessage(''); setBusy(true);
    try {
      if (action === 'logout') await state.signOut();
      if (action === 'clear') await state.clearCache();
      if (action === 'unbind') { await state.unbindChaoxing(); setMessage('学习通账号已解绑。'); }
    } catch { setMessage('操作未完成，请重试。'); }
    finally { setBusy(false); }
  }
  const title = confirmation === 'logout' ? '确认退出登录？' : confirmation === 'clear' ? '确认清除缓存？' : '确认解绑学习通？';
  return <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>教务账号</Text>
        {state.isMock ? <Text style={styles.note}>演示模式 · 以下为虚构数据</Text> : null}
        <Text style={styles.name}>{state.session?.displayName || '姓名未提供'}</Text>
        <Text style={styles.text}>学号：{state.session?.accountId}</Text>
        <Text style={styles.note}>上次同步：{state.cache?.lastSyncAt ? new Date(state.cache.lastSyncAt).toLocaleString() : '尚未同步'}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="立即同步" disabled={state.syncing || busy}
          accessibilityState={{ busy: state.syncing, disabled: state.syncing || busy }} onPress={() => { void state.sync(); }} style={[styles.primary, state.syncing && styles.disabled]}>
          {state.syncing ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>立即同步</Text>}
        </Pressable>
        {state.message ? <Text accessibilityRole="status" style={styles.note}>{state.message}</Text> : null}
        <Pressable accessibilityRole="button" disabled={busy} onPress={() => setConfirmation('logout')} style={styles.action}><Text style={styles.danger}>退出登录</Text></Pressable>
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>学习通账号</Text>
        <Text style={styles.text}>{state.chaoxingPhone ? `已绑定：${maskedPhone}` : '未绑定'}</Text>
        <Text style={styles.note}>上次同步：{chaoxingLastSync}</Text>
        {state.chaoxingPhone ? <>
          <Text style={styles.note}>已在公网只读连接学习通；会话过期时将自动用钥匙串凭据重登一次。</Text>
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => setConfirmation('unbind')} style={styles.action}><Text style={styles.link}>解绑学习通</Text></Pressable>
        </> : <>
          <Text style={styles.label}>手机号</Text>
          <TextInput accessibilityLabel="学习通手机号" value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={11}
            autoComplete="off" autoCorrect={false} placeholder="请输入 11 位手机号" editable={!busy} style={styles.input} />
          <Text style={styles.label}>密码</Text>
          <TextInput accessibilityLabel="学习通密码" value={password} onChangeText={setPassword} secureTextEntry autoComplete="off"
            autoCorrect={false} autoCapitalize="none" placeholder="请输入学习通密码" editable={!busy} style={styles.input} />
          <Pressable accessibilityRole="button" accessibilityLabel="绑定学习通" disabled={busy || !/^1\d{10}$/.test(phone) || !password}
            accessibilityState={{ busy, disabled: busy || !/^1\d{10}$/.test(phone) || !password }}
            onPress={() => { void bind(); }} style={[styles.primary, (busy || !/^1\d{10}$/.test(phone) || !password) && styles.disabled]}>
            {busy ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>绑定学习通</Text>}
          </Pressable>
          <Text style={styles.note}>点击绑定时先验证学习通登录，验证成功后才会把手机号和密码存入系统钥匙串。</Text>
        </>}
      </View>
      <View style={styles.section}>
        <Text accessibilityRole="header" style={styles.title}>课表设置</Text>
        <Text style={styles.note}>{state.semesters.find((s) => s.id === state.semesterId)?.name ?? '同步学期后可保存设置'}</Text>
        <View style={styles.row}><Text style={styles.rowLabel}>显示非本周课程</Text><Switch accessibilityLabel="显示非本周课程" hitSlop={14} value={state.settings.showOtherWeeks}
          disabled={!state.semesterId || busy} onValueChange={(value) => { void updateSettings({ ...state.settings, showOtherWeeks: value }); }} /></View>
        <View style={styles.row}><Text style={styles.rowLabel}>显示周末</Text><Switch accessibilityLabel="显示周末" hitSlop={14} value={state.settings.showWeekends}
          disabled={!state.semesterId || busy} onValueChange={(value) => { void updateSettings({ ...state.settings, showWeekends: value }); }} /></View>
        <Text style={styles.label}>学期开始日期</Text>
        <TextInput accessibilityLabel="学期开始日期" value={date} onChangeText={(value) => setDateDraft({ key: dateKey, value })} placeholder="YYYY-MM-DD" maxLength={10}
          autoCorrect={false} autoCapitalize="none" editable={!!state.semesterId && !busy} style={styles.input} />
        <Text style={styles.note}>默认采用教务日期；未提供时可手动填写。周数按该日期所在的周一开始计算。</Text>
        <Pressable accessibilityRole="button" disabled={!state.semesterId || busy} onPress={() => {
          if (date && !validStartDate(date)) { setMessage('请输入有效日期，格式为 YYYY-MM-DD。'); return; }
          void updateSettings({ ...state.settings, startDate: date || null });
        }} style={styles.action}><Text style={styles.link}>保存开学日期</Text></Pressable>
      </View>
      <View style={styles.section}>
        <Pressable accessibilityRole="button" disabled={busy} onPress={() => setConfirmation('clear')} style={styles.action}><Text style={styles.link}>清除缓存</Text></Pressable>
        <Text accessibilityRole="header" style={styles.title}>关于</Text>
        <Text style={styles.text}>教务助手 · 版本 {Constants.expoConfig?.version ?? '1.0.0'}</Text>
        <Text style={styles.note}>支持教务课表、成绩与等级考试、考试安排、校园网图书馆预约内嵌页及学习通作业考试只读查看。</Text>
      </View>
      {showDeveloperSwitch ? <View style={styles.section}>
        <Text style={styles.label}>开发者选项</Text><View style={styles.row}><Text style={styles.rowLabel}>演示数据（虚构）</Text>
          <Switch accessibilityLabel="使用演示数据" hitSlop={14} value={state.isMock} onValueChange={state.setMock} /></View>
        <Text style={styles.note}>切换模式会清除当前显示的数据。真实账号和演示数据独立保存。</Text>
      </View> : null}
      {message ? <Text accessibilityRole="alert" style={styles.feedback}>{message}</Text> : null}
    </ScrollView>
    <Modal visible={confirmation !== null} transparent animationType="fade" onRequestClose={() => setConfirmation(null)}>
      <View style={styles.backdrop}><View accessibilityViewIsModal style={styles.dialog}>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        <Text style={styles.text}>{confirmation === 'logout' ? '退出后将清除教务密码、Cookie、学习通绑定和本地缓存，下次需要联网登录。'
          : confirmation === 'clear' ? '将清除本机课表、成绩、考试、学习通缓存和课表设置。账号仍保留，可以重新同步。' : '将从钥匙串删除学习通手机号、密码和本地学习通缓存。'}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="确认操作" onPress={() => { void confirm(); }} style={styles.primary}><Text style={styles.buttonText}>确认</Text></Pressable>
        <Pressable accessibilityRole="button" onPress={() => setConfirmation(null)} style={styles.action}><Text style={styles.link}>取消</Text></Pressable>
      </View></View>
    </Modal>
  </KeyboardAvoidingView>;
}
const makeStyles = (theme: AppTheme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background }, content: { padding: 24, paddingBottom: 48, gap: 32 },
  section: { gap: 12 }, title: { color: theme.text, fontSize: 21, fontWeight: '700' }, name: { color: theme.text, fontSize: 26, fontWeight: '600' },
  text: { color: theme.secondary, fontSize: 16, lineHeight: 24 }, note: { color: theme.muted, fontSize: 14, lineHeight: 22 },
  label: { color: theme.text, fontSize: 16, fontWeight: '600' }, row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48, gap: 12 },
  rowLabel: { flex: 1, color: theme.secondary, fontSize: 16, lineHeight: 24 }, input: { minHeight: 48, borderWidth: 1, borderColor: theme.inputBorder, borderRadius: 8, padding: 12, fontSize: 17, color: theme.text, backgroundColor: theme.surface },
  primary: { minHeight: 50, borderRadius: 8, backgroundColor: theme.button, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: theme.buttonText, fontSize: 17, fontWeight: '600' }, disabled: { opacity: 0.45 }, action: { minHeight: 48, justifyContent: 'center' },
  link: { color: theme.accent, fontSize: 16, fontWeight: '600' }, danger: { color: theme.danger, fontSize: 16, fontWeight: '600' }, feedback: { color: theme.secondary, fontSize: 15, lineHeight: 23 },
  backdrop: { flex: 1, backgroundColor: '#00000066', padding: 24, justifyContent: 'center' }, dialog: { backgroundColor: theme.surface, borderRadius: 12, padding: 24, gap: 16, maxWidth: 480, width: '100%', alignSelf: 'center' },
});
