import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar/Navbar.tsx';
import ExpensesPage from './pages/ExpensesPage.tsx';
import AddExpensePage from './pages/AddExpensePage.tsx';
import NotFoundPage from './pages/NotFoundPage.tsx';
import styles from './App.module.css';

export default function App() {
  return (
    <div className={styles.appShell}>
      <Navbar />
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<ExpensesPage />} />
          <Route path="/expenses/new" element={<AddExpensePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </div>
  );
}
