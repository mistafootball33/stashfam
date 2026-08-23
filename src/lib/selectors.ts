import { isInMonth } from './dates';
import { toCents } from './money';
import type { Account, Goal, Transaction } from '../state/types';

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

/** Money that moved into goals this month. */
export function savedThisMonth(transactions: Transaction[], key: string): number {
  return toCents(
    transactions
      .filter((t) => isInMonth(t.date, key) && t.category === 'Goal')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0),
  );
}

/** Net change in the family stash this month: income less spending less transfers out. */
export function stashChangeThisMonth(transactions: Transaction[], key: string): number {
  const income = incomeThisMonth(transactions, key);
  const spent = spentThisMonth(transactions, key);
  const movedOut = toCents(
    transactions
      .filter((t) => isInMonth(t.date, key) && t.internal && t.amount < 0)
      .reduce((sum, t) => sum + Math.abs(t.amount), 0),
  );
  return toCents(income - spent - movedOut);
}
