/**
 * 时间格式化工具函数
 */

/**
 * 将 Date 对象格式化为本地时间字符串
 * 格式: YYYY-MM-DD HH:mm:ss
 */
export function formatLocalDateTime(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

/**
 * 将 Date 对象格式化为显示用的时间字符串
 * 格式: MM/DD HH:mm
 */
export function formatDisplayTime(date: Date): string {
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
}

/**
 * 将 Date 对象格式化为时间段显示字符串
 * 格式: MM/DD HH:mm - HH:mm
 */
export function formatTimeRange(start: Date, end: Date): string {
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return '时间待设置';
  }

  const startStr = formatDisplayTime(start);
  const endStr = end.toLocaleString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  return `${startStr} - ${endStr}`;
}

/**
 * 解析时间字符串为 Date 对象
 * 支持多种格式
 */
export function parseDateTime(dateStr: string): Date {
  if (!dateStr) return new Date(NaN);

  // 如果是标准的 ISO 字符串
  if (dateStr.includes('T') || dateStr.includes('Z')) {
    return new Date(dateStr);
  }

  // 如果是本地格式 YYYY-MM-DD HH:mm:ss
  // 需要确保浏览器能正确解析
  if (dateStr.match(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/)) {
    // 将空格替换为 T 以符合 ISO 格式，但不添加时区信息
    // 这样会被解析为本地时间
    return new Date(dateStr.replace(' ', 'T'));
  }

  // 纯日期格式 YYYY-MM-DD（无时分秒，无 T/Z）
  // 按本地年月日构造 Date，避免被当作 UTC 零点后再转本地导致差一天
  if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
    const [yStr, mStr, dStr] = dateStr.split('-');
    const year = Number(yStr);
    const month = Number(mStr); // 1-12
    const day = Number(dStr);
    // 边界校验：月份 1-12；日期需与当月实际天数一致，防止 2026-02-31 静默滚月
    if (month < 1 || month > 12) return new Date(NaN);
    // Date(year, month-1+1, 0).getDate() 可得到当月最后一天
    const lastDay = new Date(year, month, 0).getDate();
    if (day < 1 || day > lastDay) return new Date(NaN);
    return new Date(year, month - 1, day);
  }

  // 其他格式，直接尝试解析
  return new Date(dateStr);
}

/**
 * 获取当前本地时间字符串
 */
export function getCurrentLocalDateTime(): string {
  return formatLocalDateTime(new Date());
}

/**
 * 检查两个时间段是否重叠
 */
export function isTimeRangeOverlap(
  start1: string | Date,
  end1: string | Date,
  start2: string | Date,
  end2: string | Date
): boolean {
  const s1 = typeof start1 === 'string' ? parseDateTime(start1) : start1;
  const e1 = typeof end1 === 'string' ? parseDateTime(end1) : end1;
  const s2 = typeof start2 === 'string' ? parseDateTime(start2) : start2;
  const e2 = typeof end2 === 'string' ? parseDateTime(end2) : end2;

  return s1.getTime() < e2.getTime() && s2.getTime() < e1.getTime();
}

/**
 * 计算两个时间点之间的分钟差
 */
export function getMinutesDifference(start: string | Date, end: string | Date): number {
  const startTime = typeof start === 'string' ? parseDateTime(start) : start;
  const endTime = typeof end === 'string' ? parseDateTime(end) : end;

  return Math.round((endTime.getTime() - startTime.getTime()) / (1000 * 60));
}
