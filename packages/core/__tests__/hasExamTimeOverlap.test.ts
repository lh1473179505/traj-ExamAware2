import { describe, it, expect } from 'vitest';
import { hasExamTimeOverlap } from '../src/parser';
import type { ExamConfig } from '../src/types';

function makeConfig(examInfos: ExamConfig['examInfos']): ExamConfig {
  return { examName: 'test', message: '', examInfos };
}

describe('hasExamTimeOverlap', () => {
  it('应检测到时间重叠', () => {
    // 考试 A: 09:00–10:30，考试 B: 10:00–11:30
    // A 结束 10:30 > B 开始 10:00 + 5min = 10:05 → 重叠
    const config = makeConfig([
      {
        name: '语文',
        start: '2025-06-15 09:00:00',
        end: '2025-06-15 10:30:00',
        alertTime: 10,
      },
      {
        name: '数学',
        start: '2025-06-15 10:00:00',
        end: '2025-06-15 11:30:00',
        alertTime: 10,
      },
    ]);
    expect(hasExamTimeOverlap(config)).toBe(true);
  });

  it('间隔 5 分钟应视为不重叠', () => {
    // 考试 A: 09:00–10:00，考试 B: 10:05–11:30
    // A 结束 10:00 不大于 B 开始 10:05 + 5min = 10:10 → 不重叠
    const config = makeConfig([
      {
        name: '语文',
        start: '2025-06-15 09:00:00',
        end: '2025-06-15 10:00:00',
        alertTime: 10,
      },
      {
        name: '数学',
        start: '2025-06-15 10:05:00',
        end: '2025-06-15 11:30:00',
        alertTime: 10,
      },
    ]);
    expect(hasExamTimeOverlap(config)).toBe(false);
  });
});
