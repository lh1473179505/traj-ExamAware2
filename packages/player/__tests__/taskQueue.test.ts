import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ExamTaskQueue } from '../src/utils/taskQueue';
import type { ExamConfig } from '@dsz-examaware/core';

/**
 * 辅助：根据时间戳生成 ISO 字符串（parseDateTime 支持 T 格式）
 */
function toISO(ts: number): string {
  return new Date(ts).toISOString();
}

function makeConfig(overrides: Partial<ExamConfig['examInfos'][0]> = {}): ExamConfig {
  const base = {
    name: '语文',
    start: '2026-06-15T09:00:00.000Z',
    end: '2026-06-15T11:00:00.000Z',
    alertTime: 15
  };
  return {
    examName: '期末考试',
    message: '',
    examInfos: [{ ...base, ...overrides }]
  };
}

describe('ExamTaskQueue - startTime 等于 now 边界', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('startTime === now 时应注册 exam-start 任务并立即触发 onExamStart', () => {
    const NOW = new Date('2026-06-15T09:00:00.000Z').getTime();
    const timeProvider = vi.fn(() => NOW);
    const queue = new ExamTaskQueue(timeProvider);

    const onExamStart = vi.fn();
    const config = makeConfig({
      start: toISO(NOW), // startTime === now
      end: toISO(NOW + 2 * 60 * 60 * 1000)
    });

    queue.createTasksForConfig(config, { onExamStart });
    // 任务应被注册
    expect(queue.getTaskCount()).toBeGreaterThanOrEqual(1);

    const beforeStart = queue.getTaskDetails();
    const startTask = beforeStart.find((t) => t.type === 'exam-start');
    expect(startTask, 'exam-start 任务应被注册').toBeDefined();
    expect(startTask!.status).toBe('pending');

    // 启动队列后，delay<=0 的任务应立即执行
    queue.start();
    expect(onExamStart).toHaveBeenCalledTimes(1);

    // getTaskDetails 返回快照，需重新获取以检查状态变更
    const afterStart = queue.getTaskDetails();
    const completedTask = afterStart.find((t) => t.type === 'exam-start');
    expect(completedTask!.status).toBe('completed');

    queue.stop();
  });

  it('startTime === now 时 addTask 返回的 id 格式不变', () => {
    const NOW = new Date('2026-06-15T09:00:00.000Z').getTime();
    const timeProvider = vi.fn(() => NOW);
    const queue = new ExamTaskQueue(timeProvider);

    const config = makeConfig({
      start: toISO(NOW),
      end: toISO(NOW + 2 * 60 * 60 * 1000)
    });

    // 监听 addTask 的返回值
    const addTaskSpy = vi.spyOn(queue, 'addTask');
    queue.createTasksForConfig(config, {});

    const startCall = addTaskSpy.mock.calls.find((c) => c[1] === 'exam-start');
    expect(startCall).toBeDefined();
    // id 格式: `${type}-${examInfo.name}-${executeTime}`
    const expectedId = `exam-start-语文-${NOW}`;
    const returnedId = addTaskSpy.mock.results.find(
      (r, i) => addTaskSpy.mock.calls[i]?.[1] === 'exam-start'
    )?.value;
    expect(returnedId).toBe(expectedId);

    queue.stop();
  });

  it('startTime > now 时正常调度 exam-start（延迟执行）', () => {
    const NOW = new Date('2026-06-15T08:59:00.000Z').getTime();
    const START = NOW + 60_000; // 1 分钟后
    const timeProvider = vi.fn(() => NOW);
    const queue = new ExamTaskQueue(timeProvider);

    const onExamStart = vi.fn();
    const config = makeConfig({
      start: toISO(START),
      end: toISO(START + 2 * 60 * 60 * 1000)
    });

    queue.createTasksForConfig(config, { onExamStart });
    queue.start();

    // 还未到时间，不应立即触发
    expect(onExamStart).not.toHaveBeenCalled();

    // 快进 60 秒
    vi.advanceTimersByTime(60_000);
    expect(onExamStart).toHaveBeenCalledTimes(1);

    queue.stop();
  });

  it('startTime < now 时不应创建 exam-start 任务', () => {
    const NOW = new Date('2026-06-15T09:01:00.000Z').getTime();
    const START = NOW - 60_000; // 1 分钟前
    const timeProvider = vi.fn(() => NOW);
    const queue = new ExamTaskQueue(timeProvider);

    const onExamStart = vi.fn();
    const config = makeConfig({
      start: toISO(START),
      end: toISO(NOW + 60 * 60 * 1000)
    });

    queue.createTasksForConfig(config, { onExamStart });
    const details = queue.getTaskDetails();
    const startTask = details.find((t) => t.type === 'exam-start');
    expect(startTask).toBeUndefined();

    queue.start();
    expect(onExamStart).not.toHaveBeenCalled();

    queue.stop();
  });

  it('endTime === now 时不应创建 exam-end 任务（仅 > now 才创建）', () => {
    const NOW = new Date('2026-06-15T11:00:00.000Z').getTime();
    const timeProvider = vi.fn(() => NOW);
    const queue = new ExamTaskQueue(timeProvider);

    const onExamEnd = vi.fn();
    const config = makeConfig({
      start: toISO(NOW - 2 * 60 * 60 * 1000),
      end: toISO(NOW) // endTime === now
    });

    queue.createTasksForConfig(config, { onExamEnd });
    const details = queue.getTaskDetails();
    const endTask = details.find((t) => t.type === 'exam-end');
    expect(endTask, 'endTime === now 时不应创建 exam-end').toBeUndefined();

    queue.start();
    expect(onExamEnd).not.toHaveBeenCalled();

    queue.stop();
  });

  it('alertTime === now 时不应创建 exam-alert 任务（仅 > now 才创建）', () => {
    const NOW = new Date('2026-06-15T10:45:00.000Z').getTime();
    const END = NOW + 15 * 60 * 1000; // 15 分钟后结束
    // alertTime = 15 分钟 → alert 触发时间 = END - 15*60*1000 = NOW
    const timeProvider = vi.fn(() => NOW);
    const queue = new ExamTaskQueue(timeProvider);

    const onExamAlert = vi.fn();
    const config = makeConfig({
      start: toISO(NOW - 60 * 60 * 1000),
      end: toISO(END),
      alertTime: 15
    });

    queue.createTasksForConfig(config, { onExamAlert });
    const details = queue.getTaskDetails();
    const alertTask = details.find((t) => t.type === 'exam-alert');
    expect(alertTask, 'alertTime === now 时不应创建 exam-alert').toBeUndefined();

    queue.start();
    expect(onExamAlert).not.toHaveBeenCalled();

    queue.stop();
  });

  it('startTime === now 且 endTime > now 时，应同时创建 exam-start 和 exam-end', () => {
    const NOW = new Date('2026-06-15T09:00:00.000Z').getTime();
    const END = NOW + 2 * 60 * 60 * 1000;
    const timeProvider = vi.fn(() => NOW);
    const queue = new ExamTaskQueue(timeProvider);

    const onExamStart = vi.fn();
    const onExamEnd = vi.fn();
    const config = makeConfig({
      start: toISO(NOW),
      end: toISO(END)
    });

    queue.createTasksForConfig(config, { onExamStart, onExamEnd });
    queue.start();

    // exam-start 应立即触发
    expect(onExamStart).toHaveBeenCalledTimes(1);

    // exam-end 尚未触发
    expect(onExamEnd).not.toHaveBeenCalled();

    // 快进到结束时间
    vi.advanceTimersByTime(2 * 60 * 60 * 1000);
    expect(onExamEnd).toHaveBeenCalledTimes(1);

    queue.stop();
  });
});
