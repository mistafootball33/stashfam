/**
 * Smart move engine — v2, rules-based.
 *
 * Produces exactly one move per family per month: verb-first, one concrete
 * dollar amount, never a list. Rules are evaluated in priority order and the
 * first one that fires wins.
 *
 * Every suggestion carries a `kind` saying what accepting it actually does, so
 * there is no such thing as a move that looks actionable and isn't.
 */

import { toCents } from './money';
import {
  checkingAccount,
  familyGoals,
  familyStash,
  goalOutlook,
  remaining,
  spendingByCategory,
  spentThisMonth,
} from './selectors';
import type { Account, Family, Goal, MoveKind, Transaction } from '../state/types';

export interface MoveSuggestion {
  kind: MoveKind;
  headline: string;
  detail: string;
  amount: number;
  goalId?: string;
  fromAccountId?: string;
  toAccountId?: string;
  category?: string;
}

export interface MoveInputs {
  family: Family;
  goals: Goal[];
  transactions: Transaction[];
  accounts: Account[];
  monthKey: string;
  categoryPlan: Record<string, number>;
}

/** "the vacation fund" / "Maya's bike fund" — how a goal is named inside move copy. */
export function fundName(goal: Goal): string {
  const base = goal.shortName ?? deriveShortName(goal.label);
  return goal.owner ? `${goal.owner}'s ${base}` : `the ${base}`;
}

/**
 * "New bike" → "bike fund". The label's own capitalisation is left alone —
 * lowercasing it mangles names like "Nintendo fund".
 */
function deriveShortName(label: string): string {
  const stripped = label.replace(/^(new|our|the|a)\s+/i, '').trim() || label.trim();
  return /(fund|savings|stash)$/i.test(stripped) ? stripped : `${stripped} fund`;
}

function money(amount: number): string {
  return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/** Money moves land on clean $10 steps — the amount is exact, not tidy-looking. */
function roundToTen(amount: number): number {
  return Math.round(amount / 10) * 10;
}

/** The family goal a surplus should feed: closest to done, not yet complete. */
function nearestFamilyGoal(goals: Goal[]): Goal | undefined {
  return familyGoals(goals)
    .filter((g) => remaining(g) > 0)
    .sort((a, b) => remaining(a) - remaining(b))[0];
}

export function suggestMove(inputs: MoveInputs): MoveSuggestion | null {
  const { family, goals, transactions, accounts, monthKey: key, categoryPlan } = inputs;

  const spend = spendingByCategory(transactions, key);
  const spent = spentThisMonth(transactions, key);
  const goal = nearestFamilyGoal(goals);

  // Rule 1 — over budget: pull the worst category back into line.
  if (family.monthlyBudget > 0 && spent > family.monthlyBudget) {
    const worst = Object.entries(spend)
      .map(([cat, actual]) => ({ cat, over: toCents(actual - (categoryPlan[cat] ?? 0)) }))
      .filter((c) => c.over > 0)
      .sort((a, b) => b.over - a.over)[0];

    if (worst) {
      const amount = Math.max(20, roundToTen(worst.over));
      return {
        kind: 'trim',
        category: worst.cat,
        headline: `Trim $${amount} from ${worst.cat.toLowerCase()} next month`,
        detail: `You're $${money(spent - family.monthlyBudget)} over budget this month, and ${worst.cat.toLowerCase()} is where it went.`,
        amount,
      };
    }
  }

  // Rule 2 — a category came in under plan: send the difference to the nearest goal.
  if (goal) {
    const best = Object.entries(categoryPlan)
      .map(([cat, plan]) => ({ cat, under: toCents(plan - (spend[cat] ?? 0)) }))
      .filter((c) => c.under >= 40)
      .sort((a, b) => b.under - a.under)[0];

    if (best) {
      const amount = Math.min(roundToTen(best.under), remaining(goal));
      if (amount >= 20) {
        const outlook = goalOutlook(goal, transactions, key);
        const by = outlook.eta.startsWith('On track for') ? outlook.eta.replace('On track', '') : '';
        return {
          kind: 'goal',
          goalId: goal.id,
          headline: `Shift $${amount} to ${fundName(goal)}`,
          detail: `You're ahead on ${best.cat.toLowerCase()} — this keeps ${fundName(goal)} on schedule${by}.`,
          amount,
        };
      }
    }
  }

  // Rule 3 — a dated goal is falling behind its own schedule.
  const behind = familyGoals(goals)
    .map((g) => ({ goal: g, outlook: goalOutlook(g, transactions, key) }))
    .filter((g) => g.goal.targetDate && remaining(g.goal) > 0 && !g.outlook.onTrack)
    .sort((a, b) => (b.outlook.required ?? 0) - (a.outlook.required ?? 0))[0];

  if (behind?.outlook.required) {
    const shortfall = Math.max(20, roundToTen(behind.outlook.required - behind.outlook.pace));
    return {
      kind: 'goal',
      goalId: behind.goal.id,
      headline: `Add $${shortfall} to ${fundName(behind.goal)}`,
      detail: `At $${money(behind.outlook.pace)} a month it misses its date. This is the gap, closed.`,
      amount: shortfall,
    };
  }

  // Rule 4 — a kid goal is within one move of done.
  const kidGoal = goals
    .filter((g) => g.ownerId && remaining(g) > 0 && g.current / g.target >= 0.5)
    .sort((a, b) => remaining(a) - remaining(b))[0];

  if (kidGoal && remaining(kidGoal) <= 80) {
    const amount = Math.max(10, roundToTen(remaining(kidGoal)));
    const pct = Math.round((kidGoal.current / kidGoal.target) * 100);
    return {
      kind: 'goal',
      goalId: kidGoal.id,
      headline: `Add $${amount} to ${fundName(kidGoal)}`,
      detail: `${kidGoal.owner} is ${pct}% there. One move finishes it, and they get to watch it land.`,
      amount,
    };
  }

  // Rule 5 — the emergency fund is short.
  const emergency = goals.find((g) => !g.ownerId && /emergency/i.test(g.label));
  if (emergency && remaining(emergency) > 0) {
    const amount = Math.max(25, Math.min(roundToTen(remaining(emergency) / 6), remaining(emergency)));
    return {
      kind: 'goal',
      goalId: emergency.id,
      headline: `Move $${amount} to ${fundName(emergency)}`,
      detail: `You're $${money(remaining(emergency))} from a full cushion. Six moves like this finishes it.`,
      amount,
    };
  }

  // Rule 6 — checking is carrying more than two months of spending.
  const checking = checkingAccount(accounts);
  const savings = accounts.find((a) => a.kind === 'savings');
  if (checking && savings && family.monthlyBudget > 0 && checking.balance > family.monthlyBudget * 2) {
    const amount = roundToTen((checking.balance - family.monthlyBudget * 2) / 2);
    if (amount >= 50) {
      return {
        kind: 'transfer',
        fromAccountId: checking.id,
        toAccountId: savings.id,
        headline: `Sweep $${amount} from checking into savings`,
        detail: 'Checking is carrying more than two months of spending. This money earns nothing sitting there.',
        amount,
      };
    }
  }

  // Rule 7 — nothing pressing: keep the top goal moving.
  if (goal) {
    const amount = Math.max(25, Math.min(roundToTen(remaining(goal) / 8), remaining(goal)));
    return {
      kind: 'goal',
      goalId: goal.id,
      headline: `Set aside $${amount} for ${fundName(goal)}`,
      detail: `Nothing needs fixing this month. Eight moves like this and ${fundName(goal)} is full.`,
      amount,
    };
  }

  // Every goal is funded and spending is in line.
  if (familyStash(accounts) > 0) {
    return {
      kind: 'none',
      headline: 'Set a new family goal',
      detail: 'Every goal you have is funded and you came in under budget. Time to aim at something bigger.',
      amount: 0,
    };
  }

  return null;
}
