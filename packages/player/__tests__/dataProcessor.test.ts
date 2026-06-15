import { describe, it, expect } from 'vitest';
import { ExamDataProcessor } from '../src/utils/dataProcessor';
import type { ExamConfig } from '@dsz-examaware/core';

/**
 * 构造一个单场考试的 ExamConfig 辅助函数
 */
function makeConfig(start: string, end: string): ExamConfig {
  return {
    examName: '测试考试',
    message: '',
    examInfos: [
      {
        name: '语文',
        start,
        end,
        alertTime: 15
      }
    ]
  };
}

describe('ExamDataProcessor.formatExamInfos - 边界对齐', () => {
  // 固定考试时间：2025-06-15 09:00:00 ~ 2025-06-15 11:00:00
  const startStr = '2025-06-15 09:00:00';
  const endStr = '2025-06-15 11:00:00';
  const startTime = new Date('2025-06-15T09:00:00').getTime();
  const endTime = new Date('2025-06-15T11:00:00').getTime();
  const config = makeConfig(startStr, endStr);

  it('now < startTime → status 为 pending', () => {
    const now = startTime - 1000; // 开始前 1 秒
    const result = ExamDataProcessor.formatExamInfos(config, now);
    expect(result).toHaveLength(1);
    expect(result[0].status).toBe('pending');
    expect(result[0].statusText).toBe('未开始');
  });

  it('now === startTime → status 为 inProgress', () => {
    const result = ExamDataProcessor.formatExamInfos(config, startTime);
    expect(result).toHaveLength(1);
    expect(result[0].status).toBe('inProgress');
    expect(result[0].statusText).toBe('进行中');
  });

  it('startTime < now < endTime → status 为 inProgress', () => {
    const now = startTime + 1000;
    const result = ExamDataProcessor.formatExamInfos(config, now);
    expect(result).toHaveLength(1);
    expect(result[0].status).toBe('inProgress');
    expect(result[0].statusText).toBe('进行中');
  });

  it('now === endTime → status 为 completed（边界修复核心用例）', () => {
    const result = ExamDataProcessor.formatExamInfos(config, endTime);
    expect(result).toHaveLength(1);
    expect(result[0].status).toBe('completed');
    expect(result[0].statusText).toBe('已结束');
  });

  it('now === endTime 时 formatExamInfos 与 getExamStatus 状态一致', () => {
    const exam = config.examInfos[0];
    const infos = ExamDataProcessor.formatExamInfos(config, endTime);
    const status = ExamDataProcessor.getExamStatus(exam, endTime);
    expect(infos[0].status).toBe(status.status);
    expect(infos[0].status).toBe('completed');
  });

  it('now > endTime → status 为 completed', () => {
    const now = endTime + 1000;
    const result = ExamDataProcessor.formatExamInfos(config, now);
    expect(result).toHaveLength(1);
    expect(result[0].status).toBe('completed');
    expect(result[0].statusText).toBe('已结束');
  });

  it('config 为 null 时返回空数组', () => {
    const result = ExamDataProcessor.formatExamInfos(null, Date.now());
    expect(result).toEqual([]);
  });
});

describe('ExamDataProcessor.getExamStatus - 对照参考', () => {
  const exam = {
    name: '语文',
    start: '2025-06-15 09:00:00',
    end: '2025-06-15 11:00:00',
    alertTime: 15
  };
  const startTime = new Date('2025-06-15T09:00:00').getTime();
  const endTime = new Date('2025-06-15T11:00:00').getTime();

  it('now === endTime → getExamStatus 返回 completed', () => {
    const result = ExamDataProcessor.getExamStatus(exam, endTime);
    expect(result.status).toBe('completed');
  });

  it('now < startTime → getExamStatus 返回 pending', () => {
    const result = ExamDataProcessor.getExamStatus(exam, startTime - 1);
    expect(result.status).toBe('pending');
  });

  it('startTime <= now < endTime → getExamStatus 返回 inProgress', () => {
    const result = ExamDataProcessor.getExamStatus(exam, startTime);
    expect(result.status).toBe('inProgress');
  });
});
