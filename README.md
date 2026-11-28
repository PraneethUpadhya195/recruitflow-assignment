<<<<<<< HEAD
# recruitflow-assignment
This is an assignment repo given by RecruitFlow.
=======
# Trip Splitter

A strictly typed React + Redux Toolkit + TypeScript web application for splitting shared trip expenses among friends. Data persists in `localStorage` and calculates exact balances down to the last paisa.

## How to Run

```bash
npm install
npm run dev        # Start Vite dev server at http://localhost:5173
npm run test       # Run Vitest unit + integration test suite
npm run typecheck  # TypeScript check (0 errors)
npm run lint       # ESLint check (0 errors)
npm run build      # Production build to dist/
```

**All requirements are complete.** Both routes (`/` and `/expenses/new`) plus the 404 fallback are implemented, all three split modes (equal, exact, percent) work with live validation, balances update immediately, and all checks pass.

## Three Architectural Decisions

### 1. Redux vs. Local State Boundary

Persistent domain data (`members`, `expenses`) lives in Redux Toolkit (`tripSlice`). Derived values (member balances, newest-first sorted expenses, category-filtered lists, and totals) are computed via memoized `createSelector` selectors in `src/store/selectors.ts` rather than stored redundantly. Ephemeral UI state — form inputs, validation errors, active category filter, delete confirmation target, and flash banner — stays in local React state.

### 2. `localStorage` Persistence with Schema Guard

`src/store/storage.ts` validates data loaded from `localStorage` using pure runtime type-guard functions (`isTripData`, `isExpense`, `isSplit`) without `as` casts. Missing, corrupt, or invalid data gracefully falls back to `src/data/sample-data.json`. Updates persist via `store.subscribe`, wrapped in `try/catch` to handle quota or private-browsing errors safely.

### 3. Deterministic Paisa Remainder Distribution

All monetary calculations use **integer paise** (`100` paise = `₹1.00`) to prevent floating-point drift.

- **Equal split:** `base = Math.floor(amount / n)`, `remainder = amount % n`. The first `remainder` members in `memberIds` receive `base + 1` paise; the rest receive `base`.
- **Percent split:** Uses the **Largest Remainder Method** (Hamilton method). Each member receives `Math.floor((amount * percent) / 100)`, and remaining paise are distributed `+1` at a time to members with the largest fractional remainders (tie-broken ascending by `memberId`), guaranteeing `sum(shares) === amount`.

## What I Would Improve With Another Day

- **Edit expenses:** Add an edit flow alongside add/delete.
- **Debt settlement graph:** Compute a minimized "who pays whom" settlement plan from net balances.
- **Custom trip members:** Allow adding or removing trip participants dynamically.
- **End-to-end tests:** Add Playwright tests covering full multi-page persistence across reloads.

## How AI Tools Were Used

An AI coding assistant was used to scaffold the Vite + TypeScript project, CSS Modules, and Vitest/RTL test files, while money arithmetic, remainder distribution rules, Redux state boundaries, and validation behavior were verified and refined against the specification.
>>>>>>> 5e9fb47 (Initial commit)
