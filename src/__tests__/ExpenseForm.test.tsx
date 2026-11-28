import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import tripReducer from '../store/tripSlice.ts';
import type { Member } from '../types/expense.ts';
import ExpenseForm from '../components/ExpenseForm/ExpenseForm.tsx';

const members: Member[] = [
  { id: 'm1', name: 'Aarav' },
  { id: 'm2', name: 'Diya' },
  { id: 'm3', name: 'Kabir' },
];

function makeStore() {
  return configureStore({
    reducer: { trip: tripReducer },
    preloadedState: {
      trip: { members, expenses: [] },
    },
  });
}

// Mock navigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

function renderForm() {
  const store = makeStore();
  render(
    <Provider store={store}>
      <MemoryRouter>
        <ExpenseForm members={members} />
      </MemoryRouter>
    </Provider>
  );
  return { store };
}

describe('ExpenseForm – validation on empty submit', () => {
  it('shows field errors and does not dispatch when form is empty', async () => {
    const { store } = renderForm();
    const user = userEvent.setup();

    // Clear the date field (default is today) and description
    await user.clear(screen.getByLabelText(/^Date/i));
    await user.clear(screen.getByRole('textbox', { name: /description/i }));

    await user.click(screen.getByRole('button', { name: /save expense/i }));

    expect(screen.getByText(/description is required/i)).toBeInTheDocument();
    expect(screen.getByText(/amount is required/i)).toBeInTheDocument();
    expect(screen.getByText(/please select who paid/i)).toBeInTheDocument();
    expect(screen.getByText(/date is required/i)).toBeInTheDocument();
    expect(screen.getByText(/please select a category/i)).toBeInTheDocument();

    // No expenses should have been added
    expect(store.getState().trip.expenses).toHaveLength(0);
  });
});

describe('ExpenseForm – valid equal split submission', () => {
  it('dispatches addExpense and navigates on valid submission', async () => {
    const { store } = renderForm();
    const user = userEvent.setup();

    await user.type(screen.getByRole('textbox', { name: /description/i }), 'Test dinner');
    // Use the specific Amount (₹) label
    await user.type(screen.getByRole('textbox', { name: /amount \(₹\)/i }), '300');
    await user.selectOptions(screen.getByRole('combobox', { name: /paid by/i }), 'm1');
    await user.selectOptions(screen.getByRole('combobox', { name: /category/i }), 'Food');

    // Split type is 'equal' by default; all members are pre-checked
    await user.click(screen.getByRole('button', { name: /save expense/i }));

    // Expense should be in the store
    const expenses = store.getState().trip.expenses;
    expect(expenses).toHaveLength(1);
    expect(expenses[0].description).toBe('Test dinner');
    expect(expenses[0].amount).toBe(30000); // ₹300 = 30000 paise
    expect(expenses[0].paidBy).toBe('m1');
    expect(expenses[0].split.type).toBe('equal');

    // Navigate should have been called with confirmation state
    expect(mockNavigate).toHaveBeenCalledWith('/', {
      state: { added: true, description: 'Test dinner' },
    });
  });
});

describe('ExpenseForm – exact split validation', () => {
  it('shows "left to assign" error when exact amounts do not sum to total', async () => {
    renderForm();
    const user = userEvent.setup();

    await user.type(screen.getByRole('textbox', { name: /description/i }), 'Hotel');
    await user.type(screen.getByRole('textbox', { name: /amount \(₹\)/i }), '100');
    await user.selectOptions(screen.getByRole('combobox', { name: /paid by/i }), 'm1');
    await user.selectOptions(screen.getByRole('combobox', { name: /category/i }), 'Stay');

    // Switch to Exact amounts
    await user.click(screen.getByRole('radio', { name: /exact amounts/i }));

    // Fill in only partial amounts (30 + 30 = 60, but total is 100)
    // The share inputs have label [MemberName] — use them directly
    await user.type(screen.getByRole('textbox', { name: /aarav/i }), '30');
    await user.type(screen.getByRole('textbox', { name: /diya/i }), '30');
    // m3 (Kabir) gets 0

    await user.click(screen.getByRole('button', { name: /save expense/i }));

    // Both the live feedback and the error message say "left to assign"
    // Use getAllByText to avoid "multiple elements" error
    const matches = screen.getAllByText(/left to assign/i);
    expect(matches.length).toBeGreaterThan(0);
  });
});

describe('ExpenseForm – percent split validation', () => {
  it('shows error when percentages do not sum to 100', async () => {
    renderForm();
    const user = userEvent.setup();

    await user.type(screen.getByRole('textbox', { name: /description/i }), 'Cab');
    await user.type(screen.getByRole('textbox', { name: /amount \(₹\)/i }), '200');
    await user.selectOptions(screen.getByRole('combobox', { name: /paid by/i }), 'm2');
    await user.selectOptions(screen.getByRole('combobox', { name: /category/i }), 'Travel');

    // Switch to Percentages
    await user.click(screen.getByRole('radio', { name: /percentages/i }));

    // Fill percentages that don't add up to 100 (40 + 30 = 70, not 100)
    await user.type(screen.getByRole('textbox', { name: /aarav/i }), '40');
    await user.type(screen.getByRole('textbox', { name: /diya/i }), '30');
    // Kabir (m3) stays empty = 0 -> total 70, not 100

    await user.click(screen.getByRole('button', { name: /save expense/i }));

    // Should show percent error — could be in feedback or error span
    expect(screen.getByText(/percentages must sum to exactly 100/i)).toBeInTheDocument();
  });
});
