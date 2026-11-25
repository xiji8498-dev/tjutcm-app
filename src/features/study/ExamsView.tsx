import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { eduMessage, useEdu } from '@/features/edu/EduProvider';
import { formatSyncTimeLabel, partitionAndSortExams, type RankedExam } from '@/features/study/exams';
import { useAppTheme, type AppTheme } from '@/theme/useAppTheme';
import type { Exam } from '@/types/edu';

type ExamRow =
  | { key: string; kind: 'section-title'; label: string }
  | { key: string; kind: 'exam'; item: RankedExam }
  | { key: string; kind: 'upcoming-empty' }
  | { key: string; kind: 'finished-toggle'; count: number; expanded: boolean };

export function ExamsView({ now }: { now?: Date }) {
  const state = useEdu();
  const identity = `${state.isMock}:${state.revision}:${state.session?.accountId ?? ''}:${state.semesterId}`;
  return <ExamsContent key={identity} state={state} identity={identity} now={now} />;
}

function ExamsContent({
  state,
  identity,
  now,
}: {
  state: ReturnType<typeof useEdu>;
  identity: string;
  now?: Date;
}) {
  const theme = useAppTheme(), styles = useMemo(() => makeStyles(theme), [theme]);
  const [result, setResult] = useState<{ identity: string; items: Exam[] }>();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const [showTerms, setShowTerms] = useState(false);
  const [showFinished, setShowFinished] = useState(false);
  const requests = useRef(new Set<AbortController>());
  const busy = useRef(false);

  useEffect(() => {
    const activeRequests = requests.current;
    return () => {
      for (const req of activeRequests) req.abort();
      activeRequests.clear();
    };
  }, []);

  async function load() {
    if (busy.current || !state.session || !state.semesterId) return;
    const request = new AbortController();
    requests.current.add(request);
    busy.current = true;
    setPending(true);
    setMessage('');
    try {
      const items = await state.client.getExams(state.semesterId, request.signal);
      if (!request.signal.aborted) {
        setResult({ identity, items });
        await state.cacheData('exams', state.semesterId, items);
      }
    } catch (error) {
      if (!request.signal.aborted) setMessage(eduMessage(error));
    } finally {
      requests.current.delete(request);
      if (!request.signal.aborted) {
        busy.current = false;
        setPending(false);
      }
    }
  }

  function cancel() {
    for (const req of requests.current) req.abort();
    requests.current.clear();
    busy.current = false;
    setPending(false);
    setMessage('已取消本次读取，可稍后重试。');
  }

  const exams = result?.identity === identity ? result.items : state.cache?.data[state.semesterId]?.exams;
  const partitioned = useMemo(
    () => partitionAndSortExams(exams ?? [], now ?? new Date()),
    [exams, now],
  );

  const rows = useMemo<ExamRow[]>(() => {
    if (!state.session || exams === undefined || exams.length === 0) return [];
    const list: ExamRow[] = [];
    list.push({ key: 'upcoming-title', kind: 'section-title', label: `即将到来的考试（${partitioned.upcoming.length} 场）` });
    if (partitioned.upcoming.length === 0) {
      list.push({ key: 'upcoming-empty', kind: 'upcoming-empty' });
    } else {
      for (const item of partitioned.upcoming) {
        list.push({ key: `upcoming:${item.exam.id}`, kind: 'exam', item });
      }
    }
    if (partitioned.finished.length > 0) {
      list.push({
        key: 'finished-toggle',
        kind: 'finished-toggle',
        count: partitioned.finished.length,
        expanded: showFinished,
      });
      if (showFinished) {
        for (const item of partitioned.finished) {
          list.push({ key: `finished:${item.exam.id}`, kind: 'exam', item });
        }
      }
    }
    return list;
  }, [exams, partitioned, showFinished, state.session]);

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right']}>
      <FlatList<ExamRow>
        data={rows}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => (
          <ExamRowView
            row={item}
            styles={styles}
            onToggleFinished={() => setShowFinished((value) => !value)}
          />
        )}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={5}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>考试安排</Text>
            <Text style={styles.note}>{state.isMock ? '演示模式 · 以下均为虚构数据' : formatSyncTimeLabel(state.cache?.lastSyncAt ?? null)}</Text>
            {state.syncing ? <Text style={styles.note}>正在同步，仍可查看已有数据。</Text> : null}
            {!state.session ? (
              <Text style={styles.description}>请先到“我的”登录教务系统。</Text>
            ) : (
              <>
                <View style={styles.terms}>
                  {state.semesters
                    .filter((semester) => showTerms || semester.id === state.semesterId)
                    .map((semester) => (
                      <Pressable
                        key={semester.id}
                        accessibilityRole="button"
                        accessibilityLabel={`选择学期：${semester.name}`}
                        accessibilityState={{ selected: semester.id === state.semesterId }}
                        onPress={() => { state.setSemesterId(semester.id); setShowTerms(false); }}
                        style={[styles.term, semester.id === state.semesterId && styles.selected]}
                      >
                        <Text style={styles.description}>{semester.name}</Text>
                      </Pressable>
                    ))}
                </View>

                <View style={styles.actions}>
                  {state.semesters.length > 1 ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="切换学期"
                      onPress={() => setShowTerms((value) => !value)}
                      style={styles.textAction}
                    >
                      <Text style={styles.link}>{showTerms ? '收起学期列表' : '切换学期'}</Text>
                    </Pressable>
                  ) : null}
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="刷新学期"
                    disabled={state.loading || state.syncing}
                    onPress={() => { void state.refreshSemesters(); }}
                    style={styles.textAction}
                  >
                    <Text style={styles.link}>{state.loading ? '正在读取学期…' : '刷新学期'}</Text>
                  </Pressable>
                </View>

                {state.loading ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="取消学期读取" onPress={state.cancelSemesters} style={styles.term}>
                    <Text style={styles.link}>取消学期读取</Text>
                  </Pressable>
                ) : null}
                {state.message ? <Text accessibilityRole="alert" style={styles.error}>{state.message}</Text> : null}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="读取考试"
                  accessibilityState={{ disabled: pending || state.syncing || !state.semesterId, busy: pending }}
                  disabled={pending || state.syncing || !state.semesterId}
                  onPress={() => { void load(); }}
                  style={[styles.primary, (pending || state.syncing || !state.semesterId) && styles.disabled]}
                >
                  {pending ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>{exams ? '刷新考试' : '读取考试'}</Text>
                  )}
                </Pressable>

                {pending ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="取消读取" onPress={cancel} style={styles.term}>
                    <Text style={styles.link}>取消读取</Text>
                  </Pressable>
                ) : null}
                {message ? (
                  <Text accessibilityRole="alert" style={styles.error}>
                    {message}{exams ? ' 已保留本地缓存数据。' : ''}
                  </Text>
                ) : null}
                {exams && exams.length === 0 ? <Text style={styles.description}>该学期暂无考试记录。</Text> : null}
              </>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const ExamRowView = memo(function ExamRowView({
  row,
  styles,
  onToggleFinished,
}: {
  row: ExamRow;
  styles: ReturnType<typeof makeStyles>;
  onToggleFinished: () => void;
}) {
  if (row.kind === 'section-title') {
    return <Text accessibilityRole="header" style={styles.sectionTitle}>{row.label}</Text>;
  }
  if (row.kind === 'upcoming-empty') {
    return (
      <View style={styles.emptyCard}>
        <Text style={styles.description}>当前没有即将到来的考试。</Text>
      </View>
    );
  }
  if (row.kind === 'finished-toggle') {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`已结束的考试（${row.count} 场）`}
        accessibilityState={{ expanded: row.expanded }}
        onPress={onToggleFinished}
        style={styles.foldHeader}
      >
        <Text style={styles.foldTitle}>已结束的考试（{row.count} 场）</Text>
        <Text style={styles.link}>{row.expanded ? '收起' : '展开'}</Text>
      </Pressable>
    );
  }
  const { exam, finished, countdownLabel, urgent } = row.item;
  return (
    <View style={[styles.card, finished && styles.finishedCard]}>
      <View style={styles.cardHeader}>
        <Text style={[styles.name, finished && styles.finishedText]}>{exam.courseName}</Text>
        <View style={[styles.badge, urgent && styles.urgentBadge, finished && styles.finishedBadge]}>
          <Text style={[styles.badgeText, urgent && styles.urgentBadgeText, finished && styles.finishedBadgeText]}>
            {countdownLabel}
          </Text>
        </View>
      </View>
      <Text style={[styles.description, finished && styles.finishedSub]}>
        {exam.date ? `${exam.date} ${exam.startTime}—${exam.endTime}` : '考试时间待定'}
      </Text>
      <Text style={[styles.description, finished && styles.finishedSub]}>
        地点：{exam.location || '考场未安排'} · 座位号：{exam.seat ?? '未提供'}
      </Text>
    </View>
  );
});

const makeStyles = (theme: AppTheme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 },
  header: { gap: 10, marginBottom: 12 },
  title: { color: theme.text, fontSize: 26, fontWeight: '700' },
  sectionTitle: { color: theme.text, fontSize: 17, fontWeight: '700', marginBottom: 8 },
  note: { color: theme.muted, fontSize: 13, lineHeight: 20 },
  description: { color: theme.secondary, fontSize: 15, lineHeight: 22 },
  terms: { gap: 8 },
  term: { paddingVertical: 10, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', borderWidth: 1, borderColor: theme.inputBorder, borderRadius: 8, backgroundColor: theme.surface },
  selected: { backgroundColor: theme.accentSurface, borderColor: theme.accent },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  textAction: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 2 },
  link: { color: theme.accent, fontSize: 15, fontWeight: '600' },
  primary: { minHeight: 48, borderRadius: 8, backgroundColor: theme.button, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: theme.buttonText, fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.45 },
  card: { marginBottom: 10, padding: 14, gap: 6, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.line, borderRadius: 10 },
  finishedCard: { backgroundColor: theme.inactive, borderColor: theme.line },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 },
  name: { flex: 1, color: theme.text, fontSize: 17, fontWeight: '600', lineHeight: 23 },
  finishedText: { color: theme.inactiveText },
  finishedSub: { color: theme.muted },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 6, backgroundColor: theme.accentSurface },
  urgentBadge: { backgroundColor: theme.accent },
  finishedBadge: { backgroundColor: theme.grid },
  badgeText: { color: theme.accent, fontSize: 13, fontWeight: '700' },
  urgentBadgeText: { color: theme.buttonText },
  finishedBadgeText: { color: theme.muted },
  foldHeader: { marginTop: 8, marginBottom: 10, paddingVertical: 12, paddingHorizontal: 14, minHeight: 48, borderRadius: 10, borderWidth: 1, borderColor: theme.line, backgroundColor: theme.surface, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  foldTitle: { color: theme.secondary, fontSize: 15, fontWeight: '600' },
  emptyCard: { marginBottom: 10, padding: 14, borderRadius: 10, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.line },
  error: { color: theme.danger, fontSize: 14, lineHeight: 21 },
});
