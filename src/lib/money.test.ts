import { describe, expect, it } from 'vitest';
import { formatMoney, formatMoneyShort, formatSigned, parseMoney, percentOf, toCents } from './money';

describe('money formatting', () => {
  it('always shows cents for balances', () => {
    expect(formatMoney(12480.5)).toBe('$12,480.50');
    expect(formatMoney(2914)).toBe('$2,914.00');
    expect(formatMoney(-86.4)).toBe('-$86.40');
  });

  it('drops cents only when there are none', () => {
    expect(formatMoneyShort(2914)).toBe('$2,914');
    expect(formatMoneyShort(742.18)).toBe('$742.18');
  });

  it('signs activity amounts', () => {
    expect(formatSigned(2150)).toBe('+$2,150.00');
    expect(formatSigned(-50)).toBe('-$50.00');
    expect(formatSigned(0)).toBe('$0.00');
  });

  it('parses what people actually type', () => {
    expect(parseMoney('1,250')).toBe(1250);
    expect(parseMoney('$1250.40')).toBe(1250.4);
    expect(parseMoney(' 42 ')).toBe(42);
    expect(parseMoney('')).toBeNull();
    expect(parseMoney('abc')).toBeNull();
  });

  it('keeps repeated arithmetic from drifting', () => {
    let balance = 0;
    for (let i = 0; i < 10; i += 1) balance = toCents(balance + 0.1);
    expect(balance).toBe(1);
  });

  it('caps goal progress at 100%', () => {
    expect(percentOf(90, 150)).toBe(60);
    expect(percentOf(200, 150)).toBe(100);
    expect(percentOf(10, 0)).toBe(0);
  });
});
