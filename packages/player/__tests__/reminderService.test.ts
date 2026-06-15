import { describe, it, expect } from 'vitest';
import { ReminderUtils } from '../src/utils/reminderService';

const getColor = ReminderUtils.getContrastingTextColor;

describe('ReminderUtils.getContrastingTextColor', () => {
  it('#f90 与 #ff9900 返回相同文字颜色', () => {
    expect(getColor('#f90')).toBe(getColor('#ff9900'));
  });

  it('#f90 (橙色) 亮度 < 0.7，返回白字', () => {
    expect(getColor('#f90')).toBe('#ffffff');
  });

  it('#ff9900 返回白字', () => {
    expect(getColor('#ff9900')).toBe('#ffffff');
  });

  it('#ff0 (亮黄) shorthand 展开后亮度 > 0.7，返回黑字', () => {
    expect(getColor('#ff0')).toBe('#000000');
  });

  it('#ff0 与 #ffff00 返回相同结果', () => {
    expect(getColor('#ff0')).toBe(getColor('#ffff00'));
  });

  it('#000 (黑色) 返回白字', () => {
    expect(getColor('#000')).toBe('#ffffff');
  });

  it('#fff (白色) 返回黑字', () => {
    expect(getColor('#fff')).toBe('#000000');
  });

  it('六位 hex 正常解析', () => {
    expect(getColor('#1a1a1a')).toBe('#ffffff');
    expect(getColor('#fafafa')).toBe('#000000');
  });

  it('rgb() 格式正常解析', () => {
    expect(getColor('rgb(255, 153, 0)')).toBe('#ffffff');
    expect(getColor('rgb(255, 255, 0)')).toBe('#000000');
  });

  it('rgba() 格式正常解析', () => {
    expect(getColor('rgba(0, 0, 0, 0.5)')).toBe('#ffffff');
  });

  it('无参数返回白字', () => {
    expect(getColor()).toBe('#ffffff');
    expect(getColor(undefined)).toBe('#ffffff');
  });

  it('无法识别的格式返回白字', () => {
    expect(getColor('red')).toBe('#ffffff');
    expect(getColor('not-a-color')).toBe('#ffffff');
  });
});
