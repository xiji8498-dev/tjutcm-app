import { MockEduClient } from '@/clients/MockEduClient';
import { JiaowuEduClient } from '@/clients/JiaowuEduClient';

describe('MockEduClient', () => {
  const client = new MockEduClient();

  it('在一个完整学期内提供课表、考试与成绩，不调用网络', async () => {
    const network = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('测试禁止联网'));
    try {
      const [semester] = await client.getSemesters();
      expect(semester.weekCount).toBe(20);
      const courses = await client.getTimetable(semester.id);
      const exams = await client.getExams(semester.id);
      const grades = await client.getGrades(semester.id);
      expect(courses).toHaveLength(6);
      expect(exams.length).toBeGreaterThanOrEqual(3);
      expect(grades.length).toBeGreaterThanOrEqual(3);
      for (const record of [...courses, ...exams, ...grades]) {
        expect(record.semesterId).toBe(semester.id);
      }
      for (const course of courses) {
        expect(course.weeks.length).toBeGreaterThan(0);
        expect(course.weeks.every((week) => week >= 1 && week <= semester.weekCount!)).toBe(true);
        expect(course.startPeriod).toBeLessThanOrEqual(course.endPeriod);
      }
      for (const exam of exams) {
        expect(exam.date! >= semester.startDate! && exam.date! <= semester.endDate!).toBe(true);
        expect(exam.startTime! < exam.endTime!).toBe(true);
      }
      expect(network).not.toHaveBeenCalled();
    } finally {
      network.mockRestore();
    }
  });

  it('支持演示登录和退出，不把传入账号冒充为真实登录结果', async () => {
    await expect(client.login({ account: 'test-account', password: 'synthetic-test-only' }))
      .resolves.toEqual({ accountId: 'demo-student', displayName: '演示同学' });
    await expect(client.logout()).resolves.toBeUndefined();
  });

  it('调用方修改返回值不会影响同一客户端或其他客户端的数据', async () => {
    const [semester] = await client.getSemesters();
    const courses = await client.getTimetable(semester.id);
    const originalName = courses[0].name;
    courses[0].name = '被调用方修改';
    courses[0].weeks.length = 0;
    for (const source of [client, new MockEduClient()]) {
      const again = await source.getTimetable(semester.id);
      expect(again[0].name).toBe(originalName);
      expect(again[0].weeks.length).toBeGreaterThan(0);
    }
  });

  it('未知学期不会意外返回另一个学期的数据', async () => {
    await expect(client.getTimetable('unknown')).rejects.toThrow('不支持该学期');
    await expect(client.getExams('unknown')).rejects.toThrow('不支持该学期');
    await expect(client.getGrades('unknown')).rejects.toThrow('不支持该学期');
  });
});

it('登录协议基类没有隐式数据实现，不回退到演示数据', async () => {
  await expect(new JiaowuEduClient().getSemesters()).rejects.toThrow('尚未实现');
});
