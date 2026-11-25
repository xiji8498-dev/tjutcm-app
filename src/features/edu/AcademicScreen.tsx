import { useAppTheme, type AppTheme } from '@/theme/useAppTheme';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { Course, Exam, Grade } from '@/types/edu';
import { eduMessage, useEdu } from './EduProvider';

type AcademicItem = Course | Exam | Grade;
type Kind = 'timetable' | 'exams' | 'grades';
const titles: Record<Kind, string> = { timetable: '课表', exams: '考试', grades: '成绩' };
const weekdays = ['星期一', '星期二', '星期三', '星期四', '星期五', '星期六', '星期日'];
export function AcademicScreen({ kind }: { kind: Kind }) {
  const state = useEdu(), title = titles[kind];
  const identity = `${state.isMock}:${state.revision}:${state.session?.accountId ?? ''}:${state.semesterId}`;
  return <AcademicContent key={`${identity}:${kind}`} state={state} kind={kind} identity={identity} title={title} />;
}
function AcademicContent({ state, kind, identity, title }: { state: ReturnType<typeof useEdu>; kind: Kind; identity: string; title: string }) {
  const theme = useAppTheme(), styles = useMemo(() => makeStyles(theme), [theme]);
  const [result, setResult] = useState<{ identity: string; items: AcademicItem[] }>();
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
      const items = kind === 'timetable' ? await state.client.getTimetable(state.semesterId, request.signal)
        : kind === 'exams' ? await state.client.getExams(state.semesterId, request.signal) : await state.client.getGrades(state.semesterId, request.signal);
      if (!request.signal.aborted) {
        setResult({ identity, items });
        await state.cacheData(kind, state.semesterId, items);
      }
    } catch (error) {
      if (!request.signal.aborted) setMessage(eduMessage(error));
    } finally {
      requests.current.delete(request);
      if (!request.signal.aborted) { busy.current = false; setPending(false); }
    }
  }
  function cancel() {
    for (const request of requests.current) request.abort(); requests.current.clear();
    busy.current = false; setPending(false); setMessage('已取消本次读取，可稍后重试。');
  }
  const items = result?.identity === identity ? result.items : state.cache?.data[state.semesterId]?.[kind];
  return <SafeAreaView style={styles.screen} edges={['left', 'right']}><FlatList<AcademicItem>
    data={items ?? []} keyExtractor={itemKey} renderItem={renderCard}
    initialNumToRender={6} maxToRenderPerBatch={6} windowSize={5}
    contentContainerStyle={styles.content}
    ListHeaderComponent={<View style={styles.header}>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      <Text style={styles.note}>{state.isMock ? '演示模式 · 以下均为虚构数据' : '真实教务 · 优先显示本地缓存'}</Text>
      {state.syncing ? <Text style={styles.note}>正在同步，仍可查看已有数据。</Text> : null}
      {!state.session ? <Text style={styles.description}>请先到“我的”登录教务系统。</Text> : <>
        <View style={styles.terms}>{state.semesters.filter((semester) => showTerms || semester.id === state.semesterId).map((semester) => <Pressable key={semester.id} accessibilityRole="button" accessibilityLabel={`选择学期：${semester.name}`}
          accessibilityState={{ selected: semester.id === state.semesterId }} onPress={() => { state.setSemesterId(semester.id); setShowTerms(false); }}
          style={[styles.term, semester.id === state.semesterId && styles.selected]}><Text style={styles.description}>{semester.name}</Text></Pressable>)}</View>
        <View style={styles.actions}>
        {state.semesters.length > 1 ? <Pressable accessibilityRole="button" accessibilityLabel="切换学期" onPress={() => setShowTerms((value) => !value)} style={styles.textAction}><Text style={styles.link}>{showTerms ? '收起学期列表' : '切换学期'}</Text></Pressable> : null}
        <Pressable accessibilityRole="button" accessibilityLabel="刷新学期" disabled={state.loading || state.syncing} onPress={() => { void state.refreshSemesters(); }} style={styles.textAction}><Text style={styles.link}>{state.loading ? '正在读取学期…' : '刷新学期'}</Text></Pressable>
        </View>
        {state.loading ? <Pressable accessibilityRole="button" accessibilityLabel="取消学期读取" onPress={state.cancelSemesters} style={styles.term}><Text style={styles.link}>取消学期读取</Text></Pressable> : null}
        {state.message ? <Text accessibilityRole="alert" style={styles.error}>{state.message}</Text> : null}
        <Pressable accessibilityRole="button" accessibilityLabel={`读取${title}`} accessibilityState={{ disabled: pending || state.syncing || !state.semesterId, busy: pending }}
          disabled={pending || state.syncing || !state.semesterId} onPress={() => { void load(); }} style={[styles.primary, (pending || state.syncing || !state.semesterId) && styles.disabled]}>
          {pending ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>{items ? `刷新${title}` : `读取${title}`}</Text>}
        </Pressable>
        {pending ? <Pressable accessibilityRole="button" accessibilityLabel="取消读取" onPress={cancel} style={styles.term}><Text style={styles.link}>取消读取</Text></Pressable> : null}
        {message ? <Text accessibilityRole="alert" style={styles.error}>{message}{items ? ' 已保留本次读取成功的数据。' : ''}</Text> : null}
        {items && !items.length ? <Text style={styles.description}>该学期暂无{title}记录。</Text> : null}
      </>}
  </View>} /></SafeAreaView>;
}
const itemKey = (item: AcademicItem) => item.id;
const renderCard = ({ item }: { item: AcademicItem }) => <AcademicCard item={item} />;
const AcademicCard = memo(function AcademicCard({ item }: { item: AcademicItem }) {
  const theme = useAppTheme(), styles = useMemo(() => makeStyles(theme), [theme]);
  return <View style={styles.card}>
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

  </View>;
});
const makeStyles = (theme: AppTheme) => StyleSheet.create({
  header: { gap: 10, marginBottom: 16 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 }, textAction: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 },
  screen: { flex: 1, backgroundColor: theme.background }, content: { padding: 24, gap: 16, paddingBottom: 40 },
  title: { color: theme.text, fontSize: 28, fontWeight: '700' }, description: { color: theme.secondary, fontSize: 16, lineHeight: 24 },
  note: { color: theme.muted, fontSize: 14, lineHeight: 22 }, name: { color: theme.text, fontSize: 20, fontWeight: '600' },
  terms: { gap: 8 }, term: { padding: 12, minHeight: 48, borderWidth: 1, borderColor: theme.inputBorder, borderRadius: 8 },
  selected: { backgroundColor: theme.accentSurface, borderColor: theme.accent }, link: { color: theme.accent, fontSize: 16 },
  primary: { minHeight: 50, borderRadius: 8, backgroundColor: theme.button, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: theme.buttonText, fontSize: 17, fontWeight: '600' }, disabled: { opacity: 0.45 },
  card: { marginBottom: 12, padding: 16, gap: 8, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.line, borderRadius: 8 },
  error: { color: theme.danger, fontSize: 15, lineHeight: 23 },
});
