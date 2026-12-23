/** 5000 -> "Rs. 5,000"; 99.5 -> "Rs. 99.50"; -300 -> "-Rs. 300" */
export function formatPKR(amount: number): string {
  const digits = Number.isInteger(amount) ? 0 : 2;
  const value = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${amount < 0 ? '-' : ''}Rs. ${value}`;
}

/** "2026-12-23" -> "23 Dec 2026", without shifting the day between time zones. */
export function formatDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

/** Today in the user's own time zone, as YYYY-MM-DD. */
export function today(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** 12500 -> "12.5K", for chart axes and labels. */
export const formatCompact = (amount: number) =>
  amount.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 1 });
