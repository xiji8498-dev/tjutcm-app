import { useAppTheme } from '@/theme/useAppTheme';
import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';

export default function TabLayout() {
  const theme = useAppTheme();
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: theme.accent, tabBarInactiveTintColor: theme.muted, tabBarStyle: { backgroundColor: theme.surface, borderTopColor: theme.line }, headerStyle: { backgroundColor: theme.surface }, headerTintColor: theme.text }}>
      <Tabs.Screen name="index" options={{
        title: '课表',
        headerShown: false,
        tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} tintColor={color} size={24} />,
      }} />
      <Tabs.Screen name="study" options={{
        title: '学习',
        tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'pencil.and.list.clipboard', android: 'assignment', web: 'assignment' }} tintColor={color} size={24} />,
      }} />
      <Tabs.Screen name="chaoxing" options={{
        title: '学习通',
        tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'book', android: 'menu_book', web: 'menu_book' }} tintColor={color} size={24} />,
      }} />
      <Tabs.Screen name="profile" options={{
        title: '我的',
        tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'person.crop.circle', android: 'person', web: 'person' }} tintColor={color} size={24} />,
      }} />
    </Tabs>
  );
}
