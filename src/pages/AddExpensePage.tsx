import { useAppSelector } from '../store/hooks.ts';
import { selectMembers } from '../store/selectors.ts';
import ExpenseForm from '../components/ExpenseForm/ExpenseForm.tsx';
import styles from './AddExpensePage.module.css';

export default function AddExpensePage() {
  const members = useAppSelector(selectMembers);

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Add expense</h1>
      <ExpenseForm members={members} />
    </div>
  );
}
