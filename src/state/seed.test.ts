import { describe, expect, it } from 'vitest';
import { monthKey, shiftMonthKey } from '../lib/dates';
import {
  billsPaidThisMonth,
  cashFlow,
  familyStash,
  incomeThisMonth,
  kidStashTotal,
  spentThisMonth,
  stashTransactions,
  stashChangeThisMonth,
} from '../lib/selectors';
import { createSeedData } from './seed';

/**
 * The design reference hardcoded these figures. The app computes them, so if a
 * seeded transaction changes without the rest, this is what catches it.
 */
describe('the seeded month reproduces the design reference', () => {
  const data = createSeedData();
  const key = monthKey();
  const ledger = stashTransactions(data.transactions, data.accounts);

  it('has a family stash of $12,480.50', () => {
    expect(familyStash(data.accounts)).toBe(12480.5);
  });

  it("has kids' stashes of $214.00, split $142 and $72", () => {
    expect(kidStashTotal(data.accounts)).toBe(214);
    expect(data.accounts.find((a) => a.ownerId === 'u-maya')?.balance).toBe(142);
    expect(data.accounts.find((a) => a.ownerId === 'u-leo')?.balance).toBe(72);
  });

  it('spent exactly $2,914.00 against a $3,600 budget', () => {
    expect(spentThisMonth(ledger, key)).toBe(2914);
    expect(data.families[0].monthlyBudget).toBe(3600);
  });

  it('gained exactly $340.00 in the stash', () => {
    expect(stashChangeThisMonth(ledger, key)).toBe(340);
  });

  it('reconciles: in − bills − everyday − moved = left over', () => {
    const flow = cashFlow(ledger, data.bills, key);
    expect(flow.in).toBe(3322);
    expect(flow.bills).toBe(1363);
    expect(flow.everyday).toBe(1551);
    expect(flow.moved).toBe(68);
    expect(flow.leftOver).toBe(340);
    expect(flow.in - flow.bills - flow.everyday - flow.moved).toBeCloseTo(flow.leftOver, 2);
  });

  it('leaves the phone plan as the only bill still to come', () => {
    const flow = cashFlow(ledger, data.bills, key);
    expect(flow.upcoming).toBe(88);
    expect(billsPaidThisMonth(data.bills, ledger, key)).toBe(1363);
  });
});

describe('the two months before it have real data', () => {
  const data = createSeedData();
  const key = monthKey();
  const ledger = stashTransactions(data.transactions, data.accounts);
  const last = shiftMonthKey(key, -1);
  const before = shiftMonthKey(key, -2);

  it('came in under budget last month', () => {
    expect(spentThisMonth(ledger, last)).toBe(3167.52);
    expect(incomeThisMonth(ledger, last)).toBe(3360);
  });

  it('went over budget the month before', () => {
    const spent = spentThisMonth(ledger, before);
    expect(spent).toBe(3676.84);
    expect(spent).toBeGreaterThan(data.families[0].monthlyBudget);
  });

  it('records what the move was in each of those months', () => {
    expect(data.moves.map((m) => m.monthKey).sort()).toEqual([before, last].sort());
    expect(data.moves.find((m) => m.monthKey === before)?.status).toBe('accepted');
    expect(data.moves.find((m) => m.monthKey === last)?.status).toBe('dismissed');
  });
});
