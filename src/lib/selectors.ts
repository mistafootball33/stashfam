import { isInMonth } from './dates';
import { toCents } from './money';
import type { Account, Bill, Goal, Transaction } from '../state/types';

/** Categories that never count as spending. */
const NON_SPEND = new Set(['Income', 'Goal']);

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
  return toCents(
    Object.values(spendingByCategory(transactions, key)).reduce((sum, n) => sum + n, 0),
  );
}

export function incomeThisMonth(transactions: Transaction[], key: string): number {
  return toCents(
    transactions
      .filter((t) => isInMonth(t.date, key) && t.amount > 0 && !t.internal)
      .reduce((sum, t) => sum + t.amount, 0),
  );
}

/** Checking + savings — what the family calls its stash. */
export function familyStash(accounts: Account[]): number {
  return toCents(
    accounts.filter((a) => a.kind !== 'kid').reduce((sum, a) => sum + a.balance, 0),
  );
}

export function kidStashTotal(accounts: Account[]): number {
  return toCents(accounts.filter((a) => a.kind === 'kid').reduce((sum, a) => sum + a.balance, 0));
}

export function kidAccount(accounts: Account[], userId: string): Account | undefined {
  return accounts.find((a) => a.kind === 'kid' && a.ownerId === userId);
}

export function familyGoals(goals: Goal[]): Goal[] {
  return goals.filter((g) => !g.ownerId);
}

export function goalsForKid(goals: Goal[], userId: string): Goal[] {
  return goals.filter((g) => g.ownerId === userId);
}

export function remaining(goal: Goal): number {
  return toCents(Math.max(0, goal.target - goal.current));
}

/** Money that moved into goals this month, net of anything a closed goal gave back. */
export function savedThisMonth(transactions: Transaction[], key: string): number {
  return toCents(
    transactions
      .filter((t) => isInMonth(t.date, key) && t.category === 'Goal')
      .reduce((sum, t) => sum - t.amount, 0),
  );
}

/**
 * Net change in the family stash this month. Every transaction is a signed
 * account movement, so the sum of them is the change — income in, spending and
 * transfers out, and anything a closed goal handed back.
 */
export function stashChangeThisMonth(transactions: Transaction[], key: string): number {
  return toCents(
    transactions.filter((t) => isInMonth(t.date, key)).reduce((sum, t) => sum + t.amount, 0),
  );
}

/* ---- Bills ------------------------------------------------------------ */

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
  /** The transaction that paid it, when it has landed. */
  payment?: Transaction;
}

/** Every bill with whether it has been paid this month, due-day order. */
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

/** What the bills have actually taken out of the account this month. */
export function billsPaidThisMonth(bills: Bill[], transactions: Transaction[], key: string): number {
  return toCents(
    billStatuses(bills, transactions, key)
      .filter((s) => s.paid)
      .reduce((sum, s) => sum + Math.abs(s.payment!.amount), 0),
  );
}

/* ---- Cash flow -------------------------------------------------------- */

export interface CashFlow {
  /** Everything that came in. */
  in: number;
  /** Bills that have been paid. */
  bills: number;
  /** Spending that isn't a recurring bill. */
  everyday: number;
  /** Money moved into goals and kid stashes, net of anything moved back out. */
  moved: number;
  /** in − bills − everyday − moved. */
  leftOver: number;
  /** Bills still to come this month. */
  upcoming: number;
}

export function cashFlow(
  transactions: Transaction[],
  bills: Bill[],
  key: string,
): CashFlow {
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

/** Planned vs actual for every category on the plan, plus anything spent off-plan. */
export interface CategoryLine {
  name: string;
  planned: number;
  actual: number;
  /** planned − actual; negative means over. */
  left: number;
  /** True when the category has spending but no plan. */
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
