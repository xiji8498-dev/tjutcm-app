import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ExamsView } from '@/features/study/ExamsView';
import { GradesView } from '@/features/study/GradesView';
import { LibraryView } from '@/features/study/LibraryView';
import { useAppTheme, type AppTheme } from '@/theme/useAppTheme';

const sections = ['成绩', '考试', '图书馆'] as const;

export default function StudyScreen() {
  const theme = useAppTheme(), styles = useMemo(() => makeStyles(theme), [theme]);
  const [section, setSection] = useState<typeof sections[number]>('成绩');
  return (
    <View style={styles.screen}>
      <View style={styles.sections} accessibilityRole="tablist">
        {sections.map((name) => (
          <Pressable
            key={name}
            accessibilityRole="tab"
            accessibilityState={{ selected: section === name }}
            onPress={() => setSection(name)}
            style={[styles.tab, section === name && styles.selected]}
          >
            <Text style={[styles.label, section === name && styles.active]}>{name}</Text>
          </Pressable>
        ))}
      </View>
      {section === '成绩' ? <GradesView /> : section === '考试' ? <ExamsView /> : <LibraryView />}
    </View>
  );
}

const makeStyles = (theme: AppTheme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background },
  sections: { flexDirection: 'row', marginHorizontal: 20, marginVertical: 10, gap: 8 },
  tab: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 8, backgroundColor: theme.grid },
  selected: { backgroundColor: theme.accent },
  label: { color: theme.secondary, fontSize: 16, fontWeight: '600' },
  active: { color: theme.surface },
});
