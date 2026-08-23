import { beforeEach, describe, expect, it } from 'vitest';
import { cleanup } from '@testing-library/react';
import { monthKey } from '../lib/dates';
import {
  allowanceDue,
  choreStatus,
  familyStash,
  kidAccount,
  spentThisMonth,
  stashChangeThisMonth,
} from '../lib/selectors';
import { mountStashfam } from './testHarness';

beforeEach(cleanup);

const key = monthKey();

describe('signing in', () => {
  it('lands a parent on their own family', () => {
    const app = mountStashfam();
    expect(app.ctx.user).toBeNull();
    app.signIn();
    expect(app.ctx.user?.name).toBe('Sam');
    expect(app.ctx.family?.name).toBe('Rivera');
    expect(app.ctx.members).toHaveLength(4);
  });

  it('turns away a wrong password', () => {
    const app = mountStashfam();
    const result = app.run((ctx) => ctx.login('sam@rivera.family', 'nope'));
    expect(result.ok).toBe(false);
    expect(app.ctx.user).toBeNull();
  });
});

describe('the move of the month', () => {
  it('funds the goal and drains checking when accepted', () => {
    const app = mountStashfam();
    app.signIn();

    const before = familyStash(app.ctx.accounts);
    const vacation = app.ctx.goals.find((g) => g.id === 'g-vacation')!;
    expect(app.ctx.currentMove?.amount).toBe(120);

    app.run((ctx) => ctx.acceptMove());

    expect(app.ctx.currentMove?.status).toBe('accepted');
    expect(app.ctx.goals.find((g) => g.id === 'g-vacation')!.current).toBe(vacation.current + 120);
    expect(familyStash(app.ctx.accounts)).toBe(before - 120);
    expect(stashChangeThisMonth(app.ctx.ledger, key)).toBe(220);
  });

  it('changes nothing when dismissed', () => {
    const app = mountStashfam();
    app.signIn();
    const before = familyStash(app.ctx.accounts);

    app.run((ctx) => ctx.dismissMove());

    expect(app.ctx.currentMove?.status).toBe('dismissed');
    expect(familyStash(app.ctx.accounts)).toBe(before);
  });

  it('cannot be accepted twice', () => {
    const app = mountStashfam();
    app.signIn();
    app.run((ctx) => ctx.acceptMove());
    const after = familyStash(app.ctx.accounts);
    app.run((ctx) => ctx.acceptMove());
    expect(familyStash(app.ctx.accounts)).toBe(after);
  });
});

describe('goals', () => {
  it('refuses a target below what the goal already holds', () => {
    const app = mountStashfam();
    app.signIn();
    const result = app.run((ctx) =>
      ctx.updateGoal('g-vacation', { label: 'Summer vacation', target: 900 }),
    );
    expect(result.ok).toBe(false);
    expect(app.ctx.goals.find((g) => g.id === 'g-vacation')!.target).toBe(2000);
  });

  it('returns a deleted goal’s balance to checking', () => {
    const app = mountStashfam();
    app.signIn();
    const before = familyStash(app.ctx.accounts);

    app.run((ctx) => ctx.deleteGoal('g-vacation'));

    expect(app.ctx.goals.find((g) => g.id === 'g-vacation')).toBeUndefined();
    expect(familyStash(app.ctx.accounts)).toBe(before + 1240);
  });

  it("returns a deleted kid goal to that kid's stash, not the family's", () => {
    const app = mountStashfam();
    app.signIn();
    const stashBefore = familyStash(app.ctx.accounts);
    const mayaBefore = kidAccount(app.ctx.accounts, 'u-maya')!.balance;

    app.run((ctx) => ctx.deleteGoal('g-bike'));

    expect(kidAccount(app.ctx.accounts, 'u-maya')!.balance).toBe(mayaBefore + 90);
    expect(familyStash(app.ctx.accounts)).toBe(stashBefore);
  });

  it('clears an open move that named a goal being renamed', () => {
    const app = mountStashfam();
    app.signIn();
    expect(app.ctx.currentMove?.goalId).toBe('g-vacation');

    app.run((ctx) => ctx.updateGoal('g-vacation', { label: 'Summer road trip', target: 2600 }));

    expect(app.ctx.currentMove?.headline).not.toContain('vacation fund');
  });

  it('funds a kid goal from the kid, not from checking', () => {
    const app = mountStashfam();
    app.signIn();
    const stashBefore = familyStash(app.ctx.accounts);
    const mayaBefore = kidAccount(app.ctx.accounts, 'u-maya')!.balance;

    const result = app.run((ctx) => ctx.contribute('g-bike', 20));

    expect(result.ok).toBe(true);
    expect(kidAccount(app.ctx.accounts, 'u-maya')!.balance).toBe(mayaBefore - 20);
    expect(familyStash(app.ctx.accounts)).toBe(stashBefore);
  });

  it('will not move money an account does not have', () => {
    const app = mountStashfam();
    app.signIn();
    const result = app.run((ctx) => ctx.contribute('g-bike', 5000));
    expect(result.ok).toBe(false);
  });
});

describe('transactions', () => {
  it('moves the account balance with the entry', () => {
    const app = mountStashfam();
    app.signIn();
    const before = familyStash(app.ctx.accounts);
    const spentBefore = spentThisMonth(app.ctx.ledger, key);

    app.run((ctx) =>
      ctx.addTransaction({
        date: `${key}-15`,
        name: 'Hardware store',
        category: 'Housing',
        amount: -64.25,
        accountId: 'ac-checking',
      }),
    );

    expect(familyStash(app.ctx.accounts)).toBe(before - 64.25);
    expect(spentThisMonth(app.ctx.ledger, key)).toBe(spentBefore + 64.25);
  });

  it('reverses cleanly when deleted', () => {
    const app = mountStashfam();
    app.signIn();
    const before = familyStash(app.ctx.accounts);

    app.run((ctx) =>
      ctx.addTransaction({
        date: `${key}-15`, name: 'Hardware store', category: 'Housing', amount: -64.25, accountId: 'ac-checking',
      }),
    );
    const added = app.ctx.transactions.find((t) => t.name === 'Hardware store')!;
    app.run((ctx) => ctx.deleteTransaction(added.id));

    expect(familyStash(app.ctx.accounts)).toBe(before);
  });

  it('keeps the stash level when money moves between family accounts', () => {
    const app = mountStashfam();
    app.signIn();
    const before = familyStash(app.ctx.accounts);

    const result = app.run((ctx) => ctx.transfer('ac-checking', 'ac-savings', 500));

    expect(result.ok).toBe(true);
    expect(familyStash(app.ctx.accounts)).toBe(before);
    expect(app.ctx.accounts.find((a) => a.id === 'ac-savings')!.balance).toBe(10540);
    expect(stashChangeThisMonth(app.ctx.ledger, key)).toBe(340);
  });

  it('takes both halves of a transfer away together', () => {
    const app = mountStashfam();
    app.signIn();
    app.run((ctx) => ctx.transfer('ac-checking', 'ac-savings', 500));
    const half = app.ctx.transactions.find((t) => t.transferId)!;
    const count = app.ctx.transactions.filter((t) => t.transferId === half.transferId).length;
    expect(count).toBe(2);

    app.run((ctx) => ctx.deleteTransaction(half.id));

    expect(app.ctx.transactions.filter((t) => t.transferId === half.transferId)).toHaveLength(0);
    expect(app.ctx.accounts.find((a) => a.id === 'ac-savings')!.balance).toBe(10040);
  });
});

describe('bills', () => {
  it('records a charge when marked paid and takes it back on undo', () => {
    const app = mountStashfam();
    app.signIn();
    const before = familyStash(app.ctx.accounts);
    const spentBefore = spentThisMonth(app.ctx.ledger, key);

    app.run((ctx) => ctx.markBillPaid('b-phone'));
    expect(familyStash(app.ctx.accounts)).toBe(before - 88);
    expect(spentThisMonth(app.ctx.ledger, key)).toBe(spentBefore + 88);

    app.run((ctx) => ctx.markBillUnpaid('b-phone'));
    expect(familyStash(app.ctx.accounts)).toBe(before);
    expect(spentThisMonth(app.ctx.ledger, key)).toBe(spentBefore);
  });

  it('will not pay the same bill twice in a month', () => {
    const app = mountStashfam();
    app.signIn();
    app.run((ctx) => ctx.markBillPaid('b-phone'));
    const result = app.run((ctx) => ctx.markBillPaid('b-phone'));
    expect(result.ok).toBe(false);
  });
});

describe('chores and allowance', () => {
  it('pays a kid nothing until a parent approves', () => {
    const app = mountStashfam();
    app.signIn();
    const mayaBefore = kidAccount(app.ctx.accounts, 'u-maya')!.balance;

    app.run((ctx) => ctx.submitChore('c-2'));
    expect(choreStatus(app.ctx.chores.find((c) => c.id === 'c-2')!)).toBe('submitted');
    expect(kidAccount(app.ctx.accounts, 'u-maya')!.balance).toBe(mayaBefore);

    app.run((ctx) => ctx.approveChore('c-2'));
    expect(choreStatus(app.ctx.chores.find((c) => c.id === 'c-2')!)).toBe('approved');
    expect(kidAccount(app.ctx.accounts, 'u-maya')!.balance).toBe(mayaBefore + 3);
  });

  it('lets a parent send a claim back without paying it', () => {
    const app = mountStashfam();
    app.signIn();
    const leoBefore = kidAccount(app.ctx.accounts, 'u-leo')!.balance;

    app.run((ctx) => ctx.declineChore('c-5'));

    expect(choreStatus(app.ctx.chores.find((c) => c.id === 'c-5')!)).toBe('open');
    expect(kidAccount(app.ctx.accounts, 'u-leo')!.balance).toBe(leoBefore);
  });

  it('moves allowance from checking into the kid, once per period', () => {
    const app = mountStashfam();
    app.signIn();
    const stashBefore = familyStash(app.ctx.accounts);
    const mayaBefore = kidAccount(app.ctx.accounts, 'u-maya')!.balance;
    expect(allowanceDue(app.ctx.members.find((m) => m.id === 'u-maya')!)).toBe(true);

    app.run((ctx) => ctx.payAllowance('u-maya'));

    expect(kidAccount(app.ctx.accounts, 'u-maya')!.balance).toBe(mayaBefore + 10);
    expect(familyStash(app.ctx.accounts)).toBe(stashBefore - 10);
    expect(allowanceDue(app.ctx.members.find((m) => m.id === 'u-maya')!)).toBe(false);
  });
});

describe('family members', () => {
  it('gives a new kid a stash of their own', () => {
    const app = mountStashfam();
    app.signIn();

    const result = app.run((ctx) =>
      ctx.addMember({ name: 'Nina', email: 'nina@rivera.family', password: 'stashfam', role: 'kid', age: 7 }),
    );

    expect(result.ok).toBe(true);
    const nina = app.ctx.members.find((m) => m.name === 'Nina')!;
    expect(kidAccount(app.ctx.accounts, nina.id)).toBeDefined();
  });

  it('refuses an email that already has an account', () => {
    const app = mountStashfam();
    app.signIn();
    const result = app.run((ctx) =>
      ctx.addMember({ name: 'Imposter', email: 'dana@rivera.family', password: 'stashfam', role: 'parent' }),
    );
    expect(result.ok).toBe(false);
  });

  it('will not leave a family without a parent', () => {
    const app = mountStashfam();
    app.signIn();
    app.run((ctx) => ctx.removeMember('u-dana'));
    const result = app.run((ctx) => ctx.removeMember('u-sam'));
    expect(result.ok).toBe(false);
  });

  it("hands a departing kid's stash back to the family", () => {
    const app = mountStashfam();
    app.signIn();
    const before = familyStash(app.ctx.accounts);

    app.run((ctx) => ctx.removeMember('u-leo'));

    expect(app.ctx.members.find((m) => m.id === 'u-leo')).toBeUndefined();
    expect(familyStash(app.ctx.accounts)).toBe(before + 72);
    expect(app.ctx.goals.find((g) => g.ownerId === 'u-leo')).toBeUndefined();
  });
});

describe('backup', () => {
  it('survives a round trip through the export file', () => {
    const app = mountStashfam();
    app.signIn();
    app.run((ctx) => ctx.acceptMove());
    const text = app.run((ctx) => ctx.exportBackup());
    const stash = familyStash(app.ctx.accounts);

    app.run((ctx) => ctx.resetDemo());
    app.signIn();
    expect(familyStash(app.ctx.accounts)).not.toBe(stash);

    const result = app.run((ctx) => ctx.importBackup(text));
    expect(result.ok).toBe(true);
    expect(familyStash(app.ctx.accounts)).toBe(stash);
  });

  it('rejects a file that is not a Stashfam backup', () => {
    const app = mountStashfam();
    app.signIn();
    expect(app.run((ctx) => ctx.importBackup('{"hello":"world"}')).ok).toBe(false);
    expect(app.run((ctx) => ctx.importBackup('not json at all')).ok).toBe(false);
  });
});
