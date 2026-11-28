import { describe, it, expect } from 'vitest';
import { validateExpenseForm } from '../domain/validation.ts';
import type { ExpenseFormValues } from '../domain/validation.ts';

function baseValues(overrides: Partial<ExpenseFormValues> = {}): ExpenseFormValues {
  return {
    description: 'Test expense',
    amount: '100',
    paidBy: 'm1',
    date: '2026-03-12',
    category: 'Food',
    splitType: 'equal',
    equalMemberIds: ['m1', 'm2'],
    exactShares: { m1: '50', m2: '50' },
    percentShares: { m1: '50', m2: '50' },
    ...overrides,
  };
}

describe('validateExpenseForm – description', () => {
  it('requires description', () => {
    const errors = validateExpenseForm(baseValues({ description: '' }));
    expect(errors.description).toBeDefined();
  });

  it('rejects description > 60 chars', () => {
    const errors = validateExpenseForm(baseValues({ description: 'a'.repeat(61) }));
    expect(errors.description).toBeDefined();
  });

  it('accepts valid description', () => {
    const errors = validateExpenseForm(baseValues({ description: 'Villa booking' }));
    expect(errors.description).toBeUndefined();
  });
});

describe('validateExpenseForm – amount', () => {
  it('requires amount', () => {
    const errors = validateExpenseForm(baseValues({ amount: '' }));
    expect(errors.amount).toBeDefined();
  });

  it('returns "Amount must be more than ₹0" for negative', () => {
    // Negative values aren't parseable (parseRupeesToPaise rejects)
    const errors = validateExpenseForm(baseValues({ amount: '-5' }));
    expect(errors.amount).toBeDefined();
  });

  it('returns "Amount must be more than ₹0" for zero', () => {
    const errors = validateExpenseForm(baseValues({ amount: '0' }));
    expect(errors.amount).toMatch(/more than ₹0/);
  });

  it('rejects amount with more than 2 decimal places', () => {
    const errors = validateExpenseForm(baseValues({ amount: '1.123' }));
    expect(errors.amount).toBeDefined();
  });

  it('rejects amount > ₹10,00,000', () => {
    const errors = validateExpenseForm(baseValues({ amount: '1000001' }));
    expect(errors.amount).toBeDefined();
  });

  it('accepts valid amount', () => {
    const errors = validateExpenseForm(baseValues({ amount: '100.50' }));
    expect(errors.amount).toBeUndefined();
  });
});

describe('validateExpenseForm – date', () => {
  it('requires date', () => {
    const errors = validateExpenseForm(baseValues({ date: '' }));
    expect(errors.date).toBeDefined();
  });

  it('rejects future date', () => {
    const errors = validateExpenseForm(baseValues({ date: '2099-01-01' }));
    expect(errors.date).toMatch(/future/i);
  });

  it('accepts today date', () => {
    const d = new Date();
    const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const errors = validateExpenseForm(baseValues({ date: today }));
    expect(errors.date).toBeUndefined();
  });
});

describe('validateExpenseForm – split: equal', () => {
  it('rejects equal split with 0 members', () => {
    const errors = validateExpenseForm(
      baseValues({ splitType: 'equal', equalMemberIds: [] })
    );
    expect(errors.split).toBeDefined();
  });

  it('accepts equal split with members', () => {
    const errors = validateExpenseForm(
      baseValues({ splitType: 'equal', equalMemberIds: ['m1', 'm2'] })
    );
    expect(errors.split).toBeUndefined();
  });
});

describe('validateExpenseForm – split: exact', () => {
  it('shows "left to assign" when total < amount', () => {
    const errors = validateExpenseForm(
      baseValues({
        splitType: 'exact',
        amount: '100',
        exactShares: { m1: '37.50', m2: '50.00' },
      })
    );
    expect(errors.split).toMatch(/left to assign/i);
  });

  it('shows "over" when total > amount', () => {
    const errors = validateExpenseForm(
      baseValues({
        splitType: 'exact',
        amount: '100',
        exactShares: { m1: '70', m2: '50' },
      })
    );
    expect(errors.split).toMatch(/over/i);
  });

  it('accepts exact split that sums correctly', () => {
    const errors = validateExpenseForm(
      baseValues({
        splitType: 'exact',
        amount: '100',
        exactShares: { m1: '50', m2: '50' },
      })
    );
    expect(errors.split).toBeUndefined();
  });
});

describe('validateExpenseForm – split: percent', () => {
  it('rejects when percentages do not sum to 100', () => {
    const errors = validateExpenseForm(
      baseValues({
        splitType: 'percent',
        percentShares: { m1: '33.33', m2: '33.33', m3: '33.33' },
      })
    );
    expect(errors.split).toBeDefined();
  });

  it('accepts 33.33 + 33.33 + 33.34 = 100', () => {
    const errors = validateExpenseForm(
      baseValues({
        splitType: 'percent',
        percentShares: { m1: '33.33', m2: '33.33', m3: '33.34' },
      })
    );
    expect(errors.split).toBeUndefined();
  });

  it('accepts 50 + 50', () => {
    const errors = validateExpenseForm(
      baseValues({
        splitType: 'percent',
        percentShares: { m1: '50', m2: '50' },
      })
    );
    expect(errors.split).toBeUndefined();
  });
});
