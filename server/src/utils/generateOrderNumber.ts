import crypto from 'node:crypto';

/**
 * Generates an unpredictable, human-readable FitCart order number,
 * e.g., FC-20261218-9F4A1C2E.
 */
export function generateOrderNumber(date = new Date()): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const suffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `FC-${year}${month}${day}-${suffix}`;
}
