import type { Balance } from '../../types/expense.ts';
import { formatAbsPaise } from '../../domain/money.ts';
import styles from './BalanceSummary.module.css';

interface Props {
  balances: Balance[];
}

export default function BalanceSummary({ balances }: Props) {
  return (
    <section className={styles.section} aria-label="Member balances">
      <h2 className={styles.heading}>Balances</h2>
      <ul className={styles.list} role="list">
        {balances.map((b) => {
          const isPositive = b.amount > 0;
          const isNegative = b.amount < 0;
          return (
            <li
              key={b.memberId}
              className={`${styles.card} ${isPositive ? styles.positive : ''} ${isNegative ? styles.negative : ''}`}
            >
              <span className={styles.name}>{b.memberName}</span>
              <span className={styles.status}>
                {isPositive && (
                  <span className={styles.getsBack}>
                    gets back {formatAbsPaise(b.amount)}
                  </span>
                )}
                {isNegative && (
                  <span className={styles.owes}>
                    owes {formatAbsPaise(b.amount)}
                  </span>
                )}
                {!isPositive && !isNegative && (
                  <span className={styles.settled}>settled up</span>
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
