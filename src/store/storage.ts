/**
 * storage.ts – Safe localStorage read/write with schema guard.
 * Falls back to sample-data.json if localStorage is empty, corrupt, or invalid.
 */

import type { Category, Expense, Member, Split, TripData } from '../types/expense.ts';
import sampleData from '../data/sample-data.json';

const STORAGE_KEY = 'trip-splitter-data';

const VALID_CATEGORIES: readonly Category[] = [
  'Food',
  'Travel',
  'Stay',
  'Activities',
  'Other',
];

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function isCategory(val: unknown): val is Category {
  return typeof val === 'string' && VALID_CATEGORIES.some((c) => c === val);
}

function isMember(val: unknown): val is Member {
  if (!isRecord(val)) return false;
  return typeof val['id'] === 'string' && typeof val['name'] === 'string';
}

function isNumberRecord(val: unknown): val is Record<string, number> {
  if (!isRecord(val)) return false;
  return Object.values(val).every((v) => typeof v === 'number' && Number.isFinite(v));
}

function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every((item) => typeof item === 'string');
}

function isSplit(val: unknown): val is Split {
  if (!isRecord(val)) return false;
  if (val['type'] === 'equal') {
    return isStringArray(val['memberIds']);
  }
  if (val['type'] === 'exact' || val['type'] === 'percent') {
    return isNumberRecord(val['shares']);
  }
  return false;
}

function isExpense(val: unknown): val is Expense {
  if (!isRecord(val)) return false;
  return (
    typeof val['id'] === 'string' &&
    typeof val['description'] === 'string' &&
    typeof val['amount'] === 'number' &&
    Number.isFinite(val['amount']) &&
    typeof val['paidBy'] === 'string' &&
    typeof val['date'] === 'string' &&
    isCategory(val['category']) &&
    isSplit(val['split'])
  );
}

export function isTripData(val: unknown): val is TripData {
  if (!isRecord(val)) return false;
  return (
    Array.isArray(val['members']) &&
    val['members'].every(isMember) &&
    Array.isArray(val['expenses']) &&
    val['expenses'].every(isExpense)
  );
}

function getDefaultTripData(): TripData {
  if (isTripData(sampleData)) {
    return sampleData;
  }
  return { members: [], expenses: [] };
}

export function loadFromStorage(): TripData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultTripData();
    const parsed: unknown = JSON.parse(raw);
    if (!isTripData(parsed)) return getDefaultTripData();
    return parsed;
  } catch {
    return getDefaultTripData();
  }
}

export function saveToStorage(data: TripData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Quota exceeded or private mode — silently ignore
  }
}
