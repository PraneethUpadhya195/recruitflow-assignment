import { useState, useId } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Member, Category } from '../../types/expense.ts';
import { validateExpenseForm, buildSplit, type ValidationErrors } from '../../domain/validation.ts';
import { parseRupeesToPaise } from '../../domain/money.ts';
import { addExpense } from '../../store/index.ts';
import { useAppDispatch } from '../../store/hooks.ts';
import styles from './ExpenseForm.module.css';

const CATEGORIES: Category[] = ['Food', 'Travel', 'Stay', 'Activities', 'Other'];
const SPLIT_TYPES = [
  { value: 'equal' as const, label: 'Equally' },
  { value: 'exact' as const, label: 'Exact amounts' },
  { value: 'percent' as const, label: 'Percentages' },
];

function getTodayString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

interface Props {
  members: Member[];
}

export default function ExpenseForm({ members }: Props) {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const uid = useId();

  // Form state
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [date, setDate] = useState(getTodayString());
  const [category, setCategory] = useState<string>('');
  const [splitType, setSplitType] = useState<'equal' | 'exact' | 'percent'>('equal');

  // Split state
  const [equalMemberIds, setEqualMemberIds] = useState<string[]>(members.map((m) => m.id));
  const [exactShares, setExactShares] = useState<Record<string, string>>(
    Object.fromEntries(members.map((m) => [m.id, '']))
  );
  const [percentShares, setPercentShares] = useState<Record<string, string>>(
    Object.fromEntries(members.map((m) => [m.id, '']))
  );

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitted, setSubmitted] = useState(false);

  // Live feedback for exact/percent
  const amountPaise = parseRupeesToPaise(amount.trim()) ?? 0;

  function getExactTotal(): number {
    return Object.values(exactShares).reduce((sum, v) => {
      const p = parseRupeesToPaise(v.trim() || '0');
      return sum + (p ?? 0);
    }, 0);
  }

  function getPercentTotal(): number {
    return Object.values(percentShares).reduce((sum, v) => {
      const pct = parseFloat(v.trim());
      return sum + (isNaN(pct) ? 0 : Math.round(pct * 100));
    }, 0);
  }

  function toggleEqualMember(id: string) {
    setEqualMemberIds((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);

    const validationErrors = validateExpenseForm({
      description,
      amount,
      paidBy,
      date,
      category,
      splitType,
      equalMemberIds,
      exactShares,
      percentShares,
    });

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    const paise = parseRupeesToPaise(amount.trim());
    if (paise === null) return;

    const split = buildSplit(splitType, equalMemberIds, exactShares, percentShares);

    dispatch(
      addExpense({
        id: crypto.randomUUID(),
        description: description.trim(),
        amount: paise,
        paidBy,
        date,
        category: category as Category,
        split,
      })
    );

    void navigate('/', { state: { added: true, description: description.trim() } });
  }

  function handleCancel() {
    void navigate('/');
  }

  const exactDiff = amountPaise - getExactTotal();
  const percentBP = getPercentTotal();

  return (
    <form
      className={styles.form}
      onSubmit={handleSave}
      noValidate
      aria-label="Add expense form"
    >
      {submitted && Object.keys(errors).length > 0 && (
        <div role="alert" className={styles.errorSummary}>
          Please fix the errors below before saving.
        </div>
      )}

      {/* Description */}
      <div className={styles.field}>
        <label htmlFor={`${uid}-desc`} className={styles.label}>
          Description <span aria-hidden="true" className={styles.required}>*</span>
        </label>
        <input
          id={`${uid}-desc`}
          type="text"
          className={`${styles.input} ${errors.description ? styles.inputError : ''}`}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={80}
          aria-describedby={errors.description ? `${uid}-desc-err` : undefined}
          aria-invalid={errors.description ? 'true' : undefined}
          autoComplete="off"
        />
        {errors.description && (
          <span id={`${uid}-desc-err`} className={styles.errorMsg} role="alert">
            {errors.description}
          </span>
        )}
      </div>

      {/* Amount */}
      <div className={styles.field}>
        <label htmlFor={`${uid}-amount`} className={styles.label}>
          Amount (₹) <span aria-hidden="true" className={styles.required}>*</span>
        </label>
        <input
          id={`${uid}-amount`}
          type="text"
          inputMode="decimal"
          className={`${styles.input} ${errors.amount ? styles.inputError : ''}`}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          aria-describedby={errors.amount ? `${uid}-amount-err` : undefined}
          aria-invalid={errors.amount ? 'true' : undefined}
          placeholder="0.00"
        />
        {errors.amount && (
          <span id={`${uid}-amount-err`} className={styles.errorMsg} role="alert">
            {errors.amount}
          </span>
        )}
      </div>

      {/* Paid by */}
      <div className={styles.field}>
        <label htmlFor={`${uid}-paidby`} className={styles.label}>
          Paid by <span aria-hidden="true" className={styles.required}>*</span>
        </label>
        <select
          id={`${uid}-paidby`}
          className={`${styles.select} ${errors.paidBy ? styles.inputError : ''}`}
          value={paidBy}
          onChange={(e) => setPaidBy(e.target.value)}
          aria-describedby={errors.paidBy ? `${uid}-paidby-err` : undefined}
          aria-invalid={errors.paidBy ? 'true' : undefined}
        >
          <option value="">Select a member…</option>
          {members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        {errors.paidBy && (
          <span id={`${uid}-paidby-err`} className={styles.errorMsg} role="alert">
            {errors.paidBy}
          </span>
        )}
      </div>

      {/* Date */}
      <div className={styles.field}>
        <label htmlFor={`${uid}-date`} className={styles.label}>
          Date <span aria-hidden="true" className={styles.required}>*</span>
        </label>
        <input
          id={`${uid}-date`}
          type="date"
          className={`${styles.input} ${errors.date ? styles.inputError : ''}`}
          value={date}
          onChange={(e) => setDate(e.target.value)}
          max={getTodayString()}
          aria-describedby={errors.date ? `${uid}-date-err` : undefined}
          aria-invalid={errors.date ? 'true' : undefined}
        />
        {errors.date && (
          <span id={`${uid}-date-err`} className={styles.errorMsg} role="alert">
            {errors.date}
          </span>
        )}
      </div>

      {/* Category */}
      <div className={styles.field}>
        <label htmlFor={`${uid}-cat`} className={styles.label}>
          Category <span aria-hidden="true" className={styles.required}>*</span>
        </label>
        <select
          id={`${uid}-cat`}
          className={`${styles.select} ${errors.category ? styles.inputError : ''}`}
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-describedby={errors.category ? `${uid}-cat-err` : undefined}
          aria-invalid={errors.category ? 'true' : undefined}
        >
          <option value="">Select a category…</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        {errors.category && (
          <span id={`${uid}-cat-err`} className={styles.errorMsg} role="alert">
            {errors.category}
          </span>
        )}
      </div>

      {/* Split Type */}
      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>
          Split type <span aria-hidden="true" className={styles.required}>*</span>
        </legend>
        <div className={styles.splitTabs} role="group" aria-label="Split type">
          {SPLIT_TYPES.map((st) => (
            <label key={st.value} className={styles.splitTabLabel}>
              <input
                type="radio"
                name="splitType"
                value={st.value}
                checked={splitType === st.value}
                onChange={() => setSplitType(st.value)}
                className={styles.radioInput}
              />
              <span className={`${styles.splitTab} ${splitType === st.value ? styles.splitTabActive : ''}`}>
                {st.label}
              </span>
            </label>
          ))}
        </div>

        {/* Equal */}
        {splitType === 'equal' && (
          <div className={styles.splitSection}>
            <p className={styles.splitHint}>Select who shares this expense equally:</p>
            <div className={styles.checkboxGroup}>
              {members.map((m) => (
                <label key={m.id} className={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={equalMemberIds.includes(m.id)}
                    onChange={() => toggleEqualMember(m.id)}
                    className={styles.checkbox}
                  />
                  {m.name}
                  {equalMemberIds.includes(m.id) && amountPaise > 0 && equalMemberIds.length > 0 && (
                    <span className={styles.preview}>
                      {` ≈ ₹${((amountPaise / equalMemberIds.length) / 100).toFixed(2)}`}
                    </span>
                  )}
                </label>
              ))}
            </div>
          </div>
        )}

        {/* Exact */}
        {splitType === 'exact' && (
          <div className={styles.splitSection}>
            <p className={styles.splitHint}>Enter each member's exact amount in ₹:</p>
            <div className={styles.sharesGrid}>
              {members.map((m) => (
                <div key={m.id} className={styles.shareRow}>
                  <label htmlFor={`${uid}-exact-${m.id}`} className={styles.shareLabel}>
                    {m.name}
                  </label>
                  <input
                    id={`${uid}-exact-${m.id}`}
                    type="text"
                    inputMode="decimal"
                    className={styles.shareInput}
                    value={exactShares[m.id] ?? ''}
                    onChange={(e) =>
                      setExactShares((prev) => ({ ...prev, [m.id]: e.target.value }))
                    }
                    placeholder="0.00"
                  />
                </div>
              ))}
            </div>
            {amountPaise > 0 && (
              <p className={`${styles.feedback} ${exactDiff !== 0 ? styles.feedbackWarn : styles.feedbackOk}`}>
                {exactDiff > 0
                  ? `₹${(exactDiff / 100).toFixed(2)} left to assign`
                  : exactDiff < 0
                  ? `₹${(Math.abs(exactDiff) / 100).toFixed(2)} over`
                  : '✓ Amounts sum correctly'}
              </p>
            )}
          </div>
        )}

        {/* Percent */}
        {splitType === 'percent' && (
          <div className={styles.splitSection}>
            <p className={styles.splitHint}>Enter each member's percentage (must sum to 100%):</p>
            <div className={styles.sharesGrid}>
              {members.map((m) => (
                <div key={m.id} className={styles.shareRow}>
                  <label htmlFor={`${uid}-pct-${m.id}`} className={styles.shareLabel}>
                    {m.name}
                  </label>
                  <div className={styles.percentInput}>
                    <input
                      id={`${uid}-pct-${m.id}`}
                      type="text"
                      inputMode="decimal"
                      className={styles.shareInput}
                      value={percentShares[m.id] ?? ''}
                      onChange={(e) =>
                        setPercentShares((prev) => ({ ...prev, [m.id]: e.target.value }))
                      }
                      placeholder="0"
                    />
                    <span className={styles.percentSign}>%</span>
                  </div>
                </div>
              ))}
            </div>
            <p className={`${styles.feedback} ${percentBP !== 10000 ? styles.feedbackWarn : styles.feedbackOk}`}>
              {percentBP === 10000
                ? '✓ Percentages sum to 100%'
                : `Total: ${(percentBP / 100).toFixed(2)}% (need exactly 100%)`}
            </p>
          </div>
        )}

        {errors.split && (
          <span className={styles.errorMsg} role="alert">
            {errors.split}
          </span>
        )}
      </fieldset>

      {/* Actions */}
      <div className={styles.actions}>
        <button type="button" className={styles.cancelBtn} onClick={handleCancel}>
          Cancel
        </button>
        <button type="submit" className={styles.saveBtn}>
          Save expense
        </button>
      </div>
    </form>
  );
}
