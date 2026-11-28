/**
 * tripSlice.ts – Redux Toolkit slice for members and expenses.
 */

import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { Expense, Member } from '../types/expense.ts';

interface TripState {
  members: Member[];
  expenses: Expense[];
}

const initialState: TripState = {
  members: [],
  expenses: [],
};

const tripSlice = createSlice({
  name: 'trip',
  initialState,
  reducers: {
    setTripData(state, action: PayloadAction<{ members: Member[]; expenses: Expense[] }>) {
      state.members = action.payload.members;
      state.expenses = action.payload.expenses;
    },
    addExpense(state, action: PayloadAction<Expense>) {
      state.expenses.push(action.payload);
    },
    deleteExpense(state, action: PayloadAction<string>) {
      state.expenses = state.expenses.filter((e) => e.id !== action.payload);
    },
  },
});

export const { setTripData, addExpense, deleteExpense } = tripSlice.actions;
export default tripSlice.reducer;
