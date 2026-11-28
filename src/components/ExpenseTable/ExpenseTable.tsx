import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Expense, Category, Member } from '../../types/expense.ts';
import { formatPaise } from '../../domain/money.ts';
import { splitSummary } from '../../domain/split.ts';
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog.tsx';
import styles from './ExpenseTable.module.css';

const CATEGORIES: (Category | 'All')[] = ['All', 'Food', 'Travel', 'Stay', 'Activities', 'Other'];

interface Props {
  expenses: Expense[];
  members: Member[];
  filteredTotal: number;
  activeCategory: Category | null;
  onCategoryChange: (cat: Category | null) => void;
  onDelete: (id: string) => void;
}

function getMemberName(members: Member[], id: string): string {
  return members.find((m) => m.id === id)?.name ?? id;
}

export default function ExpenseTable({
  expenses,
  members,
  filteredTotal,
  activeCategory,
  onCategoryChange,
  onDelete,
}: Props) {
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  function handleDeleteClick(id: string) {
    setDeleteTarget(id);
  }

  function handleConfirmDelete() {
    if (deleteTarget !== null) {
      onDelete(deleteTarget);
      setDeleteTarget(null);
    }
  }

  function handleCancelDelete() {
    setDeleteTarget(null);
  }

  const targetExpense = expenses.find((e) => e.id === deleteTarget);

  return (
    <section className={styles.section}>
      <div className={styles.toolbar}>
        <div className={styles.filterGroup} role="group" aria-label="Filter by category">
          {CATEGORIES.map((cat) => {
            const isActive = cat === 'All' ? activeCategory === null : activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                className={`${styles.filterBtn} ${isActive ? styles.filterActive : ''}`}
                onClick={() => onCategoryChange(cat === 'All' ? null : cat)}
                aria-pressed={isActive}
              >
                {cat}
              </button>
            );
          })}
        </div>
        <div className={styles.total}>
          Total: <strong>{formatPaise(filteredTotal)}</strong>
        </div>
      </div>

      {expenses.length === 0 && activeCategory !== null ? (
        <div className={styles.empty} role="status">
          <p>No expenses in <strong>{activeCategory}</strong>.</p>
        </div>
      ) : expenses.length === 0 ? (
        <div className={styles.empty} role="status">
          <p>No expenses yet.</p>
          <Link to="/expenses/new" className={styles.addLink}>
            Add your first expense →
          </Link>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table} aria-label="Expenses">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Description</th>
                <th scope="col">Category</th>
                <th scope="col">Paid by</th>
                <th scope="col">Amount</th>
                <th scope="col">Split</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((expense) => (
                <tr key={expense.id} className={styles.row}>
                  <td data-label="Date">{expense.date}</td>
                  <td data-label="Description" className={styles.description}>{expense.description}</td>
                  <td data-label="Category">
                    <span className={`${styles.badge} ${styles[`badge${expense.category}`]}`}>
                      {expense.category}
                    </span>
                  </td>
                  <td data-label="Paid by">{getMemberName(members, expense.paidBy)}</td>
                  <td data-label="Amount" className={styles.amount}>{formatPaise(expense.amount)}</td>
                  <td data-label="Split">{splitSummary(expense.split)}</td>
                  <td data-label="Actions">
                    <button
                      type="button"
                      className={styles.deleteBtn}
                      onClick={() => handleDeleteClick(expense.id)}
                      aria-label={`Delete expense: ${expense.description}`}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {deleteTarget !== null && (
        <ConfirmDialog
          title="Delete expense?"
          message={`Are you sure you want to delete "${targetExpense?.description ?? ''}"? This cannot be undone.`}
          confirmLabel="Delete"
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}
    </section>
  );
}
