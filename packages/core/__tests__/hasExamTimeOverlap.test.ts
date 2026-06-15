import { describe, it, expect } from 'vitest';
import { hasExamTimeOverlap } from '../src/parser';
import type { ExamConfig } from '../src/types';

function makeConfig(exams: { name: string; start: string; end: string }[]): ExamConfig {
  return {
    examName: '测试考试',
    message: '',
    examInfos: exams.map((e) => ({ ...e, alertTime: 15 }))
  };
}

describe('hasExamTimeOverlap', () => {
  it('应检测到重叠的考试时间', () => {
    // 语文 09:00-11:30，数学 10:00-12:00，重叠 1.5 小时
    const config = makeConfig([
      { name: '语文', start: '2025-06-20 09:00:00', end: '2025-06-20 11:30:00' },
      { name: '数学', start: '2025-06-20 10:00:00', end: '2025-06-20 12:00:00' }
    ]);
    expect(hasExamTimeOverlap(config)).toBe(true);
  });

  it('相邻间隔 5 分钟不算重叠', () => {
    // 语文 09:00-11:00，数学 11:05-12:30，间隔恰好 5 分钟
    const config = makeConfig([
      { name: '语文', start: '2025-06-20 09:00:00', end: '2025-06-20 11:00:00' },
      { name: '数学', start: '2025-06-20 11:05:00', end: '2025-06-20 12:30:00' }
    ]);
    expect(hasExamTimeOverlap(config)).toBe(false);
  });
});
