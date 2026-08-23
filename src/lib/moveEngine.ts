/**
 * Smart move engine — v1, rules-based.
 *
 * Produces exactly one move per family per month: verb-first, one concrete
 * dollar amount, never a list. Rules are evaluated in priority order and the
 * first one that fires wins.
 */

import { toCents } from './money';
import { spendingByCategory, spentThisMonth, familyGoals, remaining, familyStash } from './selectors';
import type { Account, Family, Goal, Transaction } from '../state/types';

export interface MoveSuggestion {
  headline: string;
  detail: string;
  amount: number;
  goalId?: string;
}

export interface MoveInputs {
  family: Family;
  goals: Goal[];
  transactions: Transaction[];
  accounts: Account[];
  monthKey: string;
  /** Planned spend per category. */
  categoryPlan: Record<string, number>;
}

/** "the vacation fund" / "Maya's bike fund" — how a goal is named inside move copy. */
export function fundName(goal: Goal): string {
  const base = goal.shortName ?? deriveShortName(goal.label);
  return goal.owner ? `${goal.owner}'s ${base}` : `the ${base}`;
}

function deriveShortName(label: string): string {
  const stripped = label.replace(/^(new|our|the|a)\s+/i, '').trim();
  const lower = /^[A-Z][a-z]/.test(stripped) && stripped.split(' ').length === 1
    ? stripped
    : stripped.charAt(0).toLowerCase() + stripped.slice(1);
  return /(fund|savings|stash)$/i.test(lower) ? lower : `${lower} fund`;
}

/** "On track for June" -> " for June" */
function etaSuffix(goal: Goal): string {
  const match = goal.eta?.match(/\bfor\s+(.+)$/i);
  return match ? ` for ${match[1]}` : '';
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
  if (spent > family.monthlyBudget) {
    const worst = Object.entries(spend)
      .map(([cat, actual]) => ({ cat, over: toCents(actual - (categoryPlan[cat] ?? 0)) }))
      .filter((c) => c.over > 0)
      .sort((a, b) => b.over - a.over)[0];

    if (worst) {
      const amount = Math.max(20, roundToTen(worst.over));
      return {
        headline: `Trim $${amount} from ${worst.cat.toLowerCase()} next month`,
        detail: `You're $${toCents(spent - family.monthlyBudget).toLocaleString('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        })} over budget this month, and ${worst.cat.toLowerCase()} is where it went.`,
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
        return {
          headline: `Shift $${amount} to ${fundName(goal)}`,
          detail: `You're ahead on ${best.cat.toLowerCase()} — this keeps ${fundName(goal)} on schedule${etaSuffix(goal)}.`,
          amount,
          goalId: goal.id,
        };
      }
    }
  }

  // Rule 3 — a kid goal is within one move of done.
  const kidGoal = goals
    .filter((g) => g.ownerId && remaining(g) > 0 && g.current / g.target >= 0.5)
    .sort((a, b) => remaining(a) - remaining(b))[0];

  if (kidGoal && remaining(kidGoal) <= 80) {
    const amount = Math.max(10, roundToTen(remaining(kidGoal)));
    const pct = Math.round((kidGoal.current / kidGoal.target) * 100);
    return {
      headline: `Add $${amount} to ${fundName(kidGoal)}`,
      detail: `${kidGoal.owner} is ${pct}% there. One move finishes it, and they get to watch it land.`,
      amount,
      goalId: kidGoal.id,
    };
  }

  // Rule 4 — the emergency fund is short.
  const emergency = goals.find((g) => !g.ownerId && /emergency/i.test(g.label));
  if (emergency && remaining(emergency) > 0) {
    const amount = Math.max(25, Math.min(roundToTen(remaining(emergency) / 6), remaining(emergency)));
    return {
      headline: `Move $${amount} to ${fundName(emergency)}`,
      detail: `You're $${remaining(emergency).toLocaleString('en-US')} from a full cushion. Six moves like this finishes it.`,
      amount,
      goalId: emergency.id,
    };
  }

  // Rule 5 — checking is carrying more than two months of spending.
  const checking = accounts.find((a) => a.kind === 'checking');
  if (checking && checking.balance > family.monthlyBudget * 2) {
    const amount = roundToTen((checking.balance - family.monthlyBudget * 2) / 2);
    if (amount >= 50) {
      return {
        headline: `Sweep $${amount} from checking into savings`,
        detail: `Checking is carrying more than two months of spending. This money earns nothing sitting there.`,
        amount,
      };
    }
  }

  // Rule 6 — nothing pressing: keep the top goal moving.
  if (goal) {
    const amount = Math.max(25, Math.min(roundToTen(remaining(goal) / 8), remaining(goal)));
    return {
      headline: `Set aside $${amount} for ${fundName(goal)}`,
      detail: `Nothing needs fixing this month. Eight moves like this and ${fundName(goal)} is full.`,
      amount,
      goalId: goal.id,
    };
  }

  // Every goal is funded and spending is in line.
  if (familyStash(accounts) > 0) {
    return {
      headline: 'Set a new family goal',
      detail: 'Every goal you have is funded and you came in under budget. Time to aim at something bigger.',
      amount: 0,
    };
  }

  return null;
}
