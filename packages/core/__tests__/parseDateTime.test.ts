import { describe, it, expect } from 'vitest';
import { parseDateTime } from '../src/utils';

describe('parseDateTime', () => {
  // --- date-only YYYY-MM-DD（本次修复的核心路径） ---

  it('date-only: 本地日期分量与输入一致', () => {
    const d = parseDateTime('2026-04-03');
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(3);     // 0-indexed → April = 3
    expect(d.getDate()).toBe(3);
  });

  it('date-only: 时分秒应为零（本地午夜）', () => {
    const d = parseDateTime('2026-04-03');
    expect(d.getHours()).toBe(0);
    expect(d.getMinutes()).toBe(0);
    expect(d.getSeconds()).toBe(0);
  });

  it('date-only: 2026-02-31 非法日期不得静默滚月', () => {
    const d = parseDateTime('2026-02-31');
    expect(isNaN(d.getTime())).toBe(true);
  });

  it('date-only: 2026-04-31 非法日期返回 NaN', () => {
    const d = parseDateTime('2026-04-31');
    expect(isNaN(d.getTime())).toBe(true);
  });

  it('date-only: 闰年 2024-02-29 合法', () => {
    const d = parseDateTime('2024-02-29');
    expect(d.getFullYear()).toBe(2024);
    expect(d.getMonth()).toBe(1);
    expect(d.getDate()).toBe(29);
  });

  it('date-only: 非闰年 2025-02-29 非法', () => {
    const d = parseDateTime('2025-02-29');
    expect(isNaN(d.getTime())).toBe(true);
  });

  // --- ISO 含 T/Z（行为不变） ---

  it('ISO 含 T: 按原逻辑解析', () => {
    const d = parseDateTime('2026-04-03T10:30:00');
    expect(d.getFullYear()).toBe(2026);
    expect(d.getHours()).toBe(10);
  });

  it('ISO 含 Z: 按 UTC 解析', () => {
    const d = parseDateTime('2026-04-03T00:00:00Z');
    expect(d.getTime()).toBe(Date.UTC(2026, 3, 3, 0, 0, 0));
  });

  // --- 本地格式 YYYY-MM-DD HH:mm:ss（行为不变） ---

  it('本地带秒格式: 解析为本地时间', () => {
    const d = parseDateTime('2026-04-03 14:30:00');
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(3);
    expect(d.getDate()).toBe(3);
    expect(d.getHours()).toBe(14);
    expect(d.getMinutes()).toBe(30);
    expect(d.getSeconds()).toBe(0);
  });

  // --- 空/无效输入 ---

  it('空字符串返回 Invalid Date', () => {
    const d = parseDateTime('');
    expect(isNaN(d.getTime())).toBe(true);
  });
});
