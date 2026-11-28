import { describe, it, expect } from 'vitest';
import { computeBalances } from '../domain/balance.ts';
import type { Member, Expense } from '../types/expense.ts';
import sampleData from '../data/sample-data.json';

const members: Member[] = sampleData.members;
const expenses: Expense[] = sampleData.expenses as Expense[];

describe('computeBalances', () => {
  it('balances from sample data sum to exactly 0', () => {
    const balances = computeBalances(members, expenses);
    const sum = balances.reduce((acc, b) => acc + b.amount, 0);
    expect(sum).toBe(0);
  });

  it('payer not in split: Meera paid Groceries but only Aarav/Diya/Kabir share it', () => {
    // e5: amount=100000, paidBy=m4 (Meera), split equal among m1/m2/m3
    const e5Only = expenses.filter((e) => e.id === 'e5');
    expect(e5Only).toHaveLength(1);
    const balances = computeBalances(members, e5Only);

    const meera = balances.find((b) => b.memberId === 'm4');
    const aarav = balances.find((b) => b.memberId === 'm1');
    const diya = balances.find((b) => b.memberId === 'm2');
    const kabir = balances.find((b) => b.memberId === 'm3');
    const rohan = balances.find((b) => b.memberId === 'm5');

    // Meera paid 100000 and owes nothing (not in split) => net +100000
    expect(meera?.amount).toBe(100000);
    // Aarav/Diya/Kabir each owe 1/3 of 100000. With remainder rule: 33334, 33333, 33333
    expect(aarav?.amount).toBe(-33334);
    expect(diya?.amount).toBe(-33333);
    expect(kabir?.amount).toBe(-33333);
    // Rohan neither paid nor is in split => 0
    expect(rohan?.amount).toBe(0);
  });

  it('zero-sum invariant holds for single expense', () => {
    for (const expense of expenses) {
      const balances = computeBalances(members, [expense]);
      const sum = balances.reduce((acc, b) => acc + b.amount, 0);
      expect(sum).toBe(0);
    }
  });

  it('handles empty expenses list', () => {
    const balances = computeBalances(members, []);
    expect(balances.every((b) => b.amount === 0)).toBe(true);
  });
});
