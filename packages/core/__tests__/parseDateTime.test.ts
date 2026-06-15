import { describe, it, expect } from 'vitest';
import { parseDateTime } from '../src/utils';

describe('parseDateTime', () => {
  describe('date-only YYYY-MM-DD (local)', () => {
    it('parses 2026-04-03 to local April 3rd (local components match input)', () => {
      const d = parseDateTime('2026-04-03');
      expect(d.getTime()).not.toBeNaN();
      expect(d.getFullYear()).toBe(2026);
      expect(d.getMonth()).toBe(3); // April = 3
      expect(d.getDate()).toBe(3);
      expect(d.getHours()).toBe(0);
      expect(d.getMinutes()).toBe(0);
      expect(d.getSeconds()).toBe(0);
    });

    it('parses 2026-01-01 to local Jan 1st', () => {
      const d = parseDateTime('2026-01-01');
      expect(d.getTime()).not.toBeNaN();
      expect(d.getFullYear()).toBe(2026);
      expect(d.getMonth()).toBe(0);
      expect(d.getDate()).toBe(1);
    });

    it('parses 2026-12-31 to local Dec 31st', () => {
      const d = parseDateTime('2026-12-31');
      expect(d.getTime()).not.toBeNaN();
      expect(d.getFullYear()).toBe(2026);
      expect(d.getMonth()).toBe(11);
      expect(d.getDate()).toBe(31);
    });

    it('parses leap day 2024-02-29 (leap year) successfully', () => {
      const d = parseDateTime('2024-02-29');
      expect(d.getTime()).not.toBeNaN();
      expect(d.getFullYear()).toBe(2024);
      expect(d.getMonth()).toBe(1);
      expect(d.getDate()).toBe(29);
    });

    it('does NOT silently roll over 2026-02-31 (returns Invalid Date)', () => {
      const d = parseDateTime('2026-02-31');
      expect(d.getTime()).toBeNaN();
    });

    it('does NOT silently roll over 2026-02-30 (returns Invalid Date)', () => {
      const d = parseDateTime('2026-02-30');
      expect(d.getTime()).toBeNaN();
    });

    it('rejects 2026-02-29 (non-leap year)', () => {
      const d = parseDateTime('2026-02-29');
      expect(d.getTime()).toBeNaN();
    });

    it('rejects 2026-04-31 (April has 30 days)', () => {
      const d = parseDateTime('2026-04-31');
      expect(d.getTime()).toBeNaN();
    });

    it('rejects 2026-13-01 (out-of-range month)', () => {
      const d = parseDateTime('2026-13-01');
      expect(d.getTime()).toBeNaN();
    });

    it('rejects 2026-00-15 (zero month)', () => {
      const d = parseDateTime('2026-00-15');
      expect(d.getTime()).toBeNaN();
    });

    it('rejects 2026-04-00 (zero day)', () => {
      const d = parseDateTime('2026-04-00');
      expect(d.getTime()).toBeNaN();
    });
  });

  describe('existing ISO with T/Z branches (unchanged behavior)', () => {
    it('parses ISO string with T as before (native Date.parse)', () => {
      const d = parseDateTime('2026-04-03T10:15:30');
      expect(d.getTime()).not.toBeNaN();
      // Behavior unchanged: delegated to new Date(...)
    });

    it('parses ISO string with Z as UTC', () => {
      const d = parseDateTime('2026-04-03T10:15:30Z');
      expect(d.getTime()).not.toBeNaN();
      expect(d.getUTCFullYear()).toBe(2026);
      expect(d.getUTCMonth()).toBe(3);
      expect(d.getUTCDate()).toBe(3);
      expect(d.getUTCHours()).toBe(10);
    });

    it('parses ISO string with timezone offset', () => {
      const d = parseDateTime('2026-04-03T10:15:30+08:00');
      expect(d.getTime()).not.toBeNaN();
    });
  });

  describe('existing YYYY-MM-DD HH:mm:ss branch (unchanged behavior)', () => {
    it('parses "2026-04-03 10:15:30" as local time', () => {
      const d = parseDateTime('2026-04-03 10:15:30');
      expect(d.getTime()).not.toBeNaN();
      expect(d.getFullYear()).toBe(2026);
      expect(d.getMonth()).toBe(3);
      expect(d.getDate()).toBe(3);
      expect(d.getHours()).toBe(10);
      expect(d.getMinutes()).toBe(15);
      expect(d.getSeconds()).toBe(30);
    });
  });

  describe('edge / invalid inputs', () => {
    it('returns Invalid Date for empty string', () => {
      const d = parseDateTime('');
      expect(d.getTime()).toBeNaN();
    });

    it('returns Invalid Date for nonsense input', () => {
      const d = parseDateTime('not-a-date');
      expect(d.getTime()).toBeNaN();
    });
  });
});
