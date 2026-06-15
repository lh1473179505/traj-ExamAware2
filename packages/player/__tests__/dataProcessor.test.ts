import { describe, it, expect } from 'vitest';
import { ExamDataProcessor } from '../src/utils/dataProcessor';
import type { ExamConfig, ExamInfo } from '@dsz-examaware/core';

function makeExam(start: string, end: string, name = '测试科目'): ExamInfo {
  return { name, start, end, alertTime: 15 };
}

function makeConfig(exams: ExamInfo[]): ExamConfig {
  return { examName: '期末考试', message: '', examInfos: exams };
}

describe('formatExamInfos / getExamStatus boundary alignment', () => {
  const start = '2026-06-15 09:00:00';
  const end = '2026-06-15 11:00:00';
  const exam = makeExam(start, end);
  const config = makeConfig([exam]);

  const startMs = new Date('2026-06-15T09:00:00').getTime();
  const endMs = new Date('2026-06-15T11:00:00').getTime();

  it('now < startTime → both return pending', () => {
    const now = startMs - 1000;
    const formatted = ExamDataProcessor.formatExamInfos(config, now);
    const status = ExamDataProcessor.getExamStatus(exam, now);

    expect(formatted[0].status).toBe('pending');
    expect(formatted[0].statusText).toBe('未开始');
    expect(status.status).toBe('pending');
  });

  it('now === startTime → both return inProgress', () => {
    const now = startMs;
    const formatted = ExamDataProcessor.formatExamInfos(config, now);
    const status = ExamDataProcessor.getExamStatus(exam, now);

    expect(formatted[0].status).toBe('inProgress');
    expect(formatted[0].statusText).toBe('进行中');
    expect(status.status).toBe('inProgress');
  });

  it('now between start and end → both return inProgress', () => {
    const now = startMs + 3600_000; // +1h
    const formatted = ExamDataProcessor.formatExamInfos(config, now);
    const status = ExamDataProcessor.getExamStatus(exam, now);

    expect(formatted[0].status).toBe('inProgress');
    expect(status.status).toBe('inProgress');
  });

  it('now === endTime → both return completed (core boundary fix)', () => {
    const now = endMs;
    const formatted = ExamDataProcessor.formatExamInfos(config, now);
    const status = ExamDataProcessor.getExamStatus(exam, now);

    expect(formatted[0].status).toBe('completed');
    expect(formatted[0].statusText).toBe('已结束');
    expect(status.status).toBe('completed');
  });

  it('now > endTime → both return completed', () => {
    const now = endMs + 1000;
    const formatted = ExamDataProcessor.formatExamInfos(config, now);
    const status = ExamDataProcessor.getExamStatus(exam, now);

    expect(formatted[0].status).toBe('completed');
    expect(formatted[0].statusText).toBe('已结束');
    expect(status.status).toBe('completed');
  });
});
