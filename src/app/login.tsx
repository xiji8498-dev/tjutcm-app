import { Pressable, Text } from 'react-native';
import { RealEduClient } from '@/clients/RealEduClient';
import { showDeveloperSwitch } from '@/config';
import { LoginPanel } from '@/features/auth/LoginPanel';
import { useEdu } from '@/features/edu/EduProvider';
import { useAppTheme } from '@/theme/useAppTheme';

export default function LoginScreen() {
  const state = useEdu();
  const theme = useAppTheme();
  if (!(state.client instanceof RealEduClient)) return null;
  return <LoginPanel client={state.client} onSignedIn={state.completeSignIn} onCleared={state.signOut} footer={<>
    {state.message ? <Text accessibilityRole="alert" style={{ color: theme.danger, fontSize: 15, lineHeight: 23 }}>{state.message}</Text> : null}
    {showDeveloperSwitch ? <Pressable accessibilityRole="button" accessibilityLabel="查看虚构演示" onPress={() => state.setMock(true)}
      style={{ minHeight: 48, justifyContent: 'center' }}><Text style={{ color: theme.accent, fontSize: 16 }}>开发预览 · 查看虚构演示</Text></Pressable> : null}
  </>} />;
}
