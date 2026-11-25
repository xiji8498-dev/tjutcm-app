import type { Grade, LevelExam, Semester } from '@/types/edu';

export interface SemesterGradeSummary {
  totalCredits: number;
  gpaCredits: number;
  weightedGpa: number | null;
  courseCount: number;
}

export interface SemesterGradeGroup {
  semester: Semester;
  grades: Grade[];
  summary: SemesterGradeSummary;
}

const roundTwo = (value: number) => Math.round(value * 100) / 100;

function isFailedCourse(score: number | string | null): boolean {
  if (score === null) return false;
  if (typeof score === 'number') return score < 60;
  return /^(不及格|未通过|不通过|缺考|旷考|舞弊|作弊)$/.test(score.trim());
}

/**
 * 计算单学期总学分与学分加权平均绩点：
 * - 平均绩点 = ∑(课程绩点 × 学分) ÷ ∑计入绩点学分（仅统计教务给出数字绩点且学分 > 0 的课程；“通过”类无绩点课程与 0 学分课程不计入平均绩点）。
 * - 总学分 = 本学期已获通过/及格且学分 > 0 的课程学分之和（成绩未发布或不及格不计入已获总学分）。
 */
export function summarizeSemesterGrades(grades: Grade[]): SemesterGradeSummary {
  let totalCredits = 0;
  let gpaCredits = 0;
  let weightedSum = 0;
  for (const grade of grades) {
    const credits = grade.credits;
    if (credits !== null && credits > 0) {
      if (grade.score !== null && !isFailedCourse(grade.score)) {
        totalCredits += credits;
      }
      if (grade.gradePoint !== null) {
        gpaCredits += credits;
        weightedSum += grade.gradePoint * credits;
      }
    }
  }
  return {
    totalCredits: roundTwo(totalCredits),
    gpaCredits: roundTwo(gpaCredits),
    weightedGpa: gpaCredits > 0 ? roundTwo(weightedSum / gpaCredits) : null,
    courseCount: grades.length,
  };
}

export const GPA_FORMULA_EXPLANATION =
  '计算方法：平均绩点 = ∑(课程绩点 × 学分) ÷ ∑计入绩点学分（仅含教务给出数字绩点且学分 > 0 的课程，“通过”类无绩点课程及 0 学分课程不计入平均绩点；总学分统计已通过/及格课程学分之和）。';

export function formatCredits(value: number | null): string {
  if (value === null) return '未提供';
  return Number.isInteger(value) ? String(value) : String(roundTwo(value));
}

export function formatGpa(value: number | null): string {
  return value === null ? '—' : value.toFixed(2);
}

/** 按学期列表顺序组织成绩分组；选择 'all' 时展示全部已缓存学期，选择单学期时展示指定学期。 */
export function buildSemesterGradeGroups(
  semesters: Semester[],
  gradesBySemester: Record<string, Grade[] | undefined>,
  selectedScope: 'all' | string,
): SemesterGradeGroup[] {
  if (selectedScope !== 'all') {
    const target = semesters.find((item) => item.id === selectedScope);
    if (!target) return [];
    const grades = gradesBySemester[target.id] ?? [];
    return [{ semester: target, grades, summary: summarizeSemesterGrades(grades) }];
  }
  const ordered: SemesterGradeGroup[] = [];
  const seen = new Set<string>();
  for (const semester of semesters) {
    const grades = gradesBySemester[semester.id];
    if (!grades) continue;
    seen.add(semester.id);
    ordered.push({ semester, grades, summary: summarizeSemesterGrades(grades) });
  }
  for (const [semesterId, grades] of Object.entries(gradesBySemester)) {
    if (!grades || seen.has(semesterId)) continue;
    ordered.push({
      semester: { id: semesterId, name: semesterId, startDate: null, endDate: null, weekCount: null },
      grades,
      summary: summarizeSemesterGrades(grades),
    });
  }
  return ordered;
}

export function formatLevelExamResult(item: LevelExam): { primary: string; details: string } {
  const primary = item.totalScore ?? item.totalLevel ?? item.writtenScore ?? item.machineScore ?? item.writtenLevel ?? item.machineLevel ?? '未发布';
  const parts: string[] = [];
  if (item.totalScore) parts.push(`总成绩 ${item.totalScore}`);
  if (item.writtenScore) parts.push(`笔试 ${item.writtenScore}`);
  if (item.machineScore && item.machineScore !== '0') parts.push(`机试 ${item.machineScore}`);
  if (item.totalLevel) parts.push(`总评等级 ${item.totalLevel}`);
  if (item.writtenLevel) parts.push(`笔试等级 ${item.writtenLevel}`);
  if (item.machineLevel && item.machineLevel !== item.totalLevel) parts.push(`机试等级 ${item.machineLevel}`);
  return {
    primary,
    details: parts.length ? parts.join(' · ') : '暂无细分项',
  };
}
