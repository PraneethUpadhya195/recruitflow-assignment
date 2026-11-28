import { describe, it, expect } from 'vitest';
import { computeEqualShares, computeExactShares, computePercentShares } from '../domain/split.ts';

describe('computeEqualShares', () => {
  it('splits ₹100 (10000 paise) among 3 people with deterministic remainder', () => {
    const result = computeEqualShares(10000, ['m1', 'm2', 'm3']);
    expect(result['m1']).toBe(3334);
    expect(result['m2']).toBe(3333);
    expect(result['m3']).toBe(3333);
    const sum = Object.values(result).reduce((a, b) => a + b, 0);
    expect(sum).toBe(10000);
  });

  it('splits evenly when divisible', () => {
    const result = computeEqualShares(30000, ['m1', 'm2', 'm3']);
    expect(result['m1']).toBe(10000);
    expect(result['m2']).toBe(10000);
    expect(result['m3']).toBe(10000);
  });

  it('returns empty map for empty member list', () => {
    expect(computeEqualShares(10000, [])).toEqual({});
  });

  it('assigns all to single member', () => {
    const result = computeEqualShares(10000, ['m1']);
    expect(result['m1']).toBe(10000);
  });

  it('zero-loss: sum always equals amount', () => {
    for (const n of [2, 3, 4, 5, 7]) {
      const memberIds = Array.from({ length: n }, (_, i) => `m${i}`);
      const amount = 100001;
      const result = computeEqualShares(amount, memberIds);
      const sum = Object.values(result).reduce((a, b) => a + b, 0);
      expect(sum).toBe(amount);
    }
  });
});

describe('computeExactShares', () => {
  it('returns exact paise shares', () => {
    const shares = { m3: 350000, m4: 350000, m5: 350000 };
    const result = computeExactShares(shares);
    expect(result).toEqual(shares);
  });
});

describe('computePercentShares', () => {
  it('splits 149999 paise at 33.33/33.33/33.34 with zero lost paise', () => {
    const result = computePercentShares(149999, { m1: 33.33, m2: 33.33, m3: 33.34 });
    const sum = Object.values(result).reduce((a, b) => a + b, 0);
    expect(sum).toBe(149999);
  });

  it('splits 200000 paise at 50/25/25', () => {
    const result = computePercentShares(200000, { m5: 50, m1: 25, m2: 25 });
    expect(result['m5']).toBe(100000);
    expect(result['m1']).toBe(50000);
    expect(result['m2']).toBe(50000);
    const sum = Object.values(result).reduce((a, b) => a + b, 0);
    expect(sum).toBe(200000);
  });

  it('zero-loss invariant for various amounts and percents', () => {
    const cases: Array<[number, Record<string, number>]> = [
      [100, { m1: 33.33, m2: 33.33, m3: 33.34 }],
      [1, { m1: 50, m2: 50 }],
      [3, { m1: 33.33, m2: 33.33, m3: 33.34 }],
    ];
    for (const [amount, pct] of cases) {
      const result = computePercentShares(amount, pct);
      const sum = Object.values(result).reduce((a, b) => a + b, 0);
      expect(sum).toBe(amount);
    }
  });
});
