import { describe, it, expect } from 'vitest';
import { parseRupeesToPaise, formatPaise } from '../domain/money.ts';

describe('parseRupeesToPaise', () => {
  it('parses integer rupees', () => {
    expect(parseRupeesToPaise('100')).toBe(10000);
  });

  it('parses rupees with 1 decimal', () => {
    expect(parseRupeesToPaise('33.3')).toBe(3330);
  });

  it('parses rupees with 2 decimals', () => {
    expect(parseRupeesToPaise('1250.50')).toBe(125050);
  });

  it('returns null for more than 2 decimal places', () => {
    expect(parseRupeesToPaise('1.123')).toBeNull();
  });

  it('returns null for negative values', () => {
    expect(parseRupeesToPaise('-100')).toBeNull();
  });

  it('returns null for empty string', () => {
    expect(parseRupeesToPaise('')).toBeNull();
  });

  it('returns null for non-numeric strings', () => {
    expect(parseRupeesToPaise('abc')).toBeNull();
    expect(parseRupeesToPaise('12abc')).toBeNull();
  });

  it('returns 0 for "0"', () => {
    expect(parseRupeesToPaise('0')).toBe(0);
  });

  it('handles whitespace gracefully', () => {
    expect(parseRupeesToPaise('  100.00  ')).toBe(10000);
  });
});

describe('formatPaise', () => {
  it('formats 10000000 as ₹1,00,000.00', () => {
    const result = formatPaise(10000000);
    expect(result).toMatch(/₹1,00,000\.00/);
  });

  it('formats 3334 as ₹33.34', () => {
    const result = formatPaise(3334);
    expect(result).toMatch(/₹33\.34/);
  });

  it('formats 0 as ₹0.00', () => {
    const result = formatPaise(0);
    expect(result).toMatch(/₹0\.00/);
  });

  it('formats 100 as ₹1.00', () => {
    const result = formatPaise(100);
    expect(result).toMatch(/₹1\.00/);
  });

  it('formats 125050 as ₹1,250.50', () => {
    const result = formatPaise(125050);
    expect(result).toMatch(/₹1,250\.50/);
  });

  it('formats large amounts in Indian notation', () => {
    const result = formatPaise(240000000);
    // ₹24,00,000.00
    expect(result).toMatch(/₹24,00,000\.00/);
  });
});
