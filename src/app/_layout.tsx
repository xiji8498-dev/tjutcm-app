import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { EduProvider } from '@/features/edu/EduProvider';
import { AuthNavigator } from '@/features/auth/AuthNavigator';

export { ErrorBoundary } from 'expo-router';

void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  return (
    <EduProvider>
      <StatusBar style="auto" />
      <AuthNavigator />
    </EduProvider>
  );
}
