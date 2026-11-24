import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Course, Exam, Grade } from '@/types/edu';
import { eduMessage, useEdu } from './EduProvider';

type Kind = 'timetable' | 'exams' | 'grades';
const titles: Record<Kind, string> = { timetable: '课表', exams: '考试', grades: '成绩' };
const weekdays = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
export function AcademicScreen({ kind }: { kind: Kind }) {
  const state = useEdu(), title = titles[kind];
  const identity = `${state.isMock}:${state.revision}:${state.session?.accountId ?? ''}:${state.semesterId}`;
  return <AcademicContent key={`${identity}:${kind}`} state={state} kind={kind} identity={identity} title={title} />;
}
function AcademicContent({ state, kind, identity, title }: { state: ReturnType<typeof useEdu>; kind: Kind; identity: string; title: string }) {
  const [result, setResult] = useState<{ identity: string; items: (Course | Exam | Grade)[] }>();
  const [pending, setPending] = useState(false), [message, setMessage] = useState('');
  const [showTerms, setShowTerms] = useState(false);
  const requests = useRef(new Set<AbortController>()), busy = useRef(false);
  useEffect(() => {
    const pendingRequests = requests.current;
    return () => { for (const request of pendingRequests) request.abort(); pendingRequests.clear(); };
  }, []);
  async function load() {
    if (busy.current || !state.session || !state.semesterId) return;
    const request = new AbortController(); requests.current.add(request);
    busy.current = true; setPending(true); setMessage('');
    try {
      const items = kind === 'timetable' ? await state.client.getTimetable(state.semesterId)
        : kind === 'exams' ? await state.client.getExams(state.semesterId) : await state.client.getGrades(state.semesterId);
      if (!request.signal.aborted) setResult({ identity, items });
    } catch (error) {
      if (!request.signal.aborted) setMessage(eduMessage(error));
    } finally {
      requests.current.delete(request);
      if (!request.signal.aborted) { busy.current = false; setPending(false); }
    }
  }
  const items = result?.identity === identity ? result.items : undefined;
  return <SafeAreaView style={styles.screen} edges={['left', 'right']}><ScrollView contentContainerStyle={styles.content}>
    <Text accessibilityRole="header" style={styles.title}>{title}</Text>
    <Text style={styles.note}>{state.isMock ? '演示模式 · 以下均为虚构数据' : '真实教务 · 数据仅保留在本次应用内存'}</Text>
    {!state.session ? <Text style={styles.description}>请先到“我的”登录教务系统。</Text> : <>
      <Text style={styles.description}>选择学期</Text>
      <View style={styles.terms}>{state.semesters.filter((semester) => showTerms || semester.id === state.semesterId).map((semester) => <Pressable key={semester.id} accessibilityRole="button" accessibilityLabel={`选择学期：${semester.name}`}
        accessibilityState={{ selected: semester.id === state.semesterId }} onPress={() => { state.setSemesterId(semester.id); setShowTerms(false); }}
        style={[styles.term, semester.id === state.semesterId && styles.selected]}><Text style={styles.description}>{semester.name}</Text></Pressable>)}</View>
      {state.semesters.length > 1 ? <Pressable accessibilityRole="button" accessibilityLabel="切换学期" onPress={() => setShowTerms((value) => !value)} style={styles.term}><Text style={styles.link}>{showTerms ? '收起学期列表' : '切换学期'}</Text></Pressable> : null}
      <Pressable accessibilityRole="button" accessibilityLabel="刷新学期" disabled={state.loading} onPress={() => { void state.refreshSemesters(); }} style={styles.term}><Text style={styles.link}>{state.loading ? '正在读取学期…' : '刷新学期'}</Text></Pressable>
      {state.message ? <Text accessibilityRole="alert" style={styles.error}>{state.message}</Text> : null}
      <Pressable accessibilityRole="button" accessibilityLabel={`读取${title}`} accessibilityState={{ disabled: pending || !state.semesterId, busy: pending }}
        disabled={pending || !state.semesterId} onPress={() => { void load(); }} style={[styles.primary, (pending || !state.semesterId) && styles.disabled]}>
        {pending ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>{items ? `刷新${title}` : `读取${title}`}</Text>}
      </Pressable>
      {message ? <Text accessibilityRole="alert" style={styles.error}>{message}{items ? ' 已保留本次读取成功的数据。' : ''}</Text> : null}
      {items && !items.length ? <Text style={styles.description}>该学期暂无{title}记录。</Text> : null}
      {items?.map((item) => <View key={item.id} style={styles.card}>
        {'weekday' in item ? <>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.description}>{weekdays[item.weekday - 1]} · 第 {item.startPeriod}—{item.endPeriod} 节</Text>
          <Text style={styles.description}>周次：{item.weeks.join('、')}</Text>
          <Text style={styles.description}>{item.teacher || '教师未提供'} · {item.location || '地点未安排'}</Text>
        </> : 'date' in item ? <>
          <Text style={styles.name}>{item.courseName}</Text>
          <Text style={styles.description}>{item.date ? `${item.date} ${item.startTime}—${item.endTime}` : '考试时间待定'}</Text>
          <Text style={styles.description}>{item.location || '考场未安排'} · 座位：{item.seat ?? '未提供'}</Text>
        </> : <>
          <Text style={styles.name}>{item.courseName}</Text>
          <Text style={styles.description}>成绩：{item.score ?? '未发布'}</Text>
          <Text style={styles.description}>学分：{item.credits ?? '未提供'} · 绩点：{item.gradePoint ?? '未提供'}</Text>
        </>}
      </View>)}
      <Text style={styles.note}>连接校园网或学校 VPN 后读取。刷新应用或清除登录后需要重新登录。</Text>
    </>}
  </ScrollView></SafeAreaView>;
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F7F8FA' }, content: { padding: 24, gap: 16, paddingBottom: 40 },
  title: { color: '#172133', fontSize: 28, fontWeight: '700' }, description: { color: '#39465A', fontSize: 16, lineHeight: 24 },
  note: { color: '#637086', fontSize: 14, lineHeight: 22 }, name: { color: '#172133', fontSize: 20, fontWeight: '600' },
  terms: { gap: 8 }, term: { padding: 12, minHeight: 48, borderWidth: 1, borderColor: '#A4AEBC', borderRadius: 8 },
  selected: { backgroundColor: '#E8EFFA', borderColor: '#2459A6' }, link: { color: '#2459A6', fontSize: 16 },
  primary: { minHeight: 50, borderRadius: 8, backgroundColor: '#2459A6', alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' }, disabled: { opacity: 0.45 },
  card: { padding: 16, gap: 8, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE1E8', borderRadius: 8 },
  error: { color: '#A12727', fontSize: 15, lineHeight: 23 },
});
