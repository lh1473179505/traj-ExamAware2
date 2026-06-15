import { describe, it, expect, vi } from 'vitest';
import { ExamTaskQueue } from '../src/utils/taskQueue';
import type { ExamConfig } from '@dsz-examaware/core';
import type { PlayerEventHandlers } from '../src/types';

/**
 * 构造一个最小 ExamConfig，start/end 使用 ISO 字符串以便 parseDateTime 精确解析
 */
function makeConfig(
  start: string,
  end: string,
  alertTime = 0
): ExamConfig {
  return {
    examName: '测试考试',
    message: '',
    examInfos: [
      {
        name: '语文',
        start,
        end,
        alertTime
      }
    ]
  };
}

describe('ExamTaskQueue - startTime === now 边界', () => {
  it('startTime 等于 now 时，应注册 exam-start 任务并触发 onExamStart', () => {
    const NOW = new Date('2025-06-15T09:00:00.000Z').getTime();
    const queue = new ExamTaskQueue(() => NOW);

    const onExamStart = vi.fn();
    const handlers: PlayerEventHandlers = { onExamStart };

    const config = makeConfig(
      '2025-06-15T09:00:00.000Z',   // startTime === NOW
      '2025-06-15T11:00:00.000Z'    // endTime > NOW
    );

    queue.createTasksForConfig(config, handlers);
    queue.start();

    // exam-start 应被注册且立即执行（delay === 0）
    expect(onExamStart).toHaveBeenCalledTimes(1);
    expect(onExamStart).toHaveBeenCalledWith(config.examInfos[0]);
  });

  it('startTime 等于 now 时，任务状态应变为 completed', () => {
    const NOW = new Date('2025-06-15T09:00:00.000Z').getTime();
    const queue = new ExamTaskQueue(() => NOW);

    const config = makeConfig(
      '2025-06-15T09:00:00.000Z',
      '2025-06-15T11:00:00.000Z'
    );

    queue.createTasksForConfig(config, { onExamStart: () => {} });
    queue.start();

    const details = queue.getTaskDetails();
    const startTask = details.find((t) => t.type === 'exam-start');
    expect(startTask).toBeDefined();
    expect(startTask!.status).toBe('completed');
  });

  it('endTime 等于 now 时，不应注册 exam-end 任务', () => {
    const NOW = new Date('2025-06-15T09:00:00.000Z').getTime();
    const queue = new ExamTaskQueue(() => NOW);

    const onExamEnd = vi.fn();
    const handlers: PlayerEventHandlers = { onExamEnd };

    const config = makeConfig(
      '2025-06-15T08:00:00.000Z',   // startTime < NOW，也不注册 start
      '2025-06-15T09:00:00.000Z'    // endTime === NOW，不应注册
    );

    queue.createTasksForConfig(config, handlers);
    queue.start();

    const details = queue.getTaskDetails();
    const endTask = details.find((t) => t.type === 'exam-end');
    expect(endTask).toBeUndefined();
    expect(onExamEnd).not.toHaveBeenCalled();
  });

  it('alertTime 等于 now 时，不应注册 exam-alert 任务', () => {
    const NOW = new Date('2025-06-15T09:00:00.000Z').getTime();
    const queue = new ExamTaskQueue(() => NOW);

    const onExamAlert = vi.fn();
    const handlers: PlayerEventHandlers = { onExamAlert };

    // endTime = NOW + 30min, alertTime = 30min → alert 触发时间 = endTime - 30min = NOW
    const config = makeConfig(
      '2025-06-15T08:00:00.000Z',   // startTime < NOW
      '2025-06-15T09:30:00.000Z',   // endTime > NOW
      30                              // alertTime: 30分钟 → alertTime = endTime - 30*60*1000 = NOW
    );

    queue.createTasksForConfig(config, handlers);
    queue.start();

    const details = queue.getTaskDetails();
    const alertTask = details.find((t) => t.type === 'exam-alert');
    expect(alertTask).toBeUndefined();
    expect(onExamAlert).not.toHaveBeenCalled();
  });

  it('startTime 大于 now 时，exam-start 任务应被注册为 pending', () => {
    const NOW = new Date('2025-06-15T09:00:00.000Z').getTime();
    const queue = new ExamTaskQueue(() => NOW);

    const config = makeConfig(
      '2025-06-15T09:30:00.000Z',   // startTime > NOW
      '2025-06-15T11:00:00.000Z'
    );

    queue.createTasksForConfig(config, {});
    // 不调用 start()，任务只是注册
    const details = queue.getTaskDetails();
    const startTask = details.find((t) => t.type === 'exam-start');
    expect(startTask).toBeDefined();
    expect(startTask!.status).toBe('pending');
  });
});
