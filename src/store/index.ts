/**
 * store/index.ts – Configure the Redux store with localStorage persistence.
 */

import { configureStore } from '@reduxjs/toolkit';
import tripReducer from './tripSlice.ts';
import { loadFromStorage, saveToStorage } from './storage.ts';

export { addExpense, deleteExpense } from './tripSlice.ts';

const preloadedData = loadFromStorage();

export const store = configureStore({
  reducer: {
    trip: tripReducer,
  },
  preloadedState: {
    trip: {
      members: preloadedData.members,
      expenses: preloadedData.expenses,
    },
  },
});

// Persist on every state change
store.subscribe(() => {
  const state = store.getState();
  saveToStorage({
    members: state.trip.members,
    expenses: state.trip.expenses,
  });
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
