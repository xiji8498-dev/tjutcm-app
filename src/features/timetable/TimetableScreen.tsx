import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, AppState, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link } from 'expo-router';
import { useEdu } from '@/features/edu/EduProvider';
import { resolvePeriodTimes } from '@/config/periodTimes';
import { useAppTheme, type AppTheme } from '@/theme/useAppTheme';
import { datesForWeek, monthLabel, schoolToday, semesterCalendar } from './calendar';
import { courseBlocks, coursesForWeek, type CourseBlock } from './courses';
import type { Course } from '@/types/edu';

const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const EMPTY: Course[] = [];
const GUTTER = 48, ROW_HEIGHT = 66;
function useSchoolToday(now?: Date) {
  const [today, setToday] = useState(() => schoolToday());
  useEffect(() => {
    if (now) return;
    const update = () => setToday(schoolToday());
    const timer = setInterval(update, 60000);
    const listener = AppState.addEventListener('change', (value) => { if (value === 'active') update(); });
    return () => { clearInterval(timer); listener.remove(); };
  }, [now]);
  return now ? schoolToday(now) : today;
}
export function TimetableScreen({ now }: { now?: Date }) {
  const state = useEdu();
  const today = useSchoolToday(now);
  // 切换学期、账号、清缓存或修改开学日期时重建周选择，普通同步不打断用户正在查看的周。
  const identity = `${state.session?.accountId}:${state.isMock}:${state.revision}:${state.semesterId}:${state.settings.startDate}`;
  return <TimetableContent key={identity} state={state} today={today} />;
}
function TimetableContent({ state, today }: { state: ReturnType<typeof useEdu>; today: string }) {
  const theme = useAppTheme(), styles = useMemo(() => makeStyles(theme), [theme]);
  const semester = state.semesters.find((entry) => entry.id === state.semesterId);
  const storedCourses = state.cache?.data[state.semesterId]?.timetable;
  const courses = storedCourses ?? EMPTY;
  const calendar = semesterCalendar(semester, state.settings.startDate, courses, today);
  const [week, setWeek] = useState(calendar.targetWeek);
  const [pagerEpoch, setPagerEpoch] = useState(0);
  const [picker, setPicker] = useState<'week' | 'semester' | null>(null);
  const [detail, setDetail] = useState<CourseBlock | null>(null);
  const { width: windowWidth } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const width = measuredWidth || windowWidth;
  const list = useRef<FlatList<number>>(null);
  const attemptedDemo = useRef(false);
  const weeks = useMemo(() => Array.from({ length: calendar.weekLimit }, (_, i) => i + 1), [calendar.weekLimit]);
  const periodTimes = useMemo(() => resolvePeriodTimes(semester?.periodTimes, Math.max(0, ...courses.map((course) => course.endPeriod))), [semester?.periodTimes, courses]);
  const activeCourses = courses.filter((course) => course.weeks.includes(week));
  const dates = datesForWeek(state.settings.startDate, week);
  const hasConfigTimes = periodTimes.some((entry) => entry.source === 'configured');

  useEffect(() => {
    if (state.isMock && state.semesterId && storedCourses === undefined && !state.syncing && !attemptedDemo.current) {
      attemptedDemo.current = true; void state.sync();
    }
  }, [state, storedCourses]);

  function goToWeek(value: number) {
    const next = Math.max(1, Math.min(calendar.weekLimit, value));
    // 直接跳到远周时重建初始窗口，避免旧窗口先被清空、产生瞬态 x=0 回调。
    setWeek(next); setPagerEpoch((value) => value + 1);
    setPicker(null); setDetail(null);
  }
  const info = calendar.phase === 'unknown' ? '开学日期未提供，请到“我的”设置后查看准确日期。'
    : calendar.phase === 'before' ? `学期尚未开始，开学日期为 ${state.settings.startDate}。`
      : calendar.phase === 'after' ? '本学期已结束；当前显示的是学期内的课程安排。' : '';
  const empty = storedCourses === undefined ? '还没同步课表，请连接校园网或学校 VPN 后同步。'
    : courses.length === 0 ? '本学期课表为空。'
      : activeCourses.length === 0 ? `第 ${week} 周没有排课，可能为假期或尚未安排课程。`
        : !state.settings.showWeekends && !activeCourses.some((course) => course.weekday <= 5) ? '本周课程均在周末；当前设置已隐藏周末。' : '';
  return <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
    <View style={styles.toolbar}>
      <View style={styles.headingRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="选择周数" onPress={() => setPicker('week')} style={styles.weekButton}>
          <Text accessibilityRole="header" style={styles.weekTitle}>第 {week} 周 <Text style={styles.chevron}>⌄</Text></Text>
          <Text style={styles.month}>{monthLabel(dates)}</Text>
        </Pressable>
        <View style={styles.tools}>
          <ActionButton label="回到本周" onPress={() => goToWeek(calendar.targetWeek)} theme={theme} />
          <Link href="/profile" accessibilityLabel="课表设置" style={styles.settingsLink}>设置</Link>
        </View>
      </View>
      <View style={styles.headingRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="选择课表学期" disabled={!state.semesters.length} onPress={() => setPicker('semester')} style={styles.semesterButton}>
          <Text style={styles.semesterText} numberOfLines={1}>{semester?.name ?? '尚未读取学期'} ⌄</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="刷新课表" disabled={state.syncing} accessibilityState={{ disabled: state.syncing, busy: state.syncing }}
          onPress={() => { void state.sync(); }} style={styles.action}>
          {state.syncing ? <ActivityIndicator color={theme.accent} /> : <Text style={styles.link}>刷新</Text>}
        </Pressable>
      </View>
      <View style={styles.pagingRow}>
        <ActionButton label="上一周" onPress={() => goToWeek(week - 1)} disabled={week === 1} theme={theme} />
        <Text style={styles.source}>{state.isMock ? '演示数据 · 虚构' : '教务数据 · 缓存优先'}</Text>
        <ActionButton label="下一周" onPress={() => goToWeek(week + 1)} disabled={week === calendar.weekLimit} theme={theme} />
      </View>
      {info ? <Text accessibilityRole="status" style={styles.notice}>{info}</Text> : null}
      {calendar.phase === 'unknown' ? <Link href="/profile" style={styles.setupLink}>设置开学日期</Link> : null}
      {state.message && state.message !== '同步完成' ? <Text accessibilityRole="status" style={styles.notice}>{state.message}</Text> : null}
      {empty ? <Text accessibilityRole="status" style={styles.notice}>{empty}</Text> : null}
      <Text style={styles.timeSource}>{hasConfigTimes ? '节次钟点含配置示例，待学校作息核对' : '节次钟点来自教务'} · 左右滑动换周</Text>
    </View>
    <View style={styles.pager} testID="week-pager-container" onLayout={(event) => setMeasuredWidth(event.nativeEvent.layout.width)}>
      <FlatList<number> key={`${width}:${pagerEpoch}`} ref={list} testID="week-pager" data={weeks} horizontal pagingEnabled directionalLockEnabled showsHorizontalScrollIndicator={false}
        initialScrollIndex={week - 1} getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        keyExtractor={String} initialNumToRender={3} maxToRenderPerBatch={3} windowSize={3} scrollEventThrottle={32}
        extraData={`${week}:${width}:${theme.dark}:${state.settings.showOtherWeeks}:${state.settings.showWeekends}:${storedCourses?.length}`}
        onScroll={(event) => {
          const next = Math.max(1, Math.min(calendar.weekLimit, Math.round(event.nativeEvent.contentOffset.x / width) + 1));
          if (next !== week) { setWeek(next); setDetail(null); }
        }}
        onScrollToIndexFailed={({ index }) => { list.current?.scrollToOffset({ offset: index * width, animated: false }); }}
        renderItem={({ item }) => Math.abs(item - week) <= 1 ? <WeekGrid week={item} width={width} courses={courses} startDate={state.settings.startDate}
          today={today} showWeekends={state.settings.showWeekends} showOtherWeeks={state.settings.showOtherWeeks} periodTimes={periodTimes}
          theme={theme} current={item === week} onCourse={setDetail} /> : <View style={{ width }} />}
      />
    </View>
    <TimetableModal visible={picker === 'week'} title="选择周数" onClose={() => setPicker(null)} theme={theme}>
      {!calendar.knownEnd ? <Text style={styles.notice}>学期总周数尚未提供；以下周数用于浏览，不代表学校校历。</Text> : null}
      <View style={styles.weekChoices}>{weeks.map((value) => <Pressable key={value} accessibilityRole="button" accessibilityLabel={`第${value}周`}
        accessibilityState={{ selected: week === value }} onPress={() => goToWeek(value)} style={[styles.weekChoice, week === value && styles.selectedChoice]}>
        <Text style={[styles.choiceText, week === value && styles.selectedChoiceText]}>{value}</Text>
      </Pressable>)}</View>
    </TimetableModal>
    <TimetableModal visible={picker === 'semester'} title="选择学期" onClose={() => setPicker(null)} theme={theme}>
      {state.semesters.map((entry) => <Pressable key={entry.id} accessibilityRole="button" accessibilityLabel={`选择课表学期：${entry.name}`}
        onPress={() => { state.setSemesterId(entry.id); setPicker(null); }} style={styles.termChoice}><Text style={styles.dialogText}>{entry.name}</Text></Pressable>)}
    </TimetableModal>
    <TimetableModal visible={!!detail} title={detail && detail.courses.length > 1 ? `此时段共 ${detail.courses.length} 门课` : '课程详情'} onClose={() => setDetail(null)} theme={theme}>
      {detail?.conflict ? <Text style={styles.conflictText}>本周存在时间重叠，请核对教务安排。</Text> : null}
      {detail?.courses.map((course) => <View key={course.id} style={styles.detailCourse}>
        <Text accessibilityRole="header" style={styles.courseTitle}>{course.name}</Text>
        <Text style={styles.dialogText}>{course.active ? '本周上课' : '非本周课程'}</Text>
        <Text style={styles.dialogText}>教师：{course.teacher || '未提供'}</Text>
        <Text style={styles.dialogText}>教室：{course.location || '未安排'}</Text>
        <Text style={styles.dialogText}>{weekdays[course.weekday - 1]} · 第 {course.startPeriod}—{course.endPeriod} 节</Text>
        <Text style={styles.dialogText}>钟点：{courseClock(course, periodTimes)}</Text>
        <Text style={styles.dialogText}>上课周次：{course.weeks.join('、')} 周</Text>
      </View>)}
    </TimetableModal>
  </SafeAreaView>;
}

type ResolvedTimes = ReturnType<typeof resolvePeriodTimes>;
const WeekGrid = memo(function WeekGrid({ week, width, courses, startDate, today, showWeekends, showOtherWeeks, periodTimes, theme, current, onCourse }: {
  week: number; width: number; courses: Course[]; startDate: string | null; today: string; showWeekends: boolean; showOtherWeeks: boolean;
  periodTimes: ResolvedTimes; theme: AppTheme; current: boolean; onCourse: (value: CourseBlock) => void;
}) {
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { fontScale } = useWindowDimensions();
  const rowHeight = ROW_HEIGHT * Math.max(1, fontScale), gutter = GUTTER * Math.max(1, Math.min(fontScale, 1.4));
  const visibleCourses = useMemo(() => coursesForWeek(courses, week, showOtherWeeks, showWeekends), [courses, week, showOtherWeeks, showWeekends]);
  const blocks = useMemo(() => courseBlocks(visibleCourses, week), [visibleCourses, week]);
  const dates = datesForWeek(startDate, week), dayCount = showWeekends ? 7 : 5;
  const columnWidth = (width - gutter) / dayCount;
  return <View testID={current ? 'current-week-grid' : `adjacent-week-${week}`} style={{ width, flex: 1 }}
    aria-hidden={!current} accessibilityElementsHidden={!current} importantForAccessibility={current ? 'auto' : 'no-hide-descendants'}>
    <View style={[styles.dateHeader, { width }]}>
      <View style={{ width: gutter }}><Text style={styles.gutterHeading}>节次</Text></View>
      {weekdays.slice(0, dayCount).map((day, index) => <View key={day} accessibilityLabel={`${dates[index] === today ? '今天，' : ''}${day}，${dates[index] ?? '日期未设置'}`} style={[styles.dateCell, { width: columnWidth }, dates[index] === today && styles.today]}>
        <Text style={[styles.dayText, dates[index] === today && styles.todayText]}>{day}</Text>
        <Text style={[styles.dateText, dates[index] === today && styles.todayText]}>{dates[index] ? `${Number(dates[index]!.slice(5, 7))}/${Number(dates[index]!.slice(8, 10))}` : '—'}</Text>
      </View>)}
    </View>
    <ScrollView directionalLockEnabled contentContainerStyle={{ height: rowHeight * periodTimes.length, width }} testID={current ? 'period-grid-scroll' : undefined}>
      {periodTimes.map((entry, i) => <View key={entry.period} pointerEvents="none" style={[styles.gridRow, { top: rowHeight * i, width, height: rowHeight }]}>
        <View style={[styles.timeCell, { width: gutter }]}>
          <Text style={styles.periodNumber}>{entry.period}</Text>
          <Text style={styles.timeText}>{entry.startTime ?? '未配置'}</Text>
          {entry.endTime ? <Text style={styles.timeText}>{entry.endTime}</Text> : null}
        </View>
        {Array.from({ length: dayCount }, (_, day) => <View key={day} style={[styles.gridCell, { width: columnWidth }]} />)}
      </View>)}
      {blocks.map((block) => {
        const course = block.courses[0], color = course.active ? course.color[theme.dark ? 'dark' : 'light'] : { background: theme.inactive, text: theme.inactiveText };
        return <Pressable key={block.key} accessibilityRole="button" accessibilityLabel={`${course.name}，${weekdays[course.weekday - 1]}，第${block.startPeriod}至${block.endPeriod}节，${course.location || '教室未安排'}${block.courses.length > 1 ? `，包含${block.courses.length}门课程` : ''}${course.active ? '' : '，非本周'}`}
          onPress={() => onCourse(block)} style={[styles.courseBlock, { left: gutter + (block.weekday - 1) * columnWidth + 2, top: (block.startPeriod - 1) * rowHeight + 2,
            width: columnWidth - 4, height: (block.endPeriod - block.startPeriod + 1) * rowHeight - 4, backgroundColor: color.background }]}>
          {block.courses.length > 1 ? <View style={[styles.badge, { backgroundColor: color.text }]}><Text style={[styles.badgeText, { color: color.background }]}>{block.courses.length}</Text></View> : null}
          <Text style={[styles.blockName, { color: color.text }]} numberOfLines={block.endPeriod > block.startPeriod ? 4 : 2}>{course.name}</Text>
          <Text style={[styles.blockRoom, { color: color.text }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>{compactLocation(course.location)}</Text>
          {!course.active ? <Text style={[styles.blockRoom, { color: color.text }]}>非本周</Text> : null}
        </Pressable>;
      })}
    </ScrollView>
  </View>;
});

function compactLocation(location: string): string {
  // 窄列优先露出末尾教室号；无编号时保留原地点，完整地点始终在无障碍名称和详情中。
  return /[A-Za-z]?\d{2,5}[A-Za-z]?(?:室)?$/.exec(location.trim())?.[0] ?? (location || '地点未定');
}

function courseClock(course: Course, times: ResolvedTimes): string {
  const start = times.find((entry) => entry.period === course.startPeriod), end = times.find((entry) => entry.period === course.endPeriod);
  if (!start?.startTime || !end?.endTime) return '未配置，请核对学校作息';
  const source = start.source === 'school' && end.source === 'school' ? '教务时间' : '含配置时间，待核对';
  return `${start.startTime}—${end.endTime}（${source}）`;
}

function ActionButton({ label, onPress, theme, disabled = false }: { label: string; onPress: () => void; theme: AppTheme; disabled?: boolean }) {
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled}
    onPress={onPress} style={[styles.action, disabled && styles.disabled]}><Text style={styles.link}>{label}</Text></Pressable>;
}

function TimetableModal({ visible, title, onClose, theme, children }: { visible: boolean; title: string; onClose: () => void; theme: AppTheme; children: ReactNode }) {
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <SafeAreaView style={styles.modalBackdrop}><View style={styles.dialog} accessibilityViewIsModal>
      <View style={styles.dialogHeader}><Text accessibilityRole="header" style={styles.dialogTitle}>{title}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="关闭弹窗" onPress={onClose} style={styles.action}><Text style={styles.link}>关闭</Text></Pressable></View>
      <ScrollView contentContainerStyle={styles.dialogContent} keyboardShouldPersistTaps="handled">{children}</ScrollView>
    </View></SafeAreaView>
  </Modal>;
}
const makeStyles = (theme: AppTheme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background }, pager: { flex: 1 }, toolbar: { paddingHorizontal: 16, paddingTop: 8, gap: 2 },
  headingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }, weekButton: { minHeight: 56, justifyContent: 'center', flex: 1 },
  weekTitle: { fontSize: 25, fontWeight: '700', color: theme.text }, chevron: { fontSize: 18, color: theme.accent }, month: { fontSize: 14, lineHeight: 22, color: theme.muted },
  tools: { flexDirection: 'row', alignItems: 'center', gap: 10 }, settingsLink: { color: theme.accent, fontSize: 14, paddingVertical: 16 },
  action: { minHeight: 48, minWidth: 48, justifyContent: 'center', paddingHorizontal: 4 }, link: { color: theme.accent, fontSize: 15, fontWeight: '600' },
  disabled: { opacity: 0.4 }, semesterButton: { minHeight: 42, flex: 1, justifyContent: 'center' }, semesterText: { color: theme.secondary, fontSize: 14, lineHeight: 21 },
  pagingRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 6 }, source: { color: theme.muted, fontSize: 12, lineHeight: 18 },
  notice: { color: theme.secondary, fontSize: 14, lineHeight: 21, paddingBottom: 4 }, timeSource: { color: theme.muted, fontSize: 12, lineHeight: 18, paddingBottom: 8 },
  setupLink: { color: theme.accent, fontSize: 15, paddingVertical: 12 }, dateHeader: { height: 54, flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.line },
  gutterHeading: { fontSize: 12, color: theme.muted, textAlign: 'center' }, dateCell: { alignItems: 'center', justifyContent: 'center', gap: 4, height: 50, borderRadius: 8 },
  dayText: { color: theme.secondary, fontSize: 13, fontWeight: '600' }, dateText: { color: theme.muted, fontSize: 12 }, today: { backgroundColor: theme.accentSurface }, todayText: { color: theme.accent, fontWeight: '700' },
  gridRow: { position: 'absolute', flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderColor: theme.grid },
  gridCell: { borderLeftWidth: StyleSheet.hairlineWidth, borderColor: theme.grid }, timeCell: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  periodNumber: { color: theme.secondary, fontSize: 13, fontWeight: '600' }, timeText: { color: theme.muted, fontSize: 10, lineHeight: 14 },
  courseBlock: { position: 'absolute', borderRadius: 6, paddingHorizontal: 3, paddingVertical: 6, overflow: 'hidden', gap: 3 },
  blockName: { fontSize: 12, lineHeight: 16, fontWeight: '600' }, blockRoom: { fontSize: 11, lineHeight: 14 },
  badge: { alignSelf: 'flex-end', minWidth: 17, height: 17, borderRadius: 9, justifyContent: 'center', alignItems: 'center', marginTop: -3, marginRight: -1 }, badgeText: { fontSize: 10, fontWeight: '700' },
  modalBackdrop: { flex: 1, justifyContent: 'center', backgroundColor: '#00000088', padding: 20 }, dialog: { backgroundColor: theme.surface, borderRadius: 14, maxHeight: '85%', width: '100%', maxWidth: 520, alignSelf: 'center', overflow: 'hidden' },
  dialogHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 20, paddingVertical: 8, borderBottomWidth: 1, borderColor: theme.line },
  dialogTitle: { flex: 1, color: theme.text, fontSize: 20, fontWeight: '700' }, dialogContent: { padding: 20, gap: 16 }, dialogText: { color: theme.secondary, fontSize: 16, lineHeight: 25 },
  weekChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 }, weekChoice: { width: '21%', minHeight: 48, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  selectedChoice: { backgroundColor: theme.button }, choiceText: { color: theme.text, fontSize: 17 }, selectedChoiceText: { color: theme.buttonText, fontWeight: '700' }, termChoice: { minHeight: 48, justifyContent: 'center' },
  detailCourse: { gap: 8, paddingBottom: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: theme.line }, courseTitle: { color: theme.text, fontSize: 20, fontWeight: '700' }, conflictText: { color: theme.danger, fontSize: 15, lineHeight: 24 },
});
