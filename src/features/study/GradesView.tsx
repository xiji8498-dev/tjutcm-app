import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EduDataError } from '@/clients/jiaowu/EduDataError';
import { eduMessage, useEdu } from '@/features/edu/EduProvider';
import {
  buildSemesterGradeGroups,
  formatCredits,
  formatGpa,
  formatLevelExamResult,
  GPA_FORMULA_EXPLANATION,
  type SemesterGradeGroup,
} from '@/features/study/gpa';
import { formatSyncTimeLabel } from '@/features/study/exams';
import { useAppTheme, type AppTheme } from '@/theme/useAppTheme';
import type { Grade, LevelExam } from '@/types/edu';

type ListRow =
  | { key: string; kind: 'semester-header'; group: SemesterGradeGroup }
  | { key: string; kind: 'grade'; grade: Grade }
  | { key: string; kind: 'semester-empty'; hasFetched: boolean }
  | { key: string; kind: 'level-header'; count: number }
  | { key: string; kind: 'level-item'; item: LevelExam }
  | { key: string; kind: 'level-empty'; hasFetched: boolean };

export function GradesView() {
  const state = useEdu();
  const identity = `${state.isMock}:${state.revision}:${state.session?.accountId ?? ''}`;
  return <GradesContent key={identity} state={state} />;
}

function GradesContent({ state }: { state: ReturnType<typeof useEdu> }) {
  const theme = useAppTheme(), styles = useMemo(() => makeStyles(theme), [theme]);
  const cachedSemesterCount = useMemo(
    () => Object.values(state.cache?.data ?? {}).filter((entry) => entry?.grades !== undefined).length,
    [state.cache?.data],
  );
  const [userScopeMode, setScopeMode] = useState<'all' | 'single' | null>(null);
  const [showTerms, setShowTerms] = useState(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState('');
  const requests = useRef(new Set<AbortController>());
  const busy = useRef(false);

  useEffect(() => {
    const activeRequests = requests.current;
    return () => {
      for (const req of activeRequests) req.abort();
      activeRequests.clear();
    };
  }, []);

  const gradesBySemester = useMemo(() => {
    const map: Record<string, Grade[] | undefined> = {};
    for (const [termId, entry] of Object.entries(state.cache?.data ?? {})) {
      if (entry?.grades !== undefined) map[termId] = entry.grades;
    }
    return map;
  }, [state.cache?.data]);

  const resolvedMode = userScopeMode ?? (cachedSemesterCount > 1 ? 'all' : 'single');
  const effectiveScope = resolvedMode === 'all' && cachedSemesterCount > 0 ? 'all' : state.semesterId;
  const groups = useMemo(
    () => buildSemesterGradeGroups(state.semesters, gradesBySemester, effectiveScope),
    [state.semesters, gradesBySemester, effectiveScope],
  );
  const levelExams = state.cache?.levelExams;
  const currentSemesterGrades = state.semesterId ? state.cache?.data[state.semesterId]?.grades : undefined;

  async function loadGrades(fetchAllSemesters = false) {
    if (busy.current || !state.session || !state.semesterId) return;
    const request = new AbortController();
    requests.current.add(request);
    busy.current = true;
    setPending(true);
    setMessage('');
    try {
      const targetTerms = fetchAllSemesters && state.semesters.length > 0
        ? state.semesters.map((item) => item.id)
        : [state.semesterId];
      for (const termId of targetTerms) {
        if (request.signal.aborted) break;
        const grades = await state.client.getGrades(termId, request.signal);
        if (request.signal.aborted) break;
        await state.cacheData('grades', termId, grades);
      }
      if (!request.signal.aborted) {
        const levelOutcome = await state.client.getLevelExams(request.signal).then(
          (items) => ({ ok: true as const, items }),
          (error) => ({ ok: false as const, error }),
        );
        if (!levelOutcome.ok && levelOutcome.error instanceof EduDataError && levelOutcome.error.code === 'expired') {
          throw levelOutcome.error;
        }
        if (!request.signal.aborted && levelOutcome.ok) {
          await state.cacheLevelExams(levelOutcome.items);
        }
        if (fetchAllSemesters && targetTerms.length > 1) {
          setScopeMode('all');
        }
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

  const rows = useMemo<ListRow[]>(() => {
    if (!state.session) return [];
    const list: ListRow[] = [];
    for (const group of groups) {
      const hasFetched = gradesBySemester[group.semester.id] !== undefined;
      list.push({ key: `sem-header:${group.semester.id}`, kind: 'semester-header', group });
      if (group.grades.length === 0) {
        list.push({ key: `sem-empty:${group.semester.id}`, kind: 'semester-empty', hasFetched });
      } else {
        for (const grade of group.grades) {
          list.push({ key: `grade:${group.semester.id}:${grade.id}`, kind: 'grade', grade });
        }
      }
    }
    list.push({ key: 'level-header', kind: 'level-header', count: levelExams?.length ?? 0 });
    if (!levelExams || levelExams.length === 0) {
      list.push({ key: 'level-empty', kind: 'level-empty', hasFetched: levelExams !== undefined });
    } else {
      for (const item of levelExams) {
        list.push({ key: `level:${item.id}`, kind: 'level-item', item });
      }
    }
    return list;
  }, [groups, gradesBySemester, levelExams, state.session]);

  const currentSemesterName = state.semesters.find((item) => item.id === state.semesterId)?.name ?? '未选择学期';

  return (
    <SafeAreaView style={styles.screen} edges={['left', 'right']}>
      <FlatList<ListRow>
        data={rows}
        keyExtractor={(item) => item.key}
        renderItem={({ item }) => <GradeListRow row={item} styles={styles} />}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>成绩</Text>
            <Text style={styles.note}>{state.isMock ? '演示模式 · 以下均为虚构数据' : formatSyncTimeLabel(state.cache?.lastSyncAt ?? null)}</Text>
            {state.syncing ? <Text style={styles.note}>正在同步，仍可查看本地缓存。</Text> : null}
            {!state.session ? (
              <Text style={styles.description}>请先到“我的”登录教务系统。</Text>
            ) : (
              <>
                <View style={styles.scopeBar}>
                  {state.semesters.length > 1 || cachedSemesterCount > 1 ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="选择学期：全部已缓存学期"
                      accessibilityState={{ selected: effectiveScope === 'all' }}
                      onPress={() => { setScopeMode('all'); setShowTerms(false); }}
                      style={[styles.scopeChip, effectiveScope === 'all' && styles.selectedChip]}
                    >
                      <Text style={[styles.scopeText, effectiveScope === 'all' && styles.selectedChipText]}>
                        全部已缓存学期（{cachedSemesterCount}）
                      </Text>
                    </Pressable>
                  ) : null}
                  {state.semesters
                    .filter((semester) => showTerms || semester.id === state.semesterId)
                    .map((semester) => {
                      const isSelected = effectiveScope === semester.id;
                      return (
                        <Pressable
                          key={semester.id}
                          accessibilityRole="button"
                          accessibilityLabel={`选择学期：${semester.name}`}
                          accessibilityState={{ selected: isSelected }}
                          onPress={() => {
                            state.setSemesterId(semester.id);
                            setScopeMode('single');
                            setShowTerms(false);
                          }}
                          style={[styles.scopeChip, isSelected && styles.selectedChip]}
                        >
                          <Text style={[styles.scopeText, isSelected && styles.selectedChipText]}>{semester.name}</Text>
                        </Pressable>
                      );
                    })}
                </View>

                <View style={styles.actions}>
                  {state.semesters.length > 1 ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="切换学期"
                      onPress={() => setShowTerms((value) => !value)}
                      style={styles.textAction}
                    >
                      <Text style={styles.link}>{showTerms ? '收起学期列表' : '选择其他学期'}</Text>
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
                  {state.semesters.length > 1 ? (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="同步全部学期成绩"
                      disabled={pending || state.syncing || !state.semesterId}
                      onPress={() => { void loadGrades(true); }}
                      style={styles.textAction}
                    >
                      <Text style={styles.link}>读取全部学期</Text>
                    </Pressable>
                  ) : null}
                </View>

                {state.loading ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="取消学期读取" onPress={state.cancelSemesters} style={styles.scopeChip}>
                    <Text style={styles.link}>取消学期读取</Text>
                  </Pressable>
                ) : null}
                {state.message ? <Text accessibilityRole="alert" style={styles.error}>{state.message}</Text> : null}

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="读取成绩"
                  accessibilityState={{ disabled: pending || state.syncing || !state.semesterId, busy: pending }}
                  disabled={pending || state.syncing || !state.semesterId}
                  onPress={() => { void loadGrades(false); }}
                  style={[styles.primary, (pending || state.syncing || !state.semesterId) && styles.disabled]}
                >
                  {pending ? (
                    <ActivityIndicator color="#FFFFFF" />
                  ) : (
                    <Text style={styles.buttonText}>
                      {currentSemesterGrades ? `手动同步成绩（${currentSemesterName}）` : '读取成绩'}
                    </Text>
                  )}
                </Pressable>

                {pending ? (
                  <Pressable accessibilityRole="button" accessibilityLabel="取消读取" onPress={cancel} style={styles.scopeChip}>
                    <Text style={styles.link}>取消读取</Text>
                  </Pressable>
                ) : null}
                {message ? (
                  <Text accessibilityRole="alert" style={styles.error}>
                    {message}{currentSemesterGrades ? ' 已保留本地缓存数据。' : ''}
                  </Text>
                ) : null}

                <View style={styles.formulaBox}>
                  <Text style={styles.formulaText}>{GPA_FORMULA_EXPLANATION}</Text>
                </View>
              </>
            )}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const GradeListRow = memo(function GradeListRow({
  row,
  styles,
}: {
  row: ListRow;
  styles: ReturnType<typeof makeStyles>;
}) {
  if (row.kind === 'semester-header') {
    const { semester, summary } = row.group;
    return (
      <View style={styles.groupHeaderCard}>
        <Text accessibilityRole="header" style={styles.groupTitle}>{semester.name}</Text>
        <View style={styles.metricsRow}>
          <View style={styles.metricBlock}>
            <Text style={styles.metricLabel}>平均绩点（学分加权）</Text>
            <Text style={styles.metricValue}>{formatGpa(summary.weightedGpa)}</Text>
            <Text style={styles.metricSub}>计入绩点学分：{formatCredits(summary.gpaCredits)}</Text>
          </View>
          <View style={styles.metricBlock}>
            <Text style={styles.metricLabel}>总学分</Text>
            <Text style={styles.metricValue}>{formatCredits(summary.totalCredits)}</Text>
            <Text style={styles.metricSub}>共 {summary.courseCount} 门课程</Text>
          </View>
        </View>
      </View>
    );
  }

  if (row.kind === 'grade') {
    const { grade } = row;
    return (
      <View style={styles.card}>
        <View style={styles.cardTopRow}>
          <Text style={styles.courseName}>{grade.courseName}</Text>
          <Text style={styles.scoreBadge}>{grade.score ?? '未发布'}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaItem}>课程性质：{grade.courseNature || '未标注'}</Text>
        </View>
        <View style={styles.metaRow}>
          <Text style={styles.metaItem}>学分：{formatCredits(grade.credits)}</Text>
          <Text style={styles.metaItem}>绩点：{grade.gradePoint ?? '不计入'}</Text>
        </View>
      </View>
    );
  }

  if (row.kind === 'semester-empty') {
    return (
      <View style={styles.emptyCard}>
        <Text style={styles.description}>
          {row.hasFetched ? '该学期暂无成绩记录。' : '该学期尚未读取成绩，请点击上方按钮同步。'}
        </Text>
      </View>
    );
  }

  if (row.kind === 'level-header') {
    return (
      <View style={styles.levelHeader}>
        <Text accessibilityRole="header" style={styles.groupTitle}>等级考试</Text>
        <Text style={styles.note}>英语四六级、计算机等级等社会性考试成绩（共 {row.count} 项）</Text>
      </View>
    );
  }

  if (row.kind === 'level-empty') {
    return (
      <View style={styles.emptyCard}>
        <Text style={styles.description}>
          {row.hasFetched ? '暂无等级考试成绩记录。' : '点击上方按钮同步后，将显示教务系统中的等级考试成绩。'}
        </Text>
      </View>
    );
  }

  const formatted = formatLevelExamResult(row.item);
  return (
    <View style={styles.card}>
      <View style={styles.cardTopRow}>
        <Text style={styles.courseName}>{row.item.courseName}</Text>
        <Text style={styles.scoreBadge}>{formatted.primary}</Text>
      </View>
      <Text style={styles.metaItem}>{formatted.details}</Text>
      <Text style={styles.metaSub}>考级时间：{row.item.examDate ?? '未提供'}</Text>
    </View>
  );
});

const makeStyles = (theme: AppTheme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background },
  content: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 },
  header: { gap: 10, marginBottom: 14 },
  title: { color: theme.text, fontSize: 26, fontWeight: '700' },
  note: { color: theme.muted, fontSize: 13, lineHeight: 20 },
  description: { color: theme.secondary, fontSize: 15, lineHeight: 22 },
  scopeBar: { gap: 8 },
  scopeChip: { paddingVertical: 10, paddingHorizontal: 14, minHeight: 44, justifyContent: 'center', borderWidth: 1, borderColor: theme.inputBorder, borderRadius: 8, backgroundColor: theme.surface },
  selectedChip: { backgroundColor: theme.accentSurface, borderColor: theme.accent },
  scopeText: { color: theme.secondary, fontSize: 15, fontWeight: '500' },
  selectedChipText: { color: theme.accent, fontWeight: '700' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  textAction: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 2 },
  link: { color: theme.accent, fontSize: 15, fontWeight: '600' },
  primary: { minHeight: 48, borderRadius: 8, backgroundColor: theme.button, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  buttonText: { color: theme.buttonText, fontSize: 16, fontWeight: '600' },
  disabled: { opacity: 0.45 },
  formulaBox: { padding: 12, borderRadius: 8, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.line },
  formulaText: { color: theme.muted, fontSize: 13, lineHeight: 19 },
  groupHeaderCard: { marginTop: 8, marginBottom: 10, padding: 14, borderRadius: 10, backgroundColor: theme.accentSurface, borderWidth: 1, borderColor: theme.accent, gap: 10 },
  groupTitle: { color: theme.text, fontSize: 18, fontWeight: '700' },
  metricsRow: { flexDirection: 'row', gap: 16 },
  metricBlock: { flex: 1, gap: 2 },
  metricLabel: { color: theme.secondary, fontSize: 13 },
  metricValue: { color: theme.text, fontSize: 22, fontWeight: '700' },
  metricSub: { color: theme.muted, fontSize: 12 },
  levelHeader: { marginTop: 16, marginBottom: 10, gap: 4 },
  card: { marginBottom: 10, padding: 14, gap: 6, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.line, borderRadius: 10 },
  cardTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  courseName: { flex: 1, color: theme.text, fontSize: 17, fontWeight: '600', lineHeight: 23 },
  scoreBadge: { color: theme.accent, fontSize: 18, fontWeight: '700' },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  metaItem: { color: theme.secondary, fontSize: 14, lineHeight: 20 },
  metaSub: { color: theme.muted, fontSize: 13, lineHeight: 19 },
  emptyCard: { marginBottom: 10, padding: 14, borderRadius: 10, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.line },
  error: { color: theme.danger, fontSize: 14, lineHeight: 21 },
});
