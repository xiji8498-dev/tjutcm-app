import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useEdu } from '@/features/edu/EduProvider';

export default function ChaoxingScreen() {
  const { chaoxingPhone } = useEdu();
  return <View style={styles.screen}>
    <Text accessibilityRole="header" style={styles.title}>学习通</Text>
    <Text style={styles.text}>{chaoxingPhone ? '账号已保存在本机钥匙串，尚未验证登录。' : '还未绑定学习通账号。'}</Text>
    {chaoxingPhone ? <>
      <Text style={styles.heading}>作业</Text><Text style={styles.text}>作业读取将在后续阶段接入。</Text>
      <Text style={styles.heading}>考试</Text><Text style={styles.text}>考试读取将在后续阶段接入。</Text>
    </> : <Link href="/profile" style={styles.link}>去绑定</Link>}
    <Text style={styles.text}>学习通使用公网，无需校园网。此阶段只保存账号，不进行真实登录或同步。</Text>
  </View>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F7F8FA', padding: 24, gap: 16 }, title: { color: '#172133', fontSize: 28, fontWeight: '700' },
  heading: { color: '#172133', fontSize: 20, fontWeight: '600', marginTop: 12 }, text: { color: '#637086', fontSize: 16, lineHeight: 24 },
  link: { color: '#2459A6', fontSize: 17, paddingVertical: 14 },
});
