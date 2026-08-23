/**
 * Money formatting. Every figure Stashfam shows is exact — "$1,240.50",
 * never "about $1,200" — and always rendered in Spline Sans Mono.
 */

/** Always two decimals: "$1,240.50". Use for balances and transactions. */
export function formatMoney(amount: number): string {
  const sign = amount < 0 ? '-' : '';
  return `${sign}$${Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Drops the cents when there are none: "$1,240" / "$1,240.50". Use for goal targets. */
export function formatMoneyShort(amount: number): string {
  const whole = Number.isInteger(amount);
  const sign = amount < 0 ? '-' : '';
  return `${sign}$${Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Signed, for activity rows: "+$2,150.00" / "-$86.40". */
export function formatSigned(amount: number): string {
  return `${amount > 0 ? '+' : amount < 0 ? '-' : ''}$${Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Signed, cents dropped when there are none: "+$340" / "-$86.40". */
export function formatSignedShort(amount: number): string {
  const whole = Number.isInteger(amount);
  return `${amount > 0 ? '+' : amount < 0 ? '-' : ''}$${Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Rounds to cents so repeated arithmetic never drifts. */
export function toCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/** Parses a user-typed dollar string ("1,250" / "$1250.40") into a number. */
export function parseMoney(input: string): number | null {
  const cleaned = input.replace(/[$,\s]/g, '');
  if (!cleaned) return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value)) return null;
  return toCents(value);
}

export function percentOf(current: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}
