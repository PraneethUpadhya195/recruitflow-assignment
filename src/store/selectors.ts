/**
 * store/selectors.ts – Memoized selectors for derived state.
 */

import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './index.ts';
import type { Category } from '../types/expense.ts';
import { computeBalances } from '../domain/balance.ts';

const selectMembers = (state: RootState) => state.trip.members;
const selectExpenses = (state: RootState) => state.trip.expenses;

/** Sorted expenses: newest date first, then newest id first (for ties). */
export const selectSortedExpenses = createSelector(selectExpenses, (expenses) =>
  [...expenses].sort((a, b) => {
    if (b.date !== a.date) return b.date.localeCompare(a.date);
    return b.id.localeCompare(a.id);
  })
);

/** Expenses filtered by category (null = all). */
export const selectFilteredExpenses = createSelector(
  [selectSortedExpenses, (_: RootState, category: Category | null) => category],
  (expenses, category) =>
    category === null ? expenses : expenses.filter((e) => e.category === category)
);

/** Total paise for a filtered list of expenses. */
export const selectFilteredTotal = createSelector(
  [selectSortedExpenses, (_: RootState, category: Category | null) => category],
  (expenses, category) => {
    const list = category === null ? expenses : expenses.filter((e) => e.category === category);
    return list.reduce((sum, e) => sum + e.amount, 0);
  }
);

/** Member balances. */
export const selectBalances = createSelector(
  [selectMembers, selectExpenses],
  (members, expenses) => computeBalances(members, expenses)
);

/** All members. */
export { selectMembers };
