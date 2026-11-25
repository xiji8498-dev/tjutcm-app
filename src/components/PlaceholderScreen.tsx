import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface PlaceholderScreenProps {
  title: string;
  description: string;
}

export function PlaceholderScreen({ title, description }: PlaceholderScreenProps) {
  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right']}>
      <View style={styles.content}>
        <Text style={styles.badge}>演示模式</Text>
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
        <Text style={styles.description}>{description}</Text>
        <Text style={styles.note}>当前为占位页面，尚未连接教务系统。</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F7F8FA' },
  content: { flex: 1, justifyContent: 'center', padding: 28, gap: 16 },
  badge: { color: '#2459A6', fontSize: 14, fontWeight: '600' },
  title: { color: '#172133', fontSize: 30, fontWeight: '700' },
  description: { color: '#39465A', fontSize: 17, lineHeight: 27 },
  note: { color: '#637086', fontSize: 14, lineHeight: 22 },
});
