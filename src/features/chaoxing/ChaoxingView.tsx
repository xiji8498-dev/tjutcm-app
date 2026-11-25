import { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Link } from 'expo-router';
import { maskChaoxingPhone } from '@/clients/chaoxing/crypto';
import {
  examStatusLabel,
  formatHomeworkUrgencyNote,
  homeworkStatusLabel,
  isHomeworkDueSoon,
  isHomeworkOverdueUnsubmitted,
  sortChaoxingExams,
  sortChaoxingHomework,
} from './sorting';
import { useAppTheme, type AppTheme } from '@/theme/useAppTheme';
import type { ChaoxingCacheData, ChaoxingExam, ChaoxingHomework } from '@/types/chaoxing';

export interface ChaoxingViewProps {
  chaoxingPhone: string | null;
  data: ChaoxingCacheData | null;
  syncing: boolean;
  message: string;
  isMock?: boolean;
  nowMs?: number;
  onRefresh: () => void;
}

function formatSyncTimestamp(iso: string | null | undefined): string {
  if (!iso) return '尚未同步';
  const parsed = Date.parse(iso);
  if (!Number.isFinite(parsed)) return '尚未同步';
  return new Date(parsed).toLocaleString();
}

function formatExamTimeRange(exam: ChaoxingExam): string {
  if (exam.startTime && exam.endTime) {
    return `${exam.startTime} 至 ${exam.endTime}`;
  }
  if (exam.timeText) return exam.timeText;
  if (exam.startTime) return `开始：${exam.startTime}`;
  if (exam.endTime) return `截止：${exam.endTime}`;
  return '时间未公布';
}

export function ChaoxingView({
  chaoxingPhone,
  data,
  syncing,
  message,
  isMock = false,
  nowMs,
  onRefresh,
}: ChaoxingViewProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const sortedHomework = useMemo(
    () => sortChaoxingHomework(data?.homework ?? [], nowMs),
    [data?.homework, nowMs],
  );
  const sortedExams = useMemo(
    () => sortChaoxingExams(data?.exams ?? []),
    [data?.exams],
  );

  if (!chaoxingPhone) {
    return (
      <View style={styles.emptyScreen}>
        <Text accessibilityRole="header" style={styles.pageTitle}>
          学习通
        </Text>
        <View style={styles.unboundCard}>
          <Text style={styles.unboundTitle}>还未绑定学习通账号</Text>
          <Text style={styles.unboundDesc}>
            绑定后可在公网环境下查看各门课程的作业截止时间与考试安排（仅只读查看，不提供签到、答题或刷课）。
          </Text>
          <Link href="/profile" style={styles.bindLinkButton}>
            去绑定
          </Link>
        </View>
      </View>
    );
  }

  const maskedAccount = maskChaoxingPhone(chaoxingPhone);
  const lastSyncLabel = formatSyncTimestamp(data?.lastSyncAt);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={syncing}
          onRefresh={onRefresh}
          tintColor={theme.accent}
        />
      }
    >
      <View style={styles.headerCard}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerMeta}>
            <Text accessibilityRole="header" style={styles.pageTitle}>
              学习通
            </Text>
            <Text style={styles.metaText}>
              账号：{maskedAccount}
              {isMock ? ' · 演示数据' : ''}
            </Text>
            <Text style={styles.metaSubText}>上次更新时间：{lastSyncLabel}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="刷新学习通"
            disabled={syncing}
            accessibilityState={{ busy: syncing, disabled: syncing }}
            onPress={onRefresh}
            style={[styles.refreshButton, syncing && styles.disabled]}
          >
            {syncing ? (
              <ActivityIndicator size="small" color={theme.buttonText} />
            ) : (
              <Text style={styles.refreshButtonText}>刷新</Text>
            )}
          </Pressable>
        </View>
        <Text style={styles.readonlyHint}>
          下拉可手动刷新（自动同步间隔 30 分钟）；仅只读展示，不支持提交、签到或答题。
        </Text>
      </View>

      {message ? (
        <View accessibilityRole="alert" style={styles.banner}>
          <Text style={styles.bannerText}>{message}</Text>
        </View>
      ) : null}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            作业
          </Text>
          <Text style={styles.sectionCount}>{sortedHomework.length} 项</Text>
        </View>

        {!data && syncing ? (
          <View style={styles.placeholderBox}>
            <ActivityIndicator color={theme.accent} />
            <Text style={styles.placeholderText}>正在读取课程与作业列表…</Text>
          </View>
        ) : sortedHomework.length === 0 ? (
          <View style={styles.placeholderBox}>
            <Text style={styles.placeholderText}>
              {data ? '当前课程暂无待展示的作业。' : '下拉或点击右上角“刷新”同步学习通作业。'}
            </Text>
          </View>
        ) : (
          sortedHomework.map((item: ChaoxingHomework) => {
            const dueSoon = isHomeworkDueSoon(item, nowMs);
            const overdueUnsubmitted = isHomeworkOverdueUnsubmitted(item, nowMs);
            const urgencyNote = formatHomeworkUrgencyNote(item, nowMs);
            const statusText = homeworkStatusLabel(item.status);

            return (
              <View
                key={item.id}
                testID={dueSoon ? `chaoxing-hw-urgent-${item.id}` : `chaoxing-hw-${item.id}`}
                accessibilityLabel={`${item.courseName}，${item.title}，状态：${statusText}${dueSoon ? '，快到期' : ''}`}
                style={[styles.itemCard, dueSoon && styles.urgentCard]}
              >
                <View style={styles.cardTopRow}>
                  <Text style={styles.courseTag} numberOfLines={1}>
                    {item.courseName}
                  </Text>
                  <View style={styles.badgeRow}>
                    {dueSoon ? (
                      <View style={styles.urgentBadge}>
                        <Text style={styles.urgentBadgeText}>快到期</Text>
                      </View>
                    ) : null}
                    <View
                      style={[
                        styles.statusBadge,
                        item.status === 'unsubmitted'
                          ? dueSoon
                            ? styles.statusDangerBadge
                            : styles.statusPendingBadge
                          : styles.statusDoneBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          item.status === 'unsubmitted'
                            ? dueSoon
                              ? styles.statusDangerText
                              : styles.statusPendingText
                            : styles.statusDoneText,
                        ]}
                      >
                        {statusText}
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={[styles.itemTitle, dueSoon && styles.urgentTitle]}>
                  {item.title}
                </Text>

                <View style={styles.cardFooter}>
                  <Text style={[styles.timeText, dueSoon && styles.urgentTimeText]}>
                    截止时间：{item.deadline ?? '未设置截止时间'}
                  </Text>
                  {urgencyNote ? (
                    <Text
                      style={[
                        styles.urgencyText,
                        (dueSoon || overdueUnsubmitted) && styles.urgentTimeText,
                      ]}
                    >
                      {urgencyNote}
                    </Text>
                  ) : null}
                </View>
              </View>
            );
          })
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>
            考试
          </Text>
          <Text style={styles.sectionCount}>{sortedExams.length} 项</Text>
        </View>

        {!data && syncing ? (
          <View style={styles.placeholderBox}>
            <Text style={styles.placeholderText}>正在读取考试安排…</Text>
          </View>
        ) : sortedExams.length === 0 ? (
          <View style={styles.placeholderBox}>
            <Text style={styles.placeholderText}>
              {data ? '当前课程暂无在线考试安排。' : '同步后将在此展示学习通考试。'}
            </Text>
          </View>
        ) : (
          sortedExams.map((exam: ChaoxingExam) => {
            const statusText = examStatusLabel(exam);
            const activeExam = exam.status === 'in_progress' || exam.status === 'upcoming' || exam.status === 'pending';
            return (
              <View
                key={exam.id}
                accessibilityLabel={`${exam.courseName}，${exam.title}，状态：${statusText}`}
                style={styles.itemCard}
              >
                <View style={styles.cardTopRow}>
                  <Text style={styles.courseTag} numberOfLines={1}>
                    {exam.courseName}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      activeExam ? styles.statusPendingBadge : styles.statusDoneBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        activeExam ? styles.statusPendingText : styles.statusDoneText,
                      ]}
                    >
                      {statusText}
                    </Text>
                  </View>
                </View>

                <Text style={styles.itemTitle}>{exam.title}</Text>

                <Text style={styles.timeText}>
                  考试时间：{formatExamTimeRange(exam)}
                </Text>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const makeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      padding: 16,
      paddingBottom: 40,
      gap: 18,
    },
    emptyScreen: {
      flex: 1,
      backgroundColor: theme.background,
      padding: 24,
      gap: 16,
    },
    pageTitle: {
      color: theme.text,
      fontSize: 26,
      fontWeight: '700',
    },
    unboundCard: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.line,
      padding: 20,
      gap: 12,
    },
    unboundTitle: {
      color: theme.text,
      fontSize: 18,
      fontWeight: '600',
    },
    unboundDesc: {
      color: theme.secondary,
      fontSize: 15,
      lineHeight: 22,
    },
    bindLinkButton: {
      alignSelf: 'flex-start',
      backgroundColor: theme.button,
      color: theme.buttonText,
      fontSize: 16,
      fontWeight: '600',
      paddingHorizontal: 18,
      paddingVertical: 11,
      borderRadius: 8,
      overflow: 'hidden',
      marginTop: 4,
    },
    headerCard: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.line,
      padding: 16,
      gap: 10,
    },
    headerTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: 12,
    },
    headerMeta: {
      flex: 1,
      gap: 4,
    },
    metaText: {
      color: theme.secondary,
      fontSize: 14,
    },
    metaSubText: {
      color: theme.muted,
      fontSize: 13,
    },
    readonlyHint: {
      color: theme.muted,
      fontSize: 12,
      lineHeight: 18,
    },
    refreshButton: {
      minWidth: 68,
      minHeight: 40,
      paddingHorizontal: 14,
      borderRadius: 8,
      backgroundColor: theme.button,
      alignItems: 'center',
      justifyContent: 'center',
    },
    refreshButtonText: {
      color: theme.buttonText,
      fontSize: 15,
      fontWeight: '600',
    },
    disabled: {
      opacity: 0.5,
    },
    banner: {
      backgroundColor: theme.surface,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.danger,
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    bannerText: {
      color: theme.danger,
      fontSize: 14,
      lineHeight: 20,
    },
    section: {
      gap: 10,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      paddingHorizontal: 2,
    },
    sectionTitle: {
      color: theme.text,
      fontSize: 20,
      fontWeight: '700',
    },
    sectionCount: {
      color: theme.muted,
      fontSize: 13,
    },
    placeholderBox: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.line,
      padding: 20,
      alignItems: 'center',
      gap: 8,
    },
    placeholderText: {
      color: theme.muted,
      fontSize: 15,
      lineHeight: 22,
      textAlign: 'center',
    },
    itemCard: {
      backgroundColor: theme.surface,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.line,
      padding: 14,
      gap: 8,
    },
    urgentCard: {
      borderColor: theme.danger,
      borderWidth: 1.5,
      backgroundColor: theme.dark ? '#341A1D' : '#FFF5F5',
    },
    cardTopRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 8,
    },
    courseTag: {
      flex: 1,
      color: theme.accent,
      fontSize: 13,
      fontWeight: '600',
    },
    badgeRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    urgentBadge: {
      backgroundColor: theme.danger,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    urgentBadgeText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '700',
    },
    statusBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    statusDangerBadge: {
      backgroundColor: theme.dark ? '#4F1D22' : '#FFE3E3',
    },
    statusPendingBadge: {
      backgroundColor: theme.dark ? '#1E3452' : '#E8F0FE',
    },
    statusDoneBadge: {
      backgroundColor: theme.dark ? '#252B36' : '#EEF1F5',
    },
    statusBadgeText: {
      fontSize: 12,
      fontWeight: '600',
    },
    statusDangerText: {
      color: theme.danger,
    },
    statusPendingText: {
      color: theme.accent,
    },
    statusDoneText: {
      color: theme.muted,
    },
    itemTitle: {
      color: theme.text,
      fontSize: 16,
      fontWeight: '600',
      lineHeight: 22,
    },
    urgentTitle: {
      color: theme.danger,
    },
    cardFooter: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: 6,
    },
    timeText: {
      color: theme.secondary,
      fontSize: 13,
      lineHeight: 19,
    },
    urgencyText: {
      color: theme.muted,
      fontSize: 13,
      fontWeight: '600',
    },
    urgentTimeText: {
      color: theme.danger,
      fontWeight: '700',
    },
  });
