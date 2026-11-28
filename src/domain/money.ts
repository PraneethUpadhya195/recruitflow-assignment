/**
 * money.ts – Pure domain utilities for Indian currency.
 *
 * All internal math uses integer paise (100 paise = ₹1.00) to avoid
 * floating-point drift. No React or Redux imports here.
 */

/**
 * Parse a rupee string (e.g. "1250.50") to integer paise.
 * Returns null if invalid (non-numeric, more than 2 decimal places, negative, or empty).
 */
export function parseRupeesToPaise(input: string): number | null {
  const trimmed = input.trim();
  if (trimmed === '') return null;

  // Allow optional leading minus for detection (we reject negatives below)
  if (!/^-?\d+(\.\d{1,2})?$/.test(trimmed)) return null;

  const value = parseFloat(trimmed);
  if (!isFinite(value)) return null;
  if (value < 0) return null;

  // Round to avoid floating-point drift at the paise level
  return Math.round(value * 100);
}

/**
 * Parse a rupee string and return null for any value <= 0 or > 10,00,000.
 */
export function parseRupeesToPaiseStrict(input: string): number | null {
  const paise = parseRupeesToPaise(input);
  if (paise === null) return null;
  if (paise <= 0) return null;
  if (paise > 100000000) return null; // ₹10,00,000 = 100000000 paise
  return paise;
}

/**
 * Format integer paise as Indian currency string.
 * e.g. 10000000 -> "₹1,00,000.00", 3334 -> "₹33.34", 0 -> "₹0.00"
 */
export function formatPaise(paise: number): string {
  const rupees = paise / 100;
  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(rupees);
  // Normalize: some environments emit "₹ 1,00,000.00" with a space; remove it.
  return formatted.replace(/^₹\s/, '₹');
}

/**
 * Format absolute paise value (always positive display).
 */
export function formatAbsPaise(paise: number): string {
  return formatPaise(Math.abs(paise));
}
