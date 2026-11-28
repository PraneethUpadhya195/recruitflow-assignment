export type Category = 'Food' | 'Travel' | 'Stay' | 'Activities' | 'Other';

export interface Member {
  id: string;
  name: string;
}

export type Split =
  | { type: 'equal'; memberIds: string[] }
  | { type: 'exact'; shares: Record<string, number> }   // integer paise per memberId
  | { type: 'percent'; shares: Record<string, number> }; // percentage (0–100, up to 2 decimals) per memberId

export interface Expense {
  id: string;
  description: string;
  amount: number; // integer paise (e.g., ₹1,250.50 -> 125050)
  paidBy: string; // Member['id']
  date: string;   // YYYY-MM-DD
  category: Category;
  split: Split;
}

export interface TripData {
  members: Member[];
  expenses: Expense[];
}

export interface Balance {
  memberId: string;
  memberName: string;
  amount: number; // integer paise, positive = gets back, negative = owes
}

export type FormErrors = Partial<Record<string, string>>;

export interface SplitFormState {
  type: 'equal' | 'exact' | 'percent';
  equalMemberIds: string[];
  exactShares: Record<string, string>; // string inputs in ₹
  percentShares: Record<string, string>; // string inputs as %
}
