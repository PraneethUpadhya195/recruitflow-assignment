/**
 * balance.ts – Compute net paise balance per member from a list of expenses.
 *
 * balance(member) = totalPaidBy(member) - totalShareOf(member)
 * Zero-sum invariant: sum(all balances) === 0
 *
 * No React or Redux imports.
 */

import type { Expense, Member, Balance } from '../types/expense.ts';
import { computeEqualShares, computePercentShares } from './split.ts';

/**
 * Get the paise share map for a single expense.
 */
function getShareMap(expense: Expense): Record<string, number> {
  const { split, amount } = expense;
  if (split.type === 'equal') {
    return computeEqualShares(amount, split.memberIds);
  }
  if (split.type === 'exact') {
    return { ...split.shares };
  }
  // percent
  return computePercentShares(amount, split.shares);
}

/**
 * Compute net paise balance for each member.
 * Returns one Balance entry per member (even if zero).
 */
export function computeBalances(members: Member[], expenses: Expense[]): Balance[] {
  const paid: Record<string, number> = {};
  const owed: Record<string, number> = {};

  for (const member of members) {
    paid[member.id] = 0;
    owed[member.id] = 0;
  }

  for (const expense of expenses) {
    // Credit payer
    if (paid[expense.paidBy] !== undefined) {
      paid[expense.paidBy] += expense.amount;
    }

    // Debit each member in the split
    const shares = getShareMap(expense);
    for (const [memberId, share] of Object.entries(shares)) {
      if (owed[memberId] !== undefined) {
        owed[memberId] += share;
      }
    }
  }

  return members.map((member) => ({
    memberId: member.id,
    memberName: member.name,
    amount: (paid[member.id] ?? 0) - (owed[member.id] ?? 0),
  }));
}
