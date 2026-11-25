import type { AcademicSnapshot } from '@/types/edu';

/** 完全虚构的演示数据，不代表学校实际教学安排、教师或成绩。 */
const allWeeks = Array.from({ length: 18 }, (_, index) => index + 1);

export const demoData: AcademicSnapshot = {
  semester: {
    id: 'demo-2026-autumn',
    name: '2026—2027 学年第一学期（演示）',
    startDate: '2026-09-07',
    endDate: '2027-01-24',
    weekCount: 20,
  },
  courses: [
    {
      id: 'course-1', semesterId: 'demo-2026-autumn', name: '中医基础理论',
      teacher: '演示教师甲', location: '演示教学楼 A101', weekday: 1,
      startPeriod: 1, endPeriod: 2, weeks: [...allWeeks],
    },
    {
      id: 'course-2', semesterId: 'demo-2026-autumn', name: '医古文',
      teacher: '演示教师乙', location: '演示教学楼 A203', weekday: 1,
      startPeriod: 5, endPeriod: 6, weeks: [...allWeeks],
    },
    {
      id: 'course-3', semesterId: 'demo-2026-autumn', name: '系统解剖学',
      teacher: '演示教师丙', location: '演示实验楼 B102', weekday: 2,
      startPeriod: 3, endPeriod: 4, weeks: [...allWeeks],
    },
    {
      id: 'course-4', semesterId: 'demo-2026-autumn', name: '大学英语',
      teacher: '演示教师丁', location: '演示教学楼 A302', weekday: 3,
      startPeriod: 1, endPeriod: 2, weeks: [...allWeeks],
    },
    {
      id: 'course-5', semesterId: 'demo-2026-autumn', name: '中药学',
      teacher: '演示教师戊', location: '演示教学楼 A105', weekday: 4,
      startPeriod: 5, endPeriod: 6, weeks: [...allWeeks],
    },
    {
      id: 'course-6', semesterId: 'demo-2026-autumn', name: '体育',
      teacher: '演示教师己', location: '演示体育馆', weekday: 5,
      startPeriod: 7, endPeriod: 8, weeks: allWeeks.filter((week) => week % 2 === 1),
    },
    {
      id: 'course-7', semesterId: 'demo-2026-autumn', name: '针灸学（冲突演示）',
      teacher: '演示教师庚', location: '演示教学楼 A106', weekday: 1,
      startPeriod: 2, endPeriod: 3, weeks: [...allWeeks],
    },
    {
      id: 'course-8', semesterId: 'demo-2026-autumn', name: '实验课（晚课演示）',
      teacher: '演示教师辛', location: '演示实验楼 B301', weekday: 6,
      startPeriod: 9, endPeriod: 11, weeks: allWeeks.filter((week) => week % 2 === 0),
    },
  ],
  exams: [
    {
      id: 'exam-1', semesterId: 'demo-2026-autumn', courseName: '中医基础理论',
      date: '2027-01-11', startTime: '09:00', endTime: '11:00',
      location: '演示教学楼 A101', seat: '12',
    },
    {
      id: 'exam-2', semesterId: 'demo-2026-autumn', courseName: '系统解剖学',
      date: '2027-01-13', startTime: '14:00', endTime: '16:00',
      location: '演示教学楼 A203', seat: '08',
    },
    {
      id: 'exam-3', semesterId: 'demo-2026-autumn', courseName: '大学英语',
      date: '2027-01-15', startTime: '09:00', endTime: '11:00',
      location: '演示教学楼 A302', seat: null,
    },
  ],
  grades: [
    { id: 'grade-1', semesterId: 'demo-2026-autumn', courseName: '中医基础理论', credits: 4, score: 88, gradePoint: 3.8 },
    { id: 'grade-2', semesterId: 'demo-2026-autumn', courseName: '医古文', credits: 2, score: 91, gradePoint: 4.0 },
    { id: 'grade-3', semesterId: 'demo-2026-autumn', courseName: '系统解剖学', credits: 4, score: 82, gradePoint: 3.2 },
    { id: 'grade-4', semesterId: 'demo-2026-autumn', courseName: '大学英语', credits: 3, score: 86, gradePoint: 3.6 },
  ],
};
