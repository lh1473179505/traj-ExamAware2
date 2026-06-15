import { describe, it, expect } from 'vitest';
import { ReminderUtils } from '../src/utils/reminderService';

const { getContrastingTextColor } = ReminderUtils;

describe('ReminderUtils.getContrastingTextColor', () => {
  // ── 核心边界：#f90 与 #ff9900 应返回相同文字色 ──
  it('三位缩写 #f90 与六位 #ff9900 返回相同文字色', () => {
    const short = getContrastingTextColor('#f90');
    const full = getContrastingTextColor('#ff9900');
    expect(short).toBe(full);
  });

  // ── 6 位 hex ──
  it('浅色 6 位 hex 返回黑色文字', () => {
    // #ffff00 (黄) → 亮度 0.886 > 0.7，应为黑字
    expect(getContrastingTextColor('#ffff00')).toBe('#000000');
  });

  it('#ff9900 亮度 0.651 < 0.7 返回白色文字', () => {
    expect(getContrastingTextColor('#ff9900')).toBe('#ffffff');
  });

  it('深色 6 位 hex 返回白色文字', () => {
    expect(getContrastingTextColor('#003366')).toBe('#ffffff');
  });

  // ── 3 位缩写 hex ──
  it('浅色 3 位 hex #ff0 返回黑色文字（展开为 #ffff00）', () => {
    expect(getContrastingTextColor('#ff0')).toBe('#000000');
  });

  it('深色 3 位 hex #003 返回白色文字（展开为 #000033）', () => {
    expect(getContrastingTextColor('#003')).toBe('#ffffff');
  });

  it('白色 #fff 返回黑色文字', () => {
    expect(getContrastingTextColor('#fff')).toBe('#000000');
  });

  it('黑色 #000 返回白色文字', () => {
    expect(getContrastingTextColor('#000')).toBe('#ffffff');
  });

  // ── rgb / rgba ──
  it('rgb() 浅色返回黑色文字', () => {
    expect(getContrastingTextColor('rgb(255, 200, 100)')).toBe('#000000');
  });

  it('rgba() 深色返回白色文字', () => {
    expect(getContrastingTextColor('rgba(10, 20, 30, 0.8)')).toBe('#ffffff');
  });

  // ── 大小写不敏感 ──
  it('大写 #F90 与小写 #f90 返回相同结果', () => {
    expect(getContrastingTextColor('#F90')).toBe(getContrastingTextColor('#f90'));
  });

  it('大写 #FFFF00 正常解析', () => {
    expect(getContrastingTextColor('#FFFF00')).toBe('#000000');
  });

  // ── 异常输入 ──
  it('undefined 返回白色文字', () => {
    expect(getContrastingTextColor(undefined)).toBe('#ffffff');
  });

  it('空字符串返回白色文字', () => {
    expect(getContrastingTextColor('')).toBe('#ffffff');
  });

  it('无法识别的格式返回白色文字', () => {
    expect(getContrastingTextColor('banana')).toBe('#ffffff');
  });

  // ── 前后空格容错 ──
  it('带前后空格的 #f90 仍正确解析', () => {
    expect(getContrastingTextColor('  #f90  ')).toBe(getContrastingTextColor('#ff9900'));
  });
});
