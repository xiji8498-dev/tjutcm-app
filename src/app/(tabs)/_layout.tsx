import { Tabs } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { EduProvider } from '@/features/edu/EduProvider';

export default function TabLayout() {
  return (
    <EduProvider><Tabs screenOptions={{ tabBarActiveTintColor: '#2459A6' }}>
      <Tabs.Screen name="index" options={{
        title: '课表',
        tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'calendar', android: 'calendar_month', web: 'calendar_month' }} tintColor={color} size={24} />,
      }} />
      <Tabs.Screen name="exams" options={{
        title: '考试',
        tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'pencil.and.list.clipboard', android: 'assignment', web: 'assignment' }} tintColor={color} size={24} />,
      }} />
      <Tabs.Screen name="grades" options={{
        title: '成绩',
        tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' }} tintColor={color} size={24} />,
      }} />
      <Tabs.Screen name="profile" options={{
        title: '我的',
        tabBarIcon: ({ color }) => <SymbolView name={{ ios: 'person.crop.circle', android: 'person', web: 'person' }} tintColor={color} size={24} />,
      }} />
    </Tabs></EduProvider>
  );
}
