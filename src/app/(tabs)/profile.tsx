import { LoginPanel } from '@/features/auth/LoginPanel';
import { Pressable, SafeAreaView, Switch, Text, View } from 'react-native';
import { RealEduClient } from '@/clients/RealEduClient';
import { showDeveloperSwitch } from '@/config';
import { useEdu } from '@/features/edu/EduProvider';

export default function ProfileScreen() {
  const state = useEdu();
  const toggle = showDeveloperSwitch ? <View style={{ gap: 12, marginTop: 24 }}>
    <Text>开发者选项</Text><Text>演示数据（虚构）</Text>
    <Switch accessibilityLabel="使用演示数据" value={state.isMock} onValueChange={state.setMock} />
    <Text>切换模式会清除当前登录及已显示的数据。</Text>
  </View> : null;
  if (state.isMock) return <SafeAreaView style={{ flex: 1, backgroundColor: '#F7F8FA', padding: 24 }}><View style={{ padding: 24, gap: 16 }}>
    <Text accessibilityRole="header" style={{ fontSize: 28, fontWeight: '700' }}>演示模式</Text>
    <Text>以下数据为本地虚构示例，无需输入真实账号密码。</Text>
    <Pressable accessibilityRole="button" onPress={() => state.setMock(false)}><Text style={{ color: '#2459A6', fontSize: 17 }}>返回真实教务</Text></Pressable>
    {toggle}
  </View></SafeAreaView>;
  if (!(state.client instanceof RealEduClient)) throw new Error('RealEduClient is required');
  return <LoginPanel key={String(state.isMock)} client={state.client} onSignedIn={state.signedIn} onCleared={state.clear}
    signedInSession={state.session} footer={toggle} />;
}
