import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ActivityIndicator, AppState, FlatList, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Link } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useEdu } from '@/features/edu/EduProvider';
import { resolvePeriodTimes } from '@/config/periodTimes';
import { useAppTheme, type AppTheme } from '@/theme/useAppTheme';
import { datesForWeek, schoolToday, semesterCalendar } from './calendar';
import { courseBlocks, coursesForWeek, type CourseBlock } from './courses';
import type { Course } from '@/types/edu';

const weekdays = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const EMPTY: Course[] = [];
const GUTTER = 42, ROW_HEIGHT = 55, OUTER_MARGIN = 6, COLUMN_GAP = 6, CARD_PAD_X = 2, SECTION_PAD_Y = 4, SECTION_GAP = 8;

interface PeriodSection { key: string; startPeriod: number; endPeriod: number; top: number; height: number }

function buildSections(totalPeriods: number, rowHeight: number): PeriodSection[] {
  const ranges: [string, number, number][] = [
    ['morning', 1, Math.min(4, totalPeriods)],
    ['afternoon', 5, Math.min(8, totalPeriods)],
    ['evening', 9, totalPeriods],
  ];
  const sections: PeriodSection[] = [];
  let cursor = 0;
  for (const [key, start, end] of ranges) {
    if (start > totalPeriods || start > end) continue;
    const height = (end - start + 1) * rowHeight + SECTION_PAD_Y * 2;
    sections.push({ key, startPeriod: start, endPeriod: end, top: cursor, height });
    cursor += height + SECTION_GAP;
  }
  return sections;
}

function periodBounds(period: number, sections: PeriodSection[], rowHeight: number) {
  const section = sections.find((item) => period >= item.startPeriod && period <= item.endPeriod) ?? sections[sections.length - 1];
  const top = section.top + SECTION_PAD_Y + (period - section.startPeriod) * rowHeight;
  return { top, bottom: top + rowHeight };
}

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
  const { width: windowWidth, fontScale } = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState(0);
  const width = measuredWidth || windowWidth;
  const gutter = Math.round(GUTTER * Math.max(1, Math.min(fontScale, 1.35)));
  const list = useRef<FlatList<number>>(null);
  const attemptedDemo = useRef(false);
  const weeks = useMemo(() => Array.from({ length: calendar.weekLimit }, (_, i) => i + 1), [calendar.weekLimit]);
  const periodTimes = useMemo(() => resolvePeriodTimes(semester?.periodTimes, Math.max(0, ...courses.map((course) => course.endPeriod))), [semester?.periodTimes, courses]);
  const activeCourses = courses.filter((course) => course.weeks.includes(week));

  useEffect(() => {
    if (state.isMock && state.semesterId && storedCourses === undefined && !state.syncing && !attemptedDemo.current) {
      attemptedDemo.current = true; void state.sync();
    }
  }, [state, storedCourses]);

  function goToWeek(value: number) {
    const next = Math.max(1, Math.min(calendar.weekLimit, value));
    // 直接跳到远周时重建初始窗口，避免旧窗口先被清空、产生瞬态 x=0 回调。
    setWeek(next); setPagerEpoch((current) => current + 1);
    setPicker(null); setDetail(null);
  }

  const info = calendar.phase === 'unknown' ? '开学日期未提供，请到“我的”设置后查看准确日期。'
    : calendar.phase === 'before' ? `学期尚未开始，开学日期为 ${state.settings.startDate}。`
      : calendar.phase === 'after' ? '本学期已结束；当前显示的是学期内的课程安排。' : '';
  const syncFeedback = state.message && state.message !== '同步完成' ? state.message : '';
  const empty = storedCourses === undefined ? '还没同步课表，请连接校园网或学校 VPN 后同步。'
    : courses.length === 0 ? '本学期课表为空。'
      : activeCourses.length === 0 ? `第 ${week} 周没有排课，可能为假期或尚未安排课程。`
        : !state.settings.showWeekends && !activeCourses.some((course) => course.weekday <= 5) ? '本周课程均在周末；当前设置已隐藏周末。' : '';
  const hasBanner = Boolean(info || syncFeedback || empty || calendar.phase === 'unknown');

  return <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
    <View style={styles.topBar}>
      <View style={styles.topLeft}>
        <Pressable accessibilityRole="button" accessibilityLabel="刷新课表" disabled={state.syncing}
          accessibilityState={{ disabled: state.syncing, busy: state.syncing }} onPress={() => { void state.sync(); }} style={styles.updateButton}>
          <Text style={styles.updateTitle}>更新</Text>
          {state.syncing ? <ActivityIndicator size="small" color={theme.todayAccent} /> : null}
        </Pressable>
        {state.isMock ? <View style={styles.demoTag}><Text style={styles.demoTagText}>演示数据</Text></View> : null}
      </View>
      <View style={styles.topRight}>
        <Pressable accessibilityRole="button" accessibilityLabel="选择课表学期" disabled={!state.semesters.length}
          accessibilityState={{ disabled: !state.semesters.length }} onPress={() => setPicker('semester')}
          style={[styles.iconButton, !state.semesters.length && styles.disabled]}>
          {Platform.OS === 'web'
            ? <Text style={styles.webIcon}>◷</Text>
            : <SymbolView name={{ ios: 'clock.arrow.circlepath', android: 'schedule', web: 'schedule' }} tintColor={theme.text} size={21} />}
        </Pressable>
        <Link href="/profile" accessibilityLabel="课表设置" style={styles.settingsLink}>
          {Platform.OS === 'web'
            ? <Text style={styles.webIcon}>⚙</Text>
            : <SymbolView name={{ ios: 'slider.horizontal.3', android: 'tune', web: 'tune' }} tintColor={theme.text} size={21} />}
        </Link>
      </View>
    </View>

    {hasBanner ? <View style={styles.bannerCard}>
      {info ? <Text accessibilityRole="status" style={styles.notice}>{info}</Text> : null}
      {calendar.phase === 'unknown' ? <Link href="/profile" style={styles.setupLink}>设置开学日期</Link> : null}
      {syncFeedback ? <Text accessibilityRole="status" style={styles.notice}>{syncFeedback}</Text> : null}
      {empty ? <Text accessibilityRole="status" style={styles.notice}>{empty}</Text> : null}
    </View> : null}

    <View style={styles.pager} testID="week-pager-container" onLayout={(event) => setMeasuredWidth(event.nativeEvent.layout.width)}>
      <Pressable accessibilityRole="button" accessibilityLabel="选择周数" onPress={() => setPicker('week')}
        style={[styles.weekCardFloating, { left: OUTER_MARGIN, width: gutter }]}>
        <Text style={styles.weekCornerTop}>第</Text>
        <Text accessibilityRole="header" accessibilityLabel={`第 ${week} 周`} style={styles.weekNumber}>{week}</Text>
        <Text style={styles.weekCornerBottom}>周</Text>
      </Pressable>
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

    <View style={styles.bottomWeekBar}>
      <WeekNavButton label="上一周" accessibilityLabel="上一周" onPress={() => goToWeek(week - 1)} disabled={week === 1} theme={theme} />
      <WeekNavButton label="本周" accessibilityLabel="回到本周" onPress={() => goToWeek(calendar.targetWeek)} theme={theme} />
      <WeekNavButton label="下一周" accessibilityLabel="下一周" onPress={() => goToWeek(week + 1)} disabled={week === calendar.weekLimit} theme={theme} />
    </View>

    <TimetableModal visible={picker === 'week'} title="选择周数" onClose={() => setPicker(null)} theme={theme}>
      {!calendar.knownEnd ? <Text style={styles.modalNotice}>学期总周数尚未提供；以下周数用于浏览，不代表学校校历。</Text> : null}
      <View style={styles.weekChoices}>{weeks.map((value) => <Pressable key={value} accessibilityRole="button" accessibilityLabel={`第${value}周`}
        accessibilityState={{ selected: week === value }} onPress={() => goToWeek(value)} style={[styles.weekChoice, week === value && styles.selectedChoice]}>
        <Text style={[styles.choiceText, week === value && styles.selectedChoiceText]}>{value}</Text>
      </Pressable>)}</View>
    </TimetableModal>

    <TimetableModal visible={picker === 'semester'} title="选择学期" onClose={() => setPicker(null)} theme={theme}>
      {state.semesters.map((entry) => <Pressable key={entry.id} accessibilityRole="button" accessibilityLabel={`选择课表学期：${entry.name}`}
        accessibilityState={{ selected: entry.id === state.semesterId }}
        onPress={() => { state.setSemesterId(entry.id); setPicker(null); }} style={styles.termChoice}>
        <Text style={[styles.dialogText, entry.id === state.semesterId && styles.selectedTermText]}>{entry.name}</Text>
      </Pressable>)}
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
  const scale = Math.max(1, Math.min(fontScale, 1.35));
  const rowHeight = Math.round(ROW_HEIGHT * Math.max(1, fontScale));
  const gutter = Math.round(GUTTER * scale);
  const visibleCourses = useMemo(() => coursesForWeek(courses, week, showOtherWeeks, showWeekends), [courses, week, showOtherWeeks, showWeekends]);
  const blocks = useMemo(() => courseBlocks(visibleCourses, week), [visibleCourses, week]);
  const sections = useMemo(() => buildSections(periodTimes.length, rowHeight), [periodTimes.length, rowHeight]);
  const totalHeight = sections.length > 0 ? sections[sections.length - 1].top + sections[sections.length - 1].height + 4 : 0;
  const dates = datesForWeek(startDate, week);
  const dayCount = showWeekends ? 7 : 5;
  const innerWidth = Math.max(200, width - OUTER_MARGIN * 2);
  const rightCardLeft = OUTER_MARGIN + gutter + COLUMN_GAP;
  const rightCardWidth = Math.max(140, innerWidth - gutter - COLUMN_GAP);
  const columnWidth = (rightCardWidth - CARD_PAD_X * 2) / dayCount;

  return <View testID={current ? 'current-week-grid' : `adjacent-week-${week}`} style={{ width, flex: 1 }}
    aria-hidden={!current} accessibilityElementsHidden={!current} importantForAccessibility={current ? 'auto' : 'no-hide-descendants'}>
    <View style={[styles.headerRow, { paddingHorizontal: OUTER_MARGIN, gap: COLUMN_GAP }]}>
      <View style={{ width: gutter, minHeight: 54 }} pointerEvents="none" />
      <View style={[styles.daysCard, { width: rightCardWidth, paddingHorizontal: CARD_PAD_X }]}>
        {weekdays.slice(0, dayCount).map((day, index) => {
          const date = dates[index];
          const isToday = date !== null && date === today;
          const dateLabel = !date ? '—' : isToday ? '今天' : date.slice(5);
          return <View key={day} accessibilityLabel={`${isToday ? '今天，' : ''}${day}，${date ?? '日期未设置'}`} style={[styles.dateCell, { width: columnWidth }]}>
            <Text style={[styles.dayText, isToday && styles.todayText]}>{day}</Text>
            <Text style={[styles.dateText, isToday && styles.todaySubText]}>{dateLabel}</Text>
          </View>;
        })}
      </View>
    </View>

    <ScrollView directionalLockEnabled showsVerticalScrollIndicator={false} contentContainerStyle={{ height: totalHeight, width }} testID={current ? 'period-grid-scroll' : undefined}>
      {sections.map((section) => <View key={section.key} pointerEvents="none" style={{ position: 'absolute', top: section.top, left: 0, right: 0, height: section.height }}>
        <View style={[styles.periodCard, { left: OUTER_MARGIN, width: gutter, height: section.height }]}>
          {periodTimes.slice(section.startPeriod - 1, section.endPeriod).map((entry) => <View key={entry.period} style={[styles.timeCell, { height: rowHeight }]}>
            <Text style={styles.periodNumber}>{entry.period}</Text>
            <Text style={styles.timeText}>{entry.startTime ?? '未配置'}</Text>
            {entry.endTime ? <Text style={styles.timeText}>{entry.endTime}</Text> : null}
          </View>)}
        </View>
        <View style={[styles.courseCanvasCard, { left: rightCardLeft, width: rightCardWidth, height: section.height }]} />
      </View>)}

      {blocks.map((block) => {
        const course = block.courses[0];
        const color = course.active ? course.color[theme.dark ? 'dark' : 'light'] : { background: theme.inactive, text: theme.inactiveText };
        const startBound = periodBounds(block.startPeriod, sections, rowHeight);
        const endBound = periodBounds(block.endPeriod, sections, rowHeight);
        const span = block.endPeriod - block.startPeriod + 1;
        const nameLines = span >= 3 ? 4 : span === 2 ? 3 : 1;
        const roomLines = span >= 2 ? 3 : 1;

        return <Pressable key={block.key} accessibilityRole="button"
          accessibilityLabel={`${course.name}，${weekdays[course.weekday - 1]}，第${block.startPeriod}至${block.endPeriod}节，${course.location || '教室未安排'}${block.courses.length > 1 ? `，包含${block.courses.length}门课程` : ''}${course.active ? '' : '，非本周'}`}
          onPress={() => onCourse(block)}
          style={[styles.courseBlock, {
            left: rightCardLeft + CARD_PAD_X + (block.weekday - 1) * columnWidth + 2,
            top: startBound.top + 2,
            width: columnWidth - 4,
            height: endBound.bottom - startBound.top - 4,
            backgroundColor: color.background,
          }]}>
          {block.courses.length > 1 ? <View style={[styles.badge, { backgroundColor: color.text }]}><Text style={[styles.badgeText, { color: color.background }]}>{block.courses.length}</Text></View> : null}
          <View style={styles.courseBlockBody}>
            <Text style={[styles.blockName, { color: color.text }]} numberOfLines={nameLines}>{course.name}</Text>
            {course.teacher && span >= 2 ? <Text style={[styles.blockMeta, { color: color.text }]} numberOfLines={1}>{course.teacher}</Text> : null}
            {course.location ? <Text style={[styles.blockMeta, { color: color.text }]} numberOfLines={roomLines}>{course.location}</Text> : null}
            {!course.active ? <Text style={[styles.blockTag, { color: color.text }]} numberOfLines={1}>非本周</Text> : null}
          </View>
        </Pressable>;
      })}
    </ScrollView>
  </View>;
});

function courseClock(course: Course, times: ResolvedTimes): string {
  const start = times.find((entry) => entry.period === course.startPeriod), end = times.find((entry) => entry.period === course.endPeriod);
  if (!start?.startTime || !end?.endTime) return '未配置，请核对学校作息';
  const source = start.source === 'school' && end.source === 'school' ? '教务时间' : '作息时间';
  return `${start.startTime}—${end.endTime}（${source}）`;
}

function WeekNavButton({ label, accessibilityLabel, onPress, theme, disabled = false }: {
  label: string; accessibilityLabel: string; onPress: () => void; theme: AppTheme; disabled?: boolean;
}) {
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={{ disabled }} disabled={disabled}
    onPress={onPress} style={[styles.bottomWeekBtn, disabled && styles.disabled]}>
    <Text style={styles.bottomWeekBtnText}>{label}</Text>
  </Pressable>;
}

function TimetableModal({ visible, title, onClose, theme, children }: { visible: boolean; title: string; onClose: () => void; theme: AppTheme; children: ReactNode }) {
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <SafeAreaView style={styles.modalBackdrop}><View style={styles.dialog} accessibilityViewIsModal>
      <View style={styles.dialogHeader}><Text accessibilityRole="header" style={styles.dialogTitle}>{title}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="关闭弹窗" onPress={onClose} style={styles.modalClose}><Text style={styles.link}>关闭</Text></Pressable></View>
      <ScrollView contentContainerStyle={styles.dialogContent} keyboardShouldPersistTaps="handled">{children}</ScrollView>
    </View></SafeAreaView>
  </Modal>;
}

const makeStyles = (theme: AppTheme) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.timetableBg },
  topBar: {
    minHeight: 46, paddingHorizontal: 14, paddingVertical: 4, backgroundColor: theme.surface,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  topLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  updateButton: { minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 6, paddingRight: 8 },
  updateTitle: { fontSize: 20, fontWeight: '700', color: theme.text },
  demoTag: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, backgroundColor: theme.accentSurface },
  demoTagText: { fontSize: 11, fontWeight: '600', color: theme.accent },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  iconButton: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  settingsLink: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center', textAlign: 'center', lineHeight: 38 },
  webIcon: { fontSize: 19, color: theme.text },
  bannerCard: {
    marginHorizontal: OUTER_MARGIN, marginTop: 6, paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 10, backgroundColor: theme.surface, gap: 2,
  },
  notice: { color: theme.secondary, fontSize: 13, lineHeight: 19 },
  setupLink: { color: theme.todayAccent, fontSize: 13, fontWeight: '600', paddingVertical: 4 },
  pager: { flex: 1, position: 'relative' },
  weekCardFloating: {
    position: 'absolute', top: 6, minHeight: 54, zIndex: 5,
    borderRadius: 10, backgroundColor: theme.surface,
    paddingHorizontal: 5, paddingVertical: 4, justifyContent: 'space-between',
  },
  headerRow: { flexDirection: 'row', alignItems: 'stretch', paddingTop: 6, paddingBottom: 6 },
  weekCornerTop: { fontSize: 10, lineHeight: 12, color: theme.secondary, alignSelf: 'flex-start' },
  weekNumber: { fontSize: 17, lineHeight: 20, fontWeight: '700', color: theme.text, textAlign: 'center' },
  weekCornerBottom: { fontSize: 10, lineHeight: 12, color: theme.secondary, alignSelf: 'flex-end' },
  daysCard: {
    minHeight: 54, borderRadius: 10, backgroundColor: theme.surface,
    flexDirection: 'row', alignItems: 'center',
  },
  dateCell: { alignItems: 'center', justifyContent: 'center', gap: 4, paddingVertical: 6 },
  dayText: { color: theme.text, fontSize: 14, fontWeight: '600' },
  dateText: { color: theme.secondary, fontSize: 11 },
  todayText: { color: theme.todayAccent, fontWeight: '700' },
  todaySubText: { color: theme.todayAccent, fontSize: 11.5, fontWeight: '600' },
  periodCard: {
    position: 'absolute', top: 0, borderRadius: 10, backgroundColor: theme.surface,
    paddingVertical: SECTION_PAD_Y, alignItems: 'center',
  },
  courseCanvasCard: {
    position: 'absolute', top: 0, borderRadius: 10, backgroundColor: theme.surface,
  },
  timeCell: { width: '100%', alignItems: 'center', justifyContent: 'center', gap: 1 },
  periodNumber: { color: theme.secondary, fontSize: 13, fontWeight: '500', fontStyle: 'italic', marginBottom: 1 },
  timeText: { color: theme.muted, fontSize: 9.5, lineHeight: 11.5 },
  courseBlock: {
    position: 'absolute', borderRadius: 9, paddingHorizontal: 3.5, paddingVertical: 4,
    overflow: 'hidden', justifyContent: 'center',
  },
  courseBlockBody: { gap: 2, justifyContent: 'center' },
  blockName: { fontSize: 11.5, lineHeight: 14.5, fontWeight: '600', marginBottom: 1 },
  blockMeta: { fontSize: 9.5, lineHeight: 12 },
  blockTag: { fontSize: 9, lineHeight: 11, fontWeight: '600', marginTop: 1 },
  badge: {
    position: 'absolute', top: 3, right: 3, minWidth: 15, height: 15, borderRadius: 8,
    paddingHorizontal: 3, justifyContent: 'center', alignItems: 'center', zIndex: 2,
  },
  badgeText: { fontSize: 9.5, fontWeight: '700' },
  bottomWeekBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: OUTER_MARGIN + 2, paddingTop: 6, paddingBottom: 8,
  },
  bottomWeekBtn: {
    flex: 1, minHeight: 38, borderRadius: 9, backgroundColor: theme.surface,
    alignItems: 'center', justifyContent: 'center',
  },
  bottomWeekBtnText: { color: theme.text, fontSize: 14, fontWeight: '500' },
  disabled: { opacity: 0.4 },
  modalBackdrop: { flex: 1, justifyContent: 'center', backgroundColor: '#00000088', padding: 20 },
  dialog: { backgroundColor: theme.surface, borderRadius: 14, maxHeight: '85%', width: '100%', maxWidth: 520, alignSelf: 'center', overflow: 'hidden' },
  dialogHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 20, paddingVertical: 8, borderBottomWidth: 1, borderColor: theme.line },
  dialogTitle: { flex: 1, color: theme.text, fontSize: 20, fontWeight: '700' },
  modalClose: { minHeight: 44, minWidth: 44, justifyContent: 'center', alignItems: 'flex-end' },
  link: { color: theme.todayAccent, fontSize: 15, fontWeight: '600' },
  dialogContent: { padding: 20, gap: 16 },
  dialogText: { color: theme.secondary, fontSize: 16, lineHeight: 25 },
  selectedTermText: { color: theme.todayAccent, fontWeight: '700' },
  modalNotice: { color: theme.secondary, fontSize: 14, lineHeight: 21 },
  weekChoices: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  weekChoice: { width: '21%', minHeight: 48, backgroundColor: theme.timetableBg, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  selectedChoice: { backgroundColor: theme.todayAccent },
  choiceText: { color: theme.text, fontSize: 17 },
  selectedChoiceText: { color: '#FFFFFF', fontWeight: '700' },
  termChoice: { minHeight: 48, justifyContent: 'center' },
  detailCourse: { gap: 8, paddingBottom: 16, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: theme.line },
  courseTitle: { color: theme.text, fontSize: 20, fontWeight: '700' },
  conflictText: { color: theme.danger, fontSize: 15, lineHeight: 24 },
});
