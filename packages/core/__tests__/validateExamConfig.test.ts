import { describe, it, expect } from 'vitest';
import { validateExamConfig } from '../src/parser';
import type { ExamConfig } from '../src/types';

function makeConfig(overrides: Record<string, unknown> = {}): ExamConfig {
  return {
    examName: '期末考试',
    message: '',
    examInfos: [
      {
        name: '语文',
        start: '2026-06-15T08:00:00',
        end: '2026-06-15T10:00:00',
        alertTime: 15,
        ...overrides,
      },
    ],
  } as ExamConfig;
}

describe('validateExamConfig', () => {
  it('should return true when alertTime is a valid number', () => {
    expect(validateExamConfig(makeConfig({ alertTime: 10 }))).toBe(true);
  });

  it('should return true when alertTime is omitted (undefined)', () => {
    const config: ExamConfig = {
      examName: '期末考试',
      message: '',
      examInfos: [
        { name: '数学', start: '2026-06-15T08:00:00', end: '2026-06-15T10:00:00' } as ExamConfig['examInfos'][number],
      ],
    };
    expect(validateExamConfig(config)).toBe(true);
  });

  it('should return false when alertTime is a string', () => {
    expect(validateExamConfig(makeConfig({ alertTime: '15' }))).toBe(false);
  });

  it('should return false when alertTime is NaN', () => {
    expect(validateExamConfig(makeConfig({ alertTime: NaN }))).toBe(false);
  });

  it('should return false when alertTime is Infinity', () => {
    expect(validateExamConfig(makeConfig({ alertTime: Infinity }))).toBe(false);
  });

  it('should return true when alertTime is null', () => {
    expect(validateExamConfig(makeConfig({ alertTime: null }))).toBe(true);
  });

  it('should return true when alertTime is 0', () => {
    expect(validateExamConfig(makeConfig({ alertTime: 0 }))).toBe(true);
  });

  it('should return false when name is empty', () => {
    expect(validateExamConfig(makeConfig({ name: '' }))).toBe(false);
  });

  it('should return false when start is missing', () => {
    expect(validateExamConfig(makeConfig({ start: '' }))).toBe(false);
  });

  it('should return false when end is missing', () => {
    expect(validateExamConfig(makeConfig({ end: '' }))).toBe(false);
  });
});
