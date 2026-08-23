const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "2026-08" */
export function monthKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** "August" */
export function monthName(date: Date = new Date()): string {
  return MONTHS[date.getMonth()];
}

/** "August 2026" */
export function monthLabel(date: Date = new Date()): string {
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** True when the ISO date falls inside the given month key. */
export function isInMonth(isoDate: string, key: string): boolean {
  return isoDate.slice(0, 7) === key;
}

/** "Aug 14" */
export function shortDate(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00`);
  return `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}`;
}

/** A date inside the current month, clamped to today so nothing is in the future. */
export function dayThisMonth(day: number, today: Date = new Date()): string {
  const clamped = Math.min(day, today.getDate());
  const d = new Date(today.getFullYear(), today.getMonth(), Math.max(1, clamped));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** "Good morning" / "Good afternoon" / "Good evening" */
export function greeting(now: Date = new Date()): string {
  const h = now.getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

/** "1st", "2nd", "23rd" — for bill due days. */
export function ordinal(n: number): string {
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

/** How a bill's due day reads today: "Due in 3 days", "Due today", "3 days late". */
export function dueLabel(dueDay: number, today: Date = new Date()): string {
  const diff = dueDay - today.getDate();
  if (diff === 0) return 'Due today';
  if (diff === 1) return 'Due tomorrow';
  if (diff > 0) return `Due in ${diff} days`;
  if (diff === -1) return '1 day late';
  return `${Math.abs(diff)} days late`;
}
