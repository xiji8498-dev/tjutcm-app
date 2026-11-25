import { useAppTheme, type AppTheme } from '@/theme/useAppTheme';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AcademicScreen } from '@/features/edu/AcademicScreen';

const sections = ['成绩', '考试', '图书馆'] as const;
export default function StudyScreen() {
  const theme = useAppTheme(), styles = useMemo(() => makeStyles(theme), [theme]);
  const [section, setSection] = useState<typeof sections[number]>('成绩');
  return <View style={styles.screen}>
    <View style={styles.sections} accessibilityRole="tablist">{sections.map((name) => <Pressable key={name} accessibilityRole="tab"
      accessibilityState={{ selected: section === name }} onPress={() => setSection(name)} style={[styles.tab, section === name && styles.selected]}>
      <Text style={[styles.label, section === name && styles.active]}>{name}</Text>
    </Pressable>)}</View>
    {section === '图书馆' ? <View style={styles.placeholder}>
      <Text accessibilityRole="header" style={styles.title}>图书馆座位预约</Text>
      <Text style={styles.description}>网页预约将在后续阶段接入，当前暂未开放。</Text>
      <Text style={styles.description}>使用时可能需要校园网或学校 VPN。</Text>
    </View> : <AcademicScreen kind={section === '成绩' ? 'grades' : 'exams'} />}
  </View>;
}
const makeStyles = (theme: AppTheme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background }, sections: { flexDirection: 'row', marginHorizontal: 24, marginVertical: 12, gap: 8 },
  tab: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: theme.grid },
  selected: { backgroundColor: theme.accent }, label: { color: theme.secondary, fontSize: 16, fontWeight: '600' }, active: { color: theme.surface },
  placeholder: { padding: 24, gap: 16 }, title: { color: theme.text, fontSize: 24, fontWeight: '700' }, description: { color: theme.muted, fontSize: 16, lineHeight: 24 },
});
