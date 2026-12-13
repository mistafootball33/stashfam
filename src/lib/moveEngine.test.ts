import { describe, expect, it } from 'vitest';
import { monthKey, shiftMonthKey } from './dates';
import { fundName, suggestMove } from './moveEngine';
import { goalOutlook, stashTransactions } from './selectors';
import { createSeedData } from '../state/seed';
import type { Account, Family, Goal, Transaction } from '../state/types';

const key = monthKey();

function inputs(over: Partial<Parameters<typeof suggestMove>[0]> = {}) {
  const data = createSeedData();
  return {
    family: data.families[0],
    goals: data.goals,
    transactions: stashTransactions(data.transactions, data.accounts),
    accounts: data.accounts,
    monthKey: key,
    categoryPlan: data.families[0].categoryPlan,
    ...over,
  };
}

describe('the move engine', () => {
  it('turns a $117.82 grocery underspend into "Shift $120 to the vacation fund"', () => {
    const move = suggestMove(inputs());
    expect(move?.headline).toBe('Shift $120 to the vacation fund');
    expect(move?.kind).toBe('goal');
    expect(move?.goalId).toBe('g-vacation');
    expect(move?.amount).toBe(120);
    expect(move?.detail).toContain("You're ahead on groceries");
  });

  it('never suggests more than the goal still needs', () => {
    const base = inputs();
    const goals = base.goals.map((g) =>
      g.id === 'g-vacation' ? { ...g, current: 1970 } : g,
    ) as Goal[];
    const move = suggestMove({ ...base, goals });
    expect(move?.amount).toBeLessThanOrEqual(30);
  });

  it('calls out the worst category when the family goes over budget', () => {
    const base = inputs();
    const blowout: Transaction = {
      id: 't-blowout',
      familyId: base.family.id,
      date: `${key}-15`,
      name: 'Water park weekend',
      category: 'Fun',
      amount: -1200,
      icon: 'ticket',
      accountId: 'ac-checking',
    };
    const move = suggestMove({ ...base, transactions: [...base.transactions, blowout] });
    expect(move?.kind).toBe('trim');
    expect(move?.category).toBe('Fun');
    expect(move?.headline).toMatch(/^Trim \$\d+ from fun next month$/);
  });

  it('sweeps idle checking into savings once every goal is funded', () => {
    const base = inputs();
    const funded = base.goals.map((g) => ({ ...g, current: g.target })) as Goal[];
    const accounts = base.accounts.map((a) =>
      a.kind === 'checking' ? { ...a, balance: 20000 } : a,
    ) as Account[];
    const move = suggestMove({ ...base, goals: funded, accounts, categoryPlan: {} });
    expect(move?.kind).toBe('transfer');
    expect(move?.fromAccountId).toBe('ac-checking');
    expect(move?.toAccountId).toBe('ac-savings');
    expect(move?.amount).toBeGreaterThan(0);
  });

  it('always says what accepting it would do', () => {
    const base = inputs();
    const variants = [
      base,
      { ...base, categoryPlan: {} },
      { ...base, goals: base.goals.map((g) => ({ ...g, current: g.target })) as Goal[] },
      { ...base, goals: [] as Goal[], categoryPlan: {} },
    ];
    for (const variant of variants) {
      const move = suggestMove(variant);
      if (!move) continue;
      // A move with a kind of 'goal' or 'transfer' has to name what it touches.
      if (move.kind === 'goal') expect(move.goalId).toBeTruthy();
      if (move.kind === 'transfer') expect(move.fromAccountId && move.toAccountId).toBeTruthy();
      if (move.kind === 'trim') expect(move.category).toBeTruthy();
      expect(['goal', 'transfer', 'trim', 'none']).toContain(move.kind);
    }
  });

  it('returns nothing when a family has no money and no goals', () => {
    const empty: Family = {
      id: 'f', name: 'Empty', plan: 'Sprout', monthlyBudget: 0, autoMove: false, categoryPlan: {},
    };
    expect(
      suggestMove({ family: empty, goals: [], transactions: [], accounts: [], monthKey: key, categoryPlan: {} }),
    ).toBeNull();
  });
});

describe('goal outlooks', () => {
  const data = createSeedData();
  const ledger = stashTransactions(data.transactions, data.accounts);
  const find = (id: string) => data.goals.find((g) => g.id === id)!;

  it('calls the dated vacation goal on track for its month', () => {
    const outlook = goalOutlook(find('g-vacation'), ledger, key);
    expect(outlook.pace).toBeCloseTo(96.67, 1);
    expect(outlook.onTrack).toBe(true);
    expect(outlook.eta).toBe('On track for June');
  });

  it('counts undated goals in months at the current pace', () => {
    // $1,200 left at $133.33 a month is nine months, not ten.
    expect(goalOutlook(find('g-emergency'), ledger, key).eta).toBe('About 9 months away');
  });

  it('says a goal with no funding has just started', () => {
    const outlook = goalOutlook(find('g-nintendo'), ledger, key);
    expect(outlook.pace).toBe(0);
    expect(outlook.eta).toBe('Just started');
  });

  it('flags a dated goal that is not getting enough', () => {
    // Four months out: $760 left needs $190 a month, well above the $96.67 pace.
    const goal = { ...find('g-vacation'), targetDate: `${shiftMonthKey(key, 4)}-01` };
    const outlook = goalOutlook(goal, ledger, key);
    expect(outlook.onTrack).toBe(false);
    expect(outlook.eta).toMatch(/^Behind — needs \$\d+ a month$/);
  });
});

describe('fund names', () => {
  const goal = (over: Partial<Goal>): Goal => ({
    id: 'g', familyId: 'f', label: 'Summer vacation', current: 0, target: 100,
    tone: 'goal', createdAt: '2026-01-01', ...over,
  });

  it('uses the short name for family goals', () => {
    expect(fundName(goal({ shortName: 'vacation fund' }))).toBe('the vacation fund');
  });

  it("puts a kid's name in front of theirs", () => {
    expect(fundName(goal({ shortName: 'bike fund', owner: 'Maya' }))).toBe("Maya's bike fund");
  });

  it('derives something sensible when there is no short name', () => {
    expect(fundName(goal({ label: 'New bike' }))).toBe('the bike fund');
    expect(fundName(goal({ label: 'Nintendo fund' }))).toBe('the Nintendo fund');
    expect(fundName(goal({ label: 'Summer vacation' }))).toBe('the Summer vacation fund');
  });
});
