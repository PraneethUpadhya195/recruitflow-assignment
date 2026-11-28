import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks.ts';
import { deleteExpense } from '../store/index.ts';
import { selectBalances, selectMembers, selectFilteredExpenses, selectFilteredTotal } from '../store/selectors.ts';
import type { Category } from '../types/expense.ts';
import BalanceSummary from '../components/BalanceSummary/BalanceSummary.tsx';
import ExpenseTable from '../components/ExpenseTable/ExpenseTable.tsx';
import styles from './ExpensesPage.module.css';

// location.state type
interface LocationState {
  added?: boolean;
  description?: string;
}

export default function ExpensesPage() {
  const location = useLocation();
  const locationState = location.state as LocationState | null;

  const [bannerVisible, setBannerVisible] = useState(
    locationState?.added === true
  );
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);

  const dispatch = useAppDispatch();
  const balances = useAppSelector(selectBalances);
  const members = useAppSelector(selectMembers);
  const expenses = useAppSelector((state) => selectFilteredExpenses(state, activeCategory));
  const total = useAppSelector((state) => selectFilteredTotal(state, activeCategory));

  function handleDelete(id: string) {
    dispatch(deleteExpense(id));
  }

  function handleDismissBanner() {
    setBannerVisible(false);
  }

  return (
    <div>
      {bannerVisible && (
        <div role="status" className={styles.banner}>
          <span>
            ✓ Expense{locationState?.description ? ` "${locationState.description}"` : ''} added successfully!
          </span>
          <button
            type="button"
            onClick={handleDismissBanner}
            className={styles.bannerClose}
            aria-label="Dismiss notification"
          >
            ✕
          </button>
        </div>
      )}

      <h1 className={styles.heading}>Goa Trip Expenses</h1>

      <BalanceSummary balances={balances} />

      <ExpenseTable
        expenses={expenses}
        members={members}
        filteredTotal={total}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        onDelete={handleDelete}
      />
    </div>
  );
}
