/**
 * validation.ts – Pure form validation returning field-level errors.
 * No React or Redux imports.
 */

import type { Category, Split } from '../types/expense.ts';
import { parseRupeesToPaise } from './money.ts';

export interface ValidationErrors {
  description?: string;
  amount?: string;
  paidBy?: string;
  date?: string;
  category?: string;
  split?: string;
  [key: string]: string | undefined;
}

export interface ExpenseFormValues {
  description: string;
  amount: string;         // raw string input in ₹
  paidBy: string;
  date: string;           // YYYY-MM-DD
  category: string;
  splitType: 'equal' | 'exact' | 'percent';
  equalMemberIds: string[];
  exactShares: Record<string, string>;  // memberId -> ₹ string
  percentShares: Record<string, string>; // memberId -> % string
}

const VALID_CATEGORIES: Category[] = ['Food', 'Travel', 'Stay', 'Activities', 'Other'];

function getTodayString(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function validateExpenseForm(values: ExpenseFormValues): ValidationErrors {
  const errors: ValidationErrors = {};

  // Description
  const desc = values.description.trim();
  if (!desc) {
    errors.description = 'Description is required.';
  } else if (desc.length > 60) {
    errors.description = 'Description must be at most 60 characters.';
  }

  // Amount
  const amountTrimmed = values.amount.trim();
  if (!amountTrimmed) {
    errors.amount = 'Amount is required.';
  } else if (!/^\d+(\.\d{1,2})?$/.test(amountTrimmed)) {
    errors.amount = 'Amount must be a valid number with at most 2 decimal places.';
  } else {
    const paise = parseRupeesToPaise(amountTrimmed);
    if (paise === null || paise <= 0) {
      errors.amount = 'Amount must be more than ₹0.';
    } else if (paise > 100000000) {
      errors.amount = 'Amount must be at most ₹10,00,000.';
    }
  }

  // Paid by
  if (!values.paidBy) {
    errors.paidBy = 'Please select who paid.';
  }

  // Date
  if (!values.date) {
    errors.date = 'Date is required.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(values.date)) {
    errors.date = 'Date must be in YYYY-MM-DD format.';
  } else if (values.date > getTodayString()) {
    errors.date = 'Date cannot be in the future.';
  }

  // Category
  if (!values.category || !VALID_CATEGORIES.includes(values.category as Category)) {
    errors.category = 'Please select a category.';
  }

  // Split
  const amountPaise = parseRupeesToPaise(values.amount.trim()) ?? 0;

  if (values.splitType === 'equal') {
    if (values.equalMemberIds.length === 0) {
      errors.split = 'At least one member must be selected.';
    }
  } else if (values.splitType === 'exact') {
    let total = 0;
    for (const val of Object.values(values.exactShares)) {
      const p = parseRupeesToPaise(val.trim() || '0');
      if (p === null) {
        errors.split = 'All exact amounts must be valid numbers (0 or more, up to 2 decimals).';
        break;
      }
      total += p;
    }
    if (!errors.split) {
      const diff = amountPaise - total;
      if (diff > 0) {
        errors.split = `₹${(diff / 100).toFixed(2)} left to assign.`;
      } else if (diff < 0) {
        errors.split = `₹${(Math.abs(diff) / 100).toFixed(2)} over.`;
      }
    }
  } else if (values.splitType === 'percent') {
    let totalBasisPoints = 0;
    for (const val of Object.values(values.percentShares)) {
      const trimmed = val.trim();
      // Treat empty as 0
      if (trimmed === '') {
        // zero — counts as 0
        continue;
      }
      if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) {
        errors.split = 'All percentages must be valid numbers with at most 2 decimal places.';
        break;
      }
      const pct = parseFloat(trimmed);
      if (pct < 0 || pct > 100) {
        errors.split = 'Each percentage must be between 0 and 100.';
        break;
      }
      totalBasisPoints += Math.round(pct * 100);
    }
    if (!errors.split && totalBasisPoints !== 10000) {
      errors.split = `Percentages must sum to exactly 100% (currently ${(totalBasisPoints / 100).toFixed(2)}%).`;
    }
  }

  return errors;
}

/**
 * Build a Split object from validated form values.
 * Assumes validation has already passed.
 */
export function buildSplit(
  splitType: 'equal' | 'exact' | 'percent',
  equalMemberIds: string[],
  exactShares: Record<string, string>,
  percentShares: Record<string, string>
): Split {
  if (splitType === 'equal') {
    return { type: 'equal', memberIds: equalMemberIds };
  }
  if (splitType === 'exact') {
    const shares: Record<string, number> = {};
    for (const [id, val] of Object.entries(exactShares)) {
      shares[id] = parseRupeesToPaise(val.trim() || '0') ?? 0;
    }
    return { type: 'exact', shares };
  }
  // percent
  const shares: Record<string, number> = {};
  for (const [id, val] of Object.entries(percentShares)) {
    shares[id] = parseFloat(val.trim());
  }
  return { type: 'percent', shares };
}
