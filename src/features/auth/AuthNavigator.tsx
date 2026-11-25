import { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEdu } from '@/features/edu/EduProvider';

export function AuthNavigator() {
  const { restoring, session } = useEdu();
  useEffect(() => { if (!restoring) void SplashScreen.hideAsync().catch(() => {}); }, [restoring]);
  if (restoring) return <View style={styles.loading} accessibilityLabel="正在恢复本机账号">
    <ActivityIndicator color="#2459A6" /><Text style={styles.text}>正在读取本机账号…</Text>
  </View>;
  return <Stack screenOptions={{ headerShown: false }}>
    <Stack.Protected guard={!!session}><Stack.Screen name="(tabs)" /></Stack.Protected>
    <Stack.Protected guard={!session}><Stack.Screen name="login" /></Stack.Protected>
  </Stack>;
}
const styles = StyleSheet.create({
  loading: { flex: 1, backgroundColor: '#F7F8FA', justifyContent: 'center', alignItems: 'center', gap: 16 },
  text: { color: '#39465A', fontSize: 16 },
});
