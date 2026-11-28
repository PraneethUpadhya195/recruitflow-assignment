/**
 * split.ts – Pure domain: compute per-member paise shares for each split type.
 *
 * Key invariant: sum(shares) === expense.amount (in paise), always.
 * No React or Redux imports.
 */

/**
 * Result map: memberId -> integer paise owed.
 */
export type ShareMap = Record<string, number>;

/**
 * Equal split with deterministic remainder distribution.
 *
 * base = floor(amount / n)
 * remainder = amount % n
 * First `remainder` members (sorted by their position in the memberIds array) get base + 1.
 *
 * Example: 10000 paise / 3 members -> [3334, 3333, 3333]
 */
export function computeEqualShares(
  amountPaise: number,
  memberIds: string[]
): ShareMap {
  const n = memberIds.length;
  if (n === 0) return {};

  const base = Math.floor(amountPaise / n);
  const remainder = amountPaise % n;
  const result: ShareMap = {};

  memberIds.forEach((id, index) => {
    result[id] = base + (index < remainder ? 1 : 0);
  });

  return result;
}

/**
 * Exact split: shares are already provided in integer paise.
 * Just returns a copy of the input.
 */
export function computeExactShares(shares: Record<string, number>): ShareMap {
  return { ...shares };
}

/**
 * Percent split using the Largest Remainder Method (Hamilton method).
 *
 * 1. Compute exact fractional share for each member: (amount * percent) / 100
 * 2. Take floor of each.
 * 3. Distribute remaining paise (amount - sum(floors)) one at a time
 *    to members with largest fractional remainders (tie-break by memberId ascending).
 *
 * This guarantees sum(result) === amountPaise with zero lost/invented paise.
 */
export function computePercentShares(
  amountPaise: number,
  shares: Record<string, number>
): ShareMap {
  const memberIds = Object.keys(shares);

  // Compute floor amounts and fractional remainders
  type Entry = { id: string; floor: number; frac: number };
  const entries: Entry[] = memberIds.map((id) => {
    const exact = (amountPaise * shares[id]) / 100;
    const floor = Math.floor(exact);
    return { id, floor, frac: exact - floor };
  });

  const sumFloors = entries.reduce((acc, e) => acc + e.floor, 0);
  let leftover = amountPaise - sumFloors;

  // Sort descending by fractional remainder; tie-break ascending by memberId
  entries.sort((a, b) => {
    if (b.frac !== a.frac) return b.frac - a.frac;
    return a.id < b.id ? -1 : 1;
  });

  const result: ShareMap = {};
  for (const entry of entries) {
    result[entry.id] = entry.floor + (leftover > 0 ? 1 : 0);
    if (leftover > 0) leftover--;
  }

  return result;
}

/**
 * Human-readable split summary for the expense table.
 */
export function splitSummary(split: { type: string; memberIds?: string[]; shares?: Record<string, number> }): string {
  if (split.type === 'equal' && split.memberIds) {
    return `Equally, ${split.memberIds.length} ${split.memberIds.length === 1 ? 'person' : 'people'}`;
  }
  if (split.type === 'exact' && split.shares) {
    const count = Object.keys(split.shares).length;
    return `Exact, ${count} ${count === 1 ? 'person' : 'people'}`;
  }
  if (split.type === 'percent' && split.shares) {
    const count = Object.keys(split.shares).length;
    return `Percent, ${count} ${count === 1 ? 'person' : 'people'}`;
  }
  return '';
}
