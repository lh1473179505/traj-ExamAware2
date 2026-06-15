import { describe, it, expect } from 'vitest';
import { validateExamConfig } from '../src/parser';
import type { ExamConfig } from '../src/types';

describe('validateExamConfig', () => {
  const baseConfig: ExamConfig = {
    examName: '期末考试',
    message: '请认真作答',
    examInfos: [
      {
        name: '数学',
        start: '2026-06-20T09:00:00',
        end: '2026-06-20T11:00:00',
        alertTime: 10,
      },
    ],
  };

  it('should return true for a valid config with alertTime', () => {
    expect(validateExamConfig(baseConfig)).toBe(true);
  });

  it('should return true when alertTime is omitted (undefined)', () => {
    const config: ExamConfig = {
      examName: '期末考试',
      message: '请认真作答',
      examInfos: [
        {
          name: '数学',
          start: '2026-06-20T09:00:00',
          end: '2026-06-20T11:00:00',
        } as ExamConfig['examInfos'][number],
      ],
    };
    expect(validateExamConfig(config)).toBe(true);
  });

  it('should return false when alertTime is a string', () => {
    const config: ExamConfig = {
      examName: '期末考试',
      message: '请认真作答',
      examInfos: [
        {
          name: '数学',
          start: '2026-06-20T09:00:00',
          end: '2026-06-20T11:00:00',
          alertTime: '10' as unknown as number,
        },
      ],
    };
    expect(validateExamConfig(config)).toBe(false);
  });

  it('should return false when name is missing', () => {
    const config: ExamConfig = {
      examName: '期末考试',
      message: '请认真作答',
      examInfos: [
        {
          name: '',
          start: '2026-06-20T09:00:00',
          end: '2026-06-20T11:00:00',
          alertTime: 10,
        },
      ],
    };
    expect(validateExamConfig(config)).toBe(false);
  });

  it('should return false when start is missing', () => {
    const config: ExamConfig = {
      examName: '期末考试',
      message: '请认真作答',
      examInfos: [
        {
          name: '数学',
          start: '',
          end: '2026-06-20T11:00:00',
          alertTime: 10,
        },
      ],
    };
    expect(validateExamConfig(config)).toBe(false);
  });

  it('should return false when end is missing', () => {
    const config: ExamConfig = {
      examName: '期末考试',
      message: '请认真作答',
      examInfos: [
        {
          name: '数学',
          start: '2026-06-20T09:00:00',
          end: '',
          alertTime: 10,
        },
      ],
    };
    expect(validateExamConfig(config)).toBe(false);
  });

  it('should return true for empty examInfos array', () => {
    const config: ExamConfig = {
      examName: '期末考试',
      message: '请认真作答',
      examInfos: [],
    };
    expect(validateExamConfig(config)).toBe(true);
  });

  it('should return false when alertTime is NaN', () => {
    const config: ExamConfig = {
      examName: '期末考试',
      message: '请认真作答',
      examInfos: [
        {
          name: '数学',
          start: '2026-06-20T09:00:00',
          end: '2026-06-20T11:00:00',
          alertTime: NaN,
        },
      ],
    };
    expect(validateExamConfig(config)).toBe(false);
  });

  it('should return false when alertTime is Infinity', () => {
    const config: ExamConfig = {
      examName: '期末考试',
      message: '请认真作答',
      examInfos: [
        {
          name: '数学',
          start: '2026-06-20T09:00:00',
          end: '2026-06-20T11:00:00',
          alertTime: Infinity,
        },
      ],
    };
    expect(validateExamConfig(config)).toBe(false);
  });
});
