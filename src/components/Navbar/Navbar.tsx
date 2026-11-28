import { NavLink } from 'react-router-dom';
import styles from './Navbar.module.css';

export default function Navbar() {
  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Main navigation">
        <span className={styles.brand}>✈️ Trip Splitter</span>
        <ul className={styles.links} role="list">
          <li>
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? `${styles.link} ${styles.active}` : styles.link
              }
              aria-current={undefined}
            >
              {({ isActive }) => (
                <span aria-current={isActive ? 'page' : undefined}>Expenses</span>
              )}
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/expenses/new"
              className={({ isActive }) =>
                isActive ? `${styles.link} ${styles.active}` : styles.link
              }
            >
              {({ isActive }) => (
                <span aria-current={isActive ? 'page' : undefined}>Add expense</span>
              )}
            </NavLink>
          </li>
        </ul>
      </nav>
    </header>
  );
}
