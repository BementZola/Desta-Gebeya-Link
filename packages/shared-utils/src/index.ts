/**
 * @desta/shared-utils - framework-agnostic helpers shared across apps.
 */

/** Format an amount as Ethiopian Birr. */
export function formatBirr(amount: number): string {
  return new Intl.NumberFormat('en-ET', {
    style: 'currency',
    currency: 'ETB',
    minimumFractionDigits: 2,
  }).format(amount);
}

/** Generate a mock Telebirr-style transaction id. */
export function generateTransactionId(prefix = 'TBIRR'): string {
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

/** Generate a numeric OTP of the given length (default 6). */
export function generateOtp(length = 6): string {
  let code = '';
  for (let i = 0; i < length; i++) code += Math.floor(Math.random() * 10);
  return code;
}

/** Basic email format check. */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
