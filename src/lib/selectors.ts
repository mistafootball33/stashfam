import { isInMonth, monthKey, monthsUntil, shiftMonthKey, weekKey } from './dates';
import { toCents } from './money';
import type {
  Account,
  Bill,
  Chore,
  Goal,
  Transaction,
  User,
} from '../state/types';

/** Categories that never count as spending. */
const NON_SPEND = new Set(['Income', 'Goal', 'Transfer']);

/* ---- Accounts ---------------------------------------------------------- */

/** Checking + savings — what the family calls its stash. Kid stashes are theirs. */
export function stashAccountIds(accounts: Account[]): Set<string> {
  return new Set(accounts.filter((a) => a.kind !== 'kid').map((a) => a.id));
}

export function familyStash(accounts: Account[]): number {
  return toCents(accounts.filter((a) => a.kind !== 'kid').reduce((sum, a) => sum + a.balance, 0));
}

export function kidStashTotal(accounts: Account[]): number {
  return toCents(accounts.filter((a) => a.kind === 'kid').reduce((sum, a) => sum + a.balance, 0));
}

export function kidAccount(accounts: Account[], userId: string): Account | undefined {
  return accounts.find((a) => a.kind === 'kid' && a.ownerId === userId);
}

export function checkingAccount(accounts: Account[]): Account | undefined {
  return accounts.find((a) => a.kind === 'checking') ?? accounts.find((a) => a.kind !== 'kid');
}

/** The family's own transactions — kid-stash activity belongs to the kid. */
export function stashTransactions(transactions: Transaction[], accounts: Account[]): Transaction[] {
  const ids = stashAccountIds(accounts);
  return transactions.filter((t) => ids.has(t.accountId));
}

/* ---- Spending ---------------------------------------------------------- */

export function spendingByCategory(transactions: Transaction[], key: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const t of transactions) {
    if (!isInMonth(t.date, key)) continue;
    if (t.internal || t.amount >= 0 || NON_SPEND.has(t.category)) continue;
    out[t.category] = toCents((out[t.category] ?? 0) + Math.abs(t.amount));
  }
  return out;
}

export function spentThisMonth(transactions: Transaction[], key: string): number {
  return toCents(Object.values(spendingByCategory(transactions, key)).reduce((sum, n) => sum + n, 0));
}

export function incomeThisMonth(transactions: Transaction[], key: string): number {
  return toCents(
    transactions
      .filter((t) => isInMonth(t.date, key) && t.amount > 0 && !t.internal)
      .reduce((sum, t) => sum + t.amount, 0),
  );
}

/**
 * Net change in the family stash. Every transaction is a signed movement on one
 * account, so the sum over the stash accounts is the change — income in,
 * spending and transfers out, and anything a closed goal handed back.
 */
export function stashChangeThisMonth(transactions: Transaction[], key: string): number {
  return toCents(
    transactions.filter((t) => isInMonth(t.date, key)).reduce((sum, t) => sum + t.amount, 0),
  );
}

/** Money that moved into goals, net of anything a closed goal gave back. */
export function savedThisMonth(transactions: Transaction[], key: string): number {
  return toCents(
    transactions
      .filter((t) => isInMonth(t.date, key) && t.category === 'Goal')
      .reduce((sum, t) => sum - t.amount, 0),
  );
}

/* ---- Goals ------------------------------------------------------------- */

export function familyGoals(goals: Goal[]): Goal[] {
  return goals.filter((g) => !g.ownerId);
}

export function goalsForKid(goals: Goal[], userId: string): Goal[] {
  return goals.filter((g) => g.ownerId === userId);
}

export function remaining(goal: Goal): number {
  return toCents(Math.max(0, goal.target - goal.current));
}

/**
 * Average monthly funding over the last three months, from the ledger.
 * Deliberately not rounded to cents — rounding here compounds through the
 * months-remaining division and turns an exact 9 into 10.
 */
export function goalPace(goal: Goal, transactions: Transaction[], key: string = monthKey()): number {
  const window = [0, 1, 2].map((back) => shiftMonthKey(key, -back));
  const total = transactions
    .filter((t) => t.goalId === goal.id && window.some((k) => isInMonth(t.date, k)))
    .reduce((sum, t) => sum - t.amount, 0);
  return Math.max(0, total) / window.length;
}

export interface GoalOutlook {
  /** Dollars a month it is actually getting. */
  pace: number;
  /** Dollars a month it needs to hit its target date, or null when there isn't one. */
  required: number | null;
  /** Months at the current pace, or null when nothing is moving. */
  monthsAtPace: number | null;
  onTrack: boolean;
  /** The line shown on goal cards — computed, never stored. */
  eta: string;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/**
 * Everything a goal card needs to say about timing. Derived from the funding
 * ledger and the target date, so it can never go stale the way stored text does.
 */
export function goalOutlook(
  goal: Goal,
  transactions: Transaction[],
  key: string = monthKey(),
): GoalOutlook {
  const left = remaining(goal);
  const pace = goalPace(goal, transactions, key);
  // The epsilon absorbs float noise so an exact 9 months doesn't round to 10.
  const monthsAtPace = pace > 0 ? Math.max(1, Math.ceil(left / pace - 1e-9)) : null;

  if (left === 0) {
    return { pace, required: null, monthsAtPace: 0, onTrack: true, eta: 'Funded' };
  }

  if (goal.targetDate) {
    const monthsLeft = monthsUntil(goal.targetDate, key);
    const required = monthsLeft > 0 ? toCents(left / monthsLeft) : left;
    const onTrack = pace >= required;
    const target = new Date(`${goal.targetDate}T00:00:00`);
    const by = MONTH_NAMES[target.getMonth()];
    return {
      pace,
      required,
      monthsAtPace,
      onTrack,
      eta: monthsLeft === 0
        ? 'Due now'
        : onTrack
          ? `On track for ${by}`
          : `Behind — needs $${Math.ceil(required).toLocaleString('en-US')} a month`,
    };
  }

  if (monthsAtPace === null) {
    return { pace, required: null, monthsAtPace: null, onTrack: false, eta: 'Just started' };
  }

  return {
    pace,
    required: null,
    monthsAtPace,
    onTrack: true,
    eta: monthsAtPace === 1 ? 'About a month away' : `About ${monthsAtPace} months away`,
  };
}

/* ---- Bills ------------------------------------------------------------- */

/** The charge that settled this bill this month, if it has landed yet. */
export function billPayment(
  bill: Bill,
  transactions: Transaction[],
  key: string,
): Transaction | undefined {
  const name = bill.name.trim().toLowerCase();
  return transactions.find(
    (t) => isInMonth(t.date, key) && t.amount < 0 && !t.internal && t.name.trim().toLowerCase() === name,
  );
}

export interface BillStatus {
  bill: Bill;
  paid: boolean;
  payment?: Transaction;
}

export function billStatuses(bills: Bill[], transactions: Transaction[], key: string): BillStatus[] {
  return bills
    .slice()
    .sort((a, b) => a.dueDay - b.dueDay)
    .map((bill) => {
      const payment = billPayment(bill, transactions, key);
      return { bill, paid: Boolean(payment), payment };
    });
}

export function billsTotal(bills: Bill[]): number {
  return toCents(bills.reduce((sum, b) => sum + b.amount, 0));
}

export function billsPaidThisMonth(bills: Bill[], transactions: Transaction[], key: string): number {
  return toCents(
    billStatuses(bills, transactions, key)
      .filter((s) => s.paid)
      .reduce((sum, s) => sum + Math.abs(s.payment!.amount), 0),
  );
}

/* ---- Cash flow --------------------------------------------------------- */

export interface CashFlow {
  in: number;
  bills: number;
  everyday: number;
  /** Into goals and kid stashes, net of anything moved back out. */
  moved: number;
  leftOver: number;
  upcoming: number;
}

export function cashFlow(transactions: Transaction[], bills: Bill[], key: string): CashFlow {
  const income = incomeThisMonth(transactions, key);
  const spent = spentThisMonth(transactions, key);
  const billsPaid = billsPaidThisMonth(bills, transactions, key);
  const moved = toCents(
    transactions
      .filter((t) => isInMonth(t.date, key) && t.internal)
      .reduce((sum, t) => sum - t.amount, 0),
  );
  const upcoming = toCents(
    billStatuses(bills, transactions, key)
      .filter((s) => !s.paid)
      .reduce((sum, s) => sum + s.bill.amount, 0),
  );

  return {
    in: income,
    bills: billsPaid,
    everyday: toCents(spent - billsPaid),
    moved,
    leftOver: stashChangeThisMonth(transactions, key),
    upcoming,
  };
}

/* ---- Budget plan ------------------------------------------------------- */

export interface CategoryLine {
  name: string;
  planned: number;
  actual: number;
  /** planned − actual; negative means over. */
  left: number;
  unplanned: boolean;
}

export function categoryLines(
  plan: Record<string, number>,
  transactions: Transaction[],
  key: string,
): CategoryLine[] {
  const actuals = spendingByCategory(transactions, key);
  const names = [...new Set([...Object.keys(plan), ...Object.keys(actuals)])];

  return names
    .map((name) => {
      const planned = plan[name] ?? 0;
      const actual = actuals[name] ?? 0;
      return { name, planned, actual, left: toCents(planned - actual), unplanned: !(name in plan) };
    })
    .sort((a, b) => b.planned - a.planned || b.actual - a.actual);
}

export function plannedTotal(plan: Record<string, number>): number {
  return toCents(Object.values(plan).reduce((sum, n) => sum + n, 0));
}

/* ---- Chores and allowance ---------------------------------------------- */

/** A recurring chore from an earlier week is open again. */
export function choreStatus(chore: Chore, now: Date = new Date()): Chore['status'] {
  if (chore.weekKey === weekKey(now)) return chore.status;
  return chore.recurring ? 'open' : chore.status;
}

export function choresForKid(chores: Chore[], kidId: string, now: Date = new Date()): Chore[] {
  return chores
    .filter((c) => c.kidId === kidId)
    .filter((c) => c.recurring || choreStatus(c, now) !== 'approved');
}

/** Everything waiting on a parent right now. */
export function choresAwaitingApproval(chores: Chore[], now: Date = new Date()): Chore[] {
  return chores.filter((c) => choreStatus(c, now) === 'submitted');
}

/** What a kid has actually been paid for this week. */
export function earnedThisWeek(chores: Chore[], kidId: string, now: Date = new Date()): number {
  return toCents(
    chores
      .filter((c) => c.kidId === kidId && c.weekKey === weekKey(now) && c.status === 'approved')
      .reduce((sum, c) => sum + c.reward, 0),
  );
}

/** True when this kid's allowance hasn't been paid for the current period. */
export function allowanceDue(kid: User, now: Date = new Date()): boolean {
  if (!kid.allowance || kid.allowance <= 0) return false;
  const cadence = kid.allowanceCadence ?? 'weekly';
  const current = cadence === 'weekly' ? weekKey(now) : monthKey(now);
  return kid.allowanceLastPaid !== current;
}
