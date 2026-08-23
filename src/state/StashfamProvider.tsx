import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { monthKey, monthKeyName, periodKey, weekKey } from '../lib/dates';
import { formatMoneyShort, toCents } from '../lib/money';
import { fundName, suggestMove } from '../lib/moveEngine';
import { billPayment, checkingAccount, choreStatus, kidAccount, stashTransactions } from '../lib/selectors';
import { fromBackup, localStore, makeId, toBackup } from './persistence';
import type { StashfamStore } from './persistence';
import { createSeedData } from './seed';
import type {
  Account,
  AccountKind,
  ActivityIcon,
  AllowanceCadence,
  Bill,
  Chore,
  Family,
  Goal,
  Move,
  Role,
  StashfamData,
  Transaction,
  User,
} from './types';

export type Result = { ok: true } | { ok: false; error: string };

interface SignupInput {
  familyName: string;
  name: string;
  email: string;
  password: string;
}

export interface GoalInput {
  label: string;
  target: number;
  /** Display name of the owner, or undefined for the whole fam. */
  owner?: string;
  /** ISO date the family wants it funded by. */
  targetDate?: string;
}

export interface MemberInput {
  name: string;
  email: string;
  password: string;
  role: Role;
  age?: number;
  allowance?: number;
  allowanceCadence?: AllowanceCadence;
}

export interface AccountInput {
  name: string;
  kind: AccountKind;
  balance: number;
  ownerId?: string;
}

export interface TransactionInput {
  date: string;
  name: string;
  category: string;
  /** Positive for money in, negative for money out. */
  amount: number;
  accountId: string;
  icon?: ActivityIcon;
}

export interface BillInput {
  name: string;
  amount: number;
  category: string;
  dueDay: number;
  autopay: boolean;
}

export interface ChoreInput {
  kidId: string;
  label: string;
  reward: number;
  recurring: boolean;
}

const KID_COLORS = ['var(--coral-500)', 'var(--sky-500)', 'var(--amber-500)', 'var(--lime-500)'];
const PARENT_COLORS = ['var(--lime-500)', 'var(--amber-500)', 'var(--green-600)'];

interface StashfamContextValue {
  data: StashfamData;
  user: User | null;
  family: Family | null;
  members: User[];
  accounts: Account[];
  goals: Goal[];
  transactions: Transaction[];
  /** Transactions on the family's own accounts — kid stashes excluded. Every
   *  family-level figure is computed from this, never from `transactions`. */
  ledger: Transaction[];
  bills: Bill[];
  chores: Chore[];
  currentMove: Move | null;
  /** Past moves, newest first. */
  moveHistory: Move[];

  /** The real calendar month. Moves are only ever made for this one. */
  monthKey: string;
  monthName: string;
  /** The month the screens are showing — may be in the past. */
  viewMonth: string;
  viewMonthName: string;
  setViewMonth: (key: string) => void;
  /** Months with data, newest first. */
  availableMonths: string[];

  login: (email: string, password: string) => Result;
  signup: (input: SignupInput) => Result;
  logout: () => void;

  addMember: (input: MemberInput) => Result;
  updateMember: (userId: string, patch: Partial<MemberInput>) => Result;
  removeMember: (userId: string) => Result;

  addAccount: (input: AccountInput) => Account | null;
  updateAccount: (accountId: string, patch: Partial<AccountInput>) => void;
  deleteAccount: (accountId: string) => Result;

  addTransaction: (input: TransactionInput) => Result;
  updateTransaction: (txId: string, input: TransactionInput) => Result;
  deleteTransaction: (txId: string) => void;
  transfer: (fromId: string, toId: string, amount: number, label?: string) => Result;

  addGoal: (input: GoalInput) => Goal | null;
  updateGoal: (goalId: string, input: GoalInput) => Result;
  deleteGoal: (goalId: string) => Result;
  contribute: (goalId: string, amount: number) => Result;

  acceptMove: () => void;
  dismissMove: () => void;

  addChore: (input: ChoreInput) => void;
  updateChore: (choreId: string, input: Omit<ChoreInput, 'kidId'>) => void;
  deleteChore: (choreId: string) => void;
  /** A kid says it's done — nothing is paid until a parent approves. */
  submitChore: (choreId: string) => void;
  approveChore: (choreId: string) => Result;
  declineChore: (choreId: string) => void;

  payAllowance: (kidId: string) => Result;

  addBill: (input: BillInput) => Bill | null;
  updateBill: (billId: string, input: BillInput) => void;
  deleteBill: (billId: string) => void;
  markBillPaid: (billId: string) => Result;
  markBillUnpaid: (billId: string) => void;

  updateFamily: (patch: Partial<Family>) => void;
  setCategoryPlan: (plan: Record<string, number>) => void;

  exportBackup: () => string;
  importBackup: (text: string) => Result;
  resetDemo: () => void;
}

const StashfamContext = createContext<StashfamContextValue | null>(null);

export function StashfamProvider({
  children,
  store = localStore,
}: {
  children: ReactNode;
  store?: StashfamStore;
}) {
  const [data, setData] = useState<StashfamData>(() => store.load());
  const key = monthKey();
  const [viewMonth, setViewMonth] = useState(key);

  useEffect(() => {
    store.save(data);
  }, [data, store]);

  // Another tab changed the data — take its version rather than clobbering it.
  useEffect(() => store.subscribe(setData), [store]);

  const user = useMemo(
    () => data.users.find((u) => u.id === data.sessionUserId) ?? null,
    [data.users, data.sessionUserId],
  );
  const familyId = user?.familyId ?? null;

  const family = useMemo(
    () => data.families.find((f) => f.id === familyId) ?? null,
    [data.families, familyId],
  );
  const members = useMemo(
    () => (familyId ? data.users.filter((u) => u.familyId === familyId) : []),
    [data.users, familyId],
  );
  const accounts = useMemo(
    () => (familyId ? data.accounts.filter((a) => a.familyId === familyId) : []),
    [data.accounts, familyId],
  );
  const goals = useMemo(
    () => (familyId ? data.goals.filter((g) => g.familyId === familyId) : []),
    [data.goals, familyId],
  );
  const bills = useMemo(
    () => (familyId ? data.bills.filter((b) => b.familyId === familyId) : []),
    [data.bills, familyId],
  );
  const chores = useMemo(
    () => (familyId ? data.chores.filter((c) => c.familyId === familyId) : []),
    [data.chores, familyId],
  );
  const transactions = useMemo(
    () =>
      (familyId ? data.transactions.filter((t) => t.familyId === familyId) : [])
        .slice()
        .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)),
    [data.transactions, familyId],
  );

  const ledger = useMemo(() => stashTransactions(transactions, accounts), [transactions, accounts]);

  const availableMonths = useMemo(() => {
    const set = new Set<string>([key]);
    for (const t of transactions) set.add(t.date.slice(0, 7));
    return [...set].sort().reverse();
  }, [transactions, key]);

  // ---- Helpers ---------------------------------------------------------

  /** Applies signed deltas to account balances in one pass. */
  const applyBalances = (list: Account[], deltas: Record<string, number>): Account[] =>
    list.map((a) => (deltas[a.id] ? { ...a, balance: toCents(a.balance + deltas[a.id]) } : a));

  // ---- One move per family per month ------------------------------------

  useEffect(() => {
    if (!family) return;
    if (data.moves.some((m) => m.familyId === family.id && m.monthKey === key)) return;

    const suggestion = suggestMove({
      family,
      goals: data.goals.filter((g) => g.familyId === family.id),
      transactions: data.transactions.filter((t) => t.familyId === family.id),
      accounts: data.accounts.filter((a) => a.familyId === family.id),
      monthKey: key,
      categoryPlan: family.categoryPlan ?? {},
    });
    if (!suggestion) return;

    const move: Move = {
      id: makeId('mv'),
      familyId: family.id,
      monthKey: key,
      month: monthKeyName(key),
      status: 'open',
      ...suggestion,
    };
    setData((prev) => {
      if (prev.moves.some((m) => m.familyId === family.id && m.monthKey === key)) return prev;
      return { ...prev, moves: [...prev.moves, move] };
    });
  }, [family, data.moves, data.goals, data.transactions, data.accounts, key]);

  const currentMove = useMemo(
    () => data.moves.find((m) => m.familyId === familyId && m.monthKey === key) ?? null,
    [data.moves, familyId, key],
  );

  const moveHistory = useMemo(
    () =>
      data.moves
        .filter((m) => m.familyId === familyId && m.monthKey !== key)
        .sort((a, b) => (a.monthKey < b.monthKey ? 1 : -1)),
    [data.moves, familyId, key],
  );

  // ---- Auth -------------------------------------------------------------

  const login = useCallback<StashfamContextValue['login']>(
    (email, password) => {
      const match = data.users.find(
        (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
      );
      if (!match) return { ok: false, error: "That email and password don't match an account." };
      setData((prev) => ({ ...prev, sessionUserId: match.id }));
      return { ok: true };
    },
    [data.users],
  );

  const signup = useCallback<StashfamContextValue['signup']>(
    ({ familyName, name, email, password }) => {
      const taken = data.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (taken) return { ok: false, error: 'That email already has an account. Log in instead.' };

      const newFamilyId = makeId('fam');
      const userId = makeId('u');

      const newFamily: Family = {
        id: newFamilyId,
        name: familyName.trim() || `${name.trim()}'s fam`,
        plan: 'Sprout',
        monthlyBudget: 0,
        autoMove: false,
        categoryPlan: {},
      };
      const newUser: User = {
        id: userId,
        familyId: newFamilyId,
        name: name.trim(),
        email: email.trim(),
        password,
        role: 'parent',
        initials: initialsFor(name),
        color: PARENT_COLORS[0],
      };
      const checking: Account = {
        id: makeId('ac'),
        familyId: newFamilyId,
        name: 'Everyday checking',
        kind: 'checking',
        balance: 0,
      };

      setData((prev) => ({
        ...prev,
        families: [...prev.families, newFamily],
        users: [...prev.users, newUser],
        accounts: [...prev.accounts, checking],
        sessionUserId: userId,
      }));
      return { ok: true };
    },
    [data.users],
  );

  const logout = useCallback(() => {
    setData((prev) => ({ ...prev, sessionUserId: null }));
  }, []);

  // ---- Members ----------------------------------------------------------

  const addMember = useCallback<StashfamContextValue['addMember']>(
    (input) => {
      if (!familyId) return { ok: false, error: 'Log in first.' };
      if (!input.name.trim()) return { ok: false, error: 'Give them a name.' };
      if (!input.email.trim()) return { ok: false, error: 'Enter an email address.' };
      if (data.users.some((u) => u.email.toLowerCase() === input.email.trim().toLowerCase())) {
        return { ok: false, error: 'That email already has an account.' };
      }
      if (input.password.length < 6) return { ok: false, error: 'Use at least 6 characters for the password.' };

      const userId = makeId('u');
      const isKid = input.role === 'kid';
      const sameRole = data.users.filter((u) => u.familyId === familyId && u.role === input.role).length;
      const palette = isKid ? KID_COLORS : PARENT_COLORS;

      const member: User = {
        id: userId,
        familyId,
        name: input.name.trim(),
        email: input.email.trim(),
        password: input.password,
        role: input.role,
        initials: initialsFor(input.name),
        color: palette[sameRole % palette.length],
        age: isKid ? input.age : undefined,
        allowance: isKid ? input.allowance : undefined,
        allowanceCadence: isKid ? (input.allowanceCadence ?? 'weekly') : undefined,
      };

      // Every kid gets a stash of their own the moment they join.
      const stash: Account | null = isKid
        ? {
            id: makeId('ac'),
            familyId,
            name: `${member.name}'s stash`,
            kind: 'kid',
            balance: 0,
            ownerId: userId,
          }
        : null;

      setData((prev) => ({
        ...prev,
        users: [...prev.users, member],
        accounts: stash ? [...prev.accounts, stash] : prev.accounts,
      }));
      return { ok: true };
    },
    [familyId, data.users],
  );

  const updateMember = useCallback<StashfamContextValue['updateMember']>(
    (userId, patch) => {
      const target = data.users.find((u) => u.id === userId);
      if (!target) return { ok: false, error: 'That person is no longer on the account.' };
      if (patch.email !== undefined) {
        const clash = data.users.some(
          (u) => u.id !== userId && u.email.toLowerCase() === patch.email!.trim().toLowerCase(),
        );
        if (clash) return { ok: false, error: 'Another account already uses that email.' };
      }

      setData((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId
            ? {
                ...u,
                ...(patch.name !== undefined ? { name: patch.name.trim(), initials: initialsFor(patch.name) } : {}),
                ...(patch.email !== undefined ? { email: patch.email.trim() } : {}),
                ...(patch.password ? { password: patch.password } : {}),
                ...(patch.age !== undefined ? { age: patch.age } : {}),
                ...(patch.allowance !== undefined ? { allowance: patch.allowance } : {}),
                ...(patch.allowanceCadence !== undefined ? { allowanceCadence: patch.allowanceCadence } : {}),
              }
            : u,
        ),
        // A renamed kid renames their stash and their goals with them.
        accounts:
          patch.name !== undefined
            ? prev.accounts.map((a) =>
                a.ownerId === userId ? { ...a, name: `${patch.name!.trim()}'s stash` } : a,
              )
            : prev.accounts,
        goals:
          patch.name !== undefined
            ? prev.goals.map((g) => (g.ownerId === userId ? { ...g, owner: patch.name!.trim() } : g))
            : prev.goals,
      }));
      return { ok: true };
    },
    [data.users],
  );

  const removeMember = useCallback<StashfamContextValue['removeMember']>(
    (userId) => {
      if (!familyId) return { ok: false, error: 'Log in first.' };
      if (userId === user?.id) return { ok: false, error: "You can't remove yourself." };

      const target = data.users.find((u) => u.id === userId);
      if (!target) return { ok: false, error: 'That person is no longer on the account.' };

      const parents = data.users.filter((u) => u.familyId === familyId && u.role === 'parent');
      if (target.role === 'parent' && parents.length <= 1) {
        return { ok: false, error: 'A family needs at least one parent on the account.' };
      }

      const stash = kidAccount(
        data.accounts.filter((a) => a.familyId === familyId),
        userId,
      );
      const returned = toCents(stash?.balance ?? 0);
      const checking = checkingAccount(data.accounts.filter((a) => a.familyId === familyId));

      setData((prev) => {
        const next: StashfamData = {
          ...prev,
          users: prev.users.filter((u) => u.id !== userId),
          accounts: prev.accounts.filter((a) => a.ownerId !== userId),
          goals: prev.goals.filter((g) => g.ownerId !== userId),
          chores: prev.chores.filter((c) => c.kidId !== userId),
          lessons: prev.lessons.filter((l) => l.kidId !== userId),
        };
        if (returned > 0 && checking) {
          next.accounts = applyBalances(next.accounts, { [checking.id]: returned });
          next.transactions = [
            {
              id: makeId('t'),
              familyId,
              date: today(),
              name: `${target.name} left — stash returned to checking`,
              category: 'Transfer',
              amount: returned,
              icon: 'arrow-left-right',
              accountId: checking.id,
              internal: true,
            },
            ...prev.transactions,
          ];
        }
        return next;
      });
      return { ok: true };
    },
    [familyId, user?.id, data.users, data.accounts],
  );

  // ---- Accounts ---------------------------------------------------------

  const addAccount = useCallback<StashfamContextValue['addAccount']>(
    ({ name, kind, balance, ownerId }) => {
      if (!familyId) return null;
      const account: Account = {
        id: makeId('ac'),
        familyId,
        name: name.trim(),
        kind,
        balance: toCents(balance),
        ownerId,
      };
      setData((prev) => ({ ...prev, accounts: [...prev.accounts, account] }));
      return account;
    },
    [familyId],
  );

  const updateAccount = useCallback<StashfamContextValue['updateAccount']>((accountId, patch) => {
    setData((prev) => ({
      ...prev,
      accounts: prev.accounts.map((a) =>
        a.id === accountId
          ? {
              ...a,
              ...(patch.name !== undefined ? { name: patch.name.trim() } : {}),
              ...(patch.kind !== undefined ? { kind: patch.kind } : {}),
              ...(patch.balance !== undefined ? { balance: toCents(patch.balance) } : {}),
            }
          : a,
      ),
    }));
  }, []);

  const deleteAccount = useCallback<StashfamContextValue['deleteAccount']>(
    (accountId) => {
      const account = data.accounts.find((a) => a.id === accountId);
      if (!account) return { ok: false, error: 'That account no longer exists.' };
      if (account.kind === 'kid') {
        return { ok: false, error: "A kid's stash goes away with the kid, not on its own." };
      }
      const others = data.accounts.filter((a) => a.familyId === account.familyId && a.kind !== 'kid');
      if (others.length <= 1) return { ok: false, error: 'Keep at least one family account.' };

      setData((prev) => ({
        ...prev,
        accounts: prev.accounts.filter((a) => a.id !== accountId),
        transactions: prev.transactions.filter((t) => t.accountId !== accountId),
      }));
      return { ok: true };
    },
    [data.accounts],
  );

  // ---- Transactions -----------------------------------------------------

  const addTransaction = useCallback<StashfamContextValue['addTransaction']>(
    (input) => {
      if (!familyId) return { ok: false, error: 'Log in first.' };
      if (!input.name.trim()) return { ok: false, error: 'What was it for?' };
      if (!input.amount) return { ok: false, error: 'Enter an amount above $0.00.' };
      if (!data.accounts.some((a) => a.id === input.accountId)) {
        return { ok: false, error: 'Pick an account.' };
      }

      const entry: Transaction = {
        id: makeId('t'),
        familyId,
        date: input.date,
        name: input.name.trim(),
        category: input.category.trim() || 'Other',
        amount: toCents(input.amount),
        icon: input.icon ?? (input.amount > 0 ? 'arrow-down-left' : 'shopping-cart'),
        accountId: input.accountId,
      };

      setData((prev) => ({
        ...prev,
        transactions: [entry, ...prev.transactions],
        accounts: applyBalances(prev.accounts, { [entry.accountId]: entry.amount }),
      }));
      return { ok: true };
    },
    [familyId, data.accounts],
  );

  const updateTransaction = useCallback<StashfamContextValue['updateTransaction']>(
    (txId, input) => {
      const existing = data.transactions.find((t) => t.id === txId);
      if (!existing) return { ok: false, error: 'That transaction no longer exists.' };
      if (existing.transferId) {
        return { ok: false, error: 'Transfers are edited by deleting and redoing them.' };
      }
      if (!input.name.trim()) return { ok: false, error: 'What was it for?' };
      if (!input.amount) return { ok: false, error: 'Enter an amount above $0.00.' };

      const amount = toCents(input.amount);
      const deltas: Record<string, number> = {};
      deltas[existing.accountId] = (deltas[existing.accountId] ?? 0) - existing.amount;
      deltas[input.accountId] = (deltas[input.accountId] ?? 0) + amount;

      setData((prev) => ({
        ...prev,
        transactions: prev.transactions.map((t) =>
          t.id === txId
            ? {
                ...t,
                date: input.date,
                name: input.name.trim(),
                category: input.category.trim() || 'Other',
                amount,
                accountId: input.accountId,
                icon: input.icon ?? t.icon,
              }
            : t,
        ),
        accounts: applyBalances(prev.accounts, deltas),
        // A goal contribution that changed size changes the goal with it.
        goals: existing.goalId
          ? prev.goals.map((g) =>
              g.id === existing.goalId
                ? { ...g, current: toCents(Math.max(0, g.current + existing.amount - amount)) }
                : g,
            )
          : prev.goals,
      }));
      return { ok: true };
    },
    [data.transactions],
  );

  const deleteTransaction = useCallback<StashfamContextValue['deleteTransaction']>(
    (txId) => {
      const existing = data.transactions.find((t) => t.id === txId);
      if (!existing) return;

      // Both halves of a transfer go together or the books stop balancing.
      const group = existing.transferId
        ? data.transactions.filter((t) => t.transferId === existing.transferId)
        : [existing];

      const deltas: Record<string, number> = {};
      for (const t of group) deltas[t.accountId] = (deltas[t.accountId] ?? 0) - t.amount;
      const ids = new Set(group.map((t) => t.id));

      setData((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((t) => !ids.has(t.id)),
        accounts: applyBalances(prev.accounts, deltas),
        goals: existing.goalId
          ? prev.goals.map((g) =>
              g.id === existing.goalId
                ? { ...g, current: toCents(Math.max(0, g.current + existing.amount)) }
                : g,
            )
          : prev.goals,
      }));
    },
    [data.transactions],
  );

  const transfer = useCallback<StashfamContextValue['transfer']>(
    (fromId, toId, amount, label) => {
      if (!familyId) return { ok: false, error: 'Log in first.' };
      if (fromId === toId) return { ok: false, error: 'Pick two different accounts.' };
      const from = data.accounts.find((a) => a.id === fromId);
      const to = data.accounts.find((a) => a.id === toId);
      if (!from || !to) return { ok: false, error: 'Pick two accounts.' };
      if (amount <= 0) return { ok: false, error: 'Enter an amount above $0.00.' };
      if (from.balance < amount) return { ok: false, error: `${from.name} doesn't have that much right now.` };

      const transferId = makeId('tr');
      const value = toCents(amount);
      const name = label ?? `${from.name} → ${to.name}`;
      const pair: Transaction[] = [
        { id: makeId('t'), familyId, date: today(), name, category: 'Transfer', amount: -value, icon: 'arrow-left-right', accountId: fromId, internal: true, transferId },
        { id: makeId('t'), familyId, date: today(), name, category: 'Transfer', amount: value, icon: 'arrow-left-right', accountId: toId, internal: true, transferId },
      ];

      setData((prev) => ({
        ...prev,
        transactions: [...pair, ...prev.transactions],
        accounts: applyBalances(prev.accounts, { [fromId]: -value, [toId]: value }),
      }));
      return { ok: true };
    },
    [familyId, data.accounts],
  );

  // ---- Goals ------------------------------------------------------------

  const addGoal = useCallback<StashfamContextValue['addGoal']>(
    ({ label, target, owner, targetDate }) => {
      if (!familyId) return null;
      const ownerUser = owner ? data.users.find((u) => u.familyId === familyId && u.name === owner) : undefined;
      const goal: Goal = {
        id: makeId('g'),
        familyId,
        label: label.trim(),
        current: 0,
        target: toCents(target),
        tone: ownerUser ? 'kid' : 'goal',
        owner: ownerUser?.name,
        ownerId: ownerUser?.id,
        targetDate: targetDate || undefined,
        createdAt: today(),
      };
      setData((prev) => ({ ...prev, goals: [...prev.goals, goal] }));
      return goal;
    },
    [familyId, data.users],
  );

  const updateGoal = useCallback<StashfamContextValue['updateGoal']>(
    (goalId, { label, target, owner, targetDate }) => {
      if (!familyId) return { ok: false, error: 'Log in first.' };
      const goal = data.goals.find((g) => g.id === goalId);
      if (!goal) return { ok: false, error: 'That goal no longer exists.' };
      if (!label.trim()) return { ok: false, error: 'Give the goal a name.' };
      if (target <= 0) return { ok: false, error: 'Enter an amount above $0.00.' };
      if (target < goal.current) {
        return {
          ok: false,
          error: `This goal already holds ${formatMoneyShort(goal.current)}. Set a target at least that high.`,
        };
      }

      const ownerUser = owner ? data.users.find((u) => u.familyId === familyId && u.name === owner) : undefined;
      const renamed = label.trim() !== goal.label;

      setData((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId
            ? {
                ...g,
                label: label.trim(),
                target: toCents(target),
                owner: ownerUser?.name,
                ownerId: ownerUser?.id,
                targetDate: targetDate || undefined,
                tone: ownerUser ? 'kid' : g.tone === 'kid' ? 'goal' : g.tone,
                shortName: renamed ? undefined : g.shortName,
              }
            : g,
        ),
        // An open move naming the old goal reads as a stale instruction.
        moves: renamed
          ? prev.moves.filter((m) => !(m.goalId === goalId && m.status === 'open'))
          : prev.moves,
      }));
      return { ok: true };
    },
    [familyId, data.goals, data.users],
  );

  const deleteGoal = useCallback<StashfamContextValue['deleteGoal']>(
    (goalId) => {
      if (!familyId) return { ok: false, error: 'Log in first.' };
      const goal = data.goals.find((g) => g.id === goalId);
      if (!goal) return { ok: false, error: 'That goal no longer exists.' };

      const famAccounts = data.accounts.filter((a) => a.familyId === familyId);
      const destination = goal.ownerId ? kidAccount(famAccounts, goal.ownerId) : checkingAccount(famAccounts);
      const returned = toCents(goal.current);

      setData((prev) => {
        const next: StashfamData = {
          ...prev,
          goals: prev.goals.filter((g) => g.id !== goalId),
          moves: prev.moves.filter((m) => !(m.goalId === goalId && m.status === 'open')),
        };
        if (returned > 0 && destination) {
          next.accounts = applyBalances(prev.accounts, { [destination.id]: returned });
          next.transactions = [
            {
              id: makeId('t'),
              familyId,
              date: today(),
              name: `Closed ${fundName(goal)} — returned to ${destination.name.toLowerCase()}`,
              category: 'Goal',
              amount: returned,
              icon: 'piggy-bank',
              accountId: destination.id,
              internal: true,
            },
            ...prev.transactions,
          ];
        }
        return next;
      });
      return { ok: true };
    },
    [familyId, data.goals, data.accounts],
  );

  const contribute = useCallback<StashfamContextValue['contribute']>(
    (goalId, amount) => {
      if (!familyId) return { ok: false, error: 'Log in first.' };
      const goal = data.goals.find((g) => g.id === goalId);
      if (!goal) return { ok: false, error: 'That goal no longer exists.' };
      if (amount <= 0) return { ok: false, error: 'Enter an amount above $0.00.' };

      // A kid's goal is funded from their own stash; the family's from checking.
      const famAccounts = data.accounts.filter((a) => a.familyId === familyId);
      const source = goal.ownerId ? kidAccount(famAccounts, goal.ownerId) : checkingAccount(famAccounts);
      if (!source) return { ok: false, error: 'No account to move this from.' };
      if (source.balance < amount) {
        return { ok: false, error: `${source.name} doesn't have that much right now.` };
      }

      const value = toCents(amount);
      const entry: Transaction = {
        id: makeId('t'),
        familyId,
        date: today(),
        name: `Moved to ${fundName(goal)}`,
        category: 'Goal',
        amount: -value,
        icon: 'piggy-bank',
        accountId: source.id,
        internal: true,
        goalId,
      };

      setData((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId ? { ...g, current: toCents(Math.min(g.target, g.current + value)) } : g,
        ),
        accounts: applyBalances(prev.accounts, { [source.id]: -value }),
        transactions: [entry, ...prev.transactions],
      }));
      return { ok: true };
    },
    [familyId, data.goals, data.accounts],
  );

  // ---- Moves ------------------------------------------------------------

  const acceptMove = useCallback(() => {
    if (!currentMove || !familyId || currentMove.status !== 'open') return;
    const move = currentMove;

    setData((prev) => {
      const next: StashfamData = {
        ...prev,
        moves: prev.moves.map((m) => (m.id === move.id ? { ...m, status: 'accepted' } : m)),
      };
      const famAccounts = prev.accounts.filter((a) => a.familyId === familyId);

      if (move.kind === 'goal' && move.goalId && move.amount > 0) {
        const goal = prev.goals.find((g) => g.id === move.goalId);
        const source = goal?.ownerId ? kidAccount(famAccounts, goal.ownerId) : checkingAccount(famAccounts);
        if (goal && source) {
          next.goals = prev.goals.map((g) =>
            g.id === goal.id ? { ...g, current: toCents(Math.min(g.target, g.current + move.amount)) } : g,
          );
          next.accounts = applyBalances(prev.accounts, { [source.id]: -move.amount });
          next.transactions = [
            {
              id: makeId('t'),
              familyId,
              date: today(),
              name: `Move made — ${fundName(goal)}`,
              category: 'Goal',
              amount: -toCents(move.amount),
              icon: 'piggy-bank',
              accountId: source.id,
              internal: true,
              goalId: goal.id,
            },
            ...prev.transactions,
          ];
        }
      }

      if (move.kind === 'transfer' && move.fromAccountId && move.toAccountId && move.amount > 0) {
        const from = famAccounts.find((a) => a.id === move.fromAccountId);
        const to = famAccounts.find((a) => a.id === move.toAccountId);
        if (from && to && from.balance >= move.amount) {
          const transferId = makeId('tr');
          const value = toCents(move.amount);
          const name = `Move made — ${from.name} → ${to.name}`;
          next.accounts = applyBalances(prev.accounts, { [from.id]: -value, [to.id]: value });
          next.transactions = [
            { id: makeId('t'), familyId, date: today(), name, category: 'Transfer', amount: -value, icon: 'arrow-left-right', accountId: from.id, internal: true, transferId },
            { id: makeId('t'), familyId, date: today(), name, category: 'Transfer', amount: value, icon: 'arrow-left-right', accountId: to.id, internal: true, transferId },
            ...prev.transactions,
          ];
        }
      }

      if (move.kind === 'trim' && move.category && move.amount > 0) {
        next.families = prev.families.map((f) => {
          if (f.id !== familyId) return f;
          const current = f.categoryPlan[move.category!] ?? 0;
          return {
            ...f,
            categoryPlan: { ...f.categoryPlan, [move.category!]: toCents(Math.max(0, current - move.amount)) },
          };
        });
      }

      return next;
    });
  }, [currentMove, familyId]);

  const dismissMove = useCallback(() => {
    if (!currentMove) return;
    setData((prev) => ({
      ...prev,
      moves: prev.moves.map((m) => (m.id === currentMove.id ? { ...m, status: 'dismissed' } : m)),
    }));
  }, [currentMove]);

  // ---- Chores -----------------------------------------------------------

  const addChore = useCallback<StashfamContextValue['addChore']>(
    ({ kidId, label, reward, recurring }) => {
      if (!familyId) return;
      const chore: Chore = {
        id: makeId('c'),
        familyId,
        kidId,
        label: label.trim(),
        reward: toCents(reward),
        recurring,
        status: 'open',
        weekKey: weekKey(),
      };
      setData((prev) => ({ ...prev, chores: [...prev.chores, chore] }));
    },
    [familyId],
  );

  const updateChore = useCallback<StashfamContextValue['updateChore']>((choreId, input) => {
    setData((prev) => ({
      ...prev,
      chores: prev.chores.map((c) =>
        c.id === choreId
          ? { ...c, label: input.label.trim(), reward: toCents(input.reward), recurring: input.recurring }
          : c,
      ),
    }));
  }, []);

  const deleteChore = useCallback<StashfamContextValue['deleteChore']>((choreId) => {
    setData((prev) => ({ ...prev, chores: prev.chores.filter((c) => c.id !== choreId) }));
  }, []);

  const submitChore = useCallback<StashfamContextValue['submitChore']>((choreId) => {
    setData((prev) => ({
      ...prev,
      chores: prev.chores.map((c) => {
        if (c.id !== choreId) return c;
        const live = choreStatus(c);
        // Tapping a submitted chore takes the claim back; approved is a parent's call.
        if (live === 'approved') return c;
        return { ...c, status: live === 'submitted' ? 'open' : 'submitted', weekKey: weekKey() };
      }),
    }));
  }, []);

  const approveChore = useCallback<StashfamContextValue['approveChore']>(
    (choreId) => {
      if (!familyId) return { ok: false, error: 'Log in first.' };
      const chore = data.chores.find((c) => c.id === choreId);
      if (!chore) return { ok: false, error: 'That chore is gone.' };
      if (choreStatus(chore) === 'approved') return { ok: false, error: 'Already paid.' };

      const famAccounts = data.accounts.filter((a) => a.familyId === familyId);
      const stash = kidAccount(famAccounts, chore.kidId);
      const source = checkingAccount(famAccounts);
      const kid = data.users.find((u) => u.id === chore.kidId);
      if (!stash || !source) return { ok: false, error: 'That kid has no stash to pay into.' };
      if (source.balance < chore.reward) {
        return { ok: false, error: `${source.name} doesn't have that much right now.` };
      }

      const value = toCents(chore.reward);
      setData((prev) => ({
        ...prev,
        chores: prev.chores.map((c) =>
          c.id === choreId ? { ...c, status: 'approved', weekKey: weekKey() } : c,
        ),
        accounts: applyBalances(prev.accounts, { [source.id]: -value, [stash.id]: value }),
        transactions: [
          { id: makeId('t'), familyId, date: today(), name: `${kid?.name ?? 'Kid'} — ${chore.label}`, category: 'Kids', amount: -value, icon: 'coins', accountId: source.id, internal: true },
          { id: makeId('t'), familyId, date: today(), name: chore.label, category: 'Chores', amount: value, icon: 'coins', accountId: stash.id, internal: true },
          ...prev.transactions,
        ],
      }));
      return { ok: true };
    },
    [familyId, data.chores, data.accounts, data.users],
  );

  const declineChore = useCallback<StashfamContextValue['declineChore']>((choreId) => {
    setData((prev) => ({
      ...prev,
      chores: prev.chores.map((c) => (c.id === choreId ? { ...c, status: 'open', weekKey: weekKey() } : c)),
    }));
  }, []);

  const payAllowance = useCallback<StashfamContextValue['payAllowance']>(
    (kidId) => {
      if (!familyId) return { ok: false, error: 'Log in first.' };
      const kid = data.users.find((u) => u.id === kidId);
      if (!kid?.allowance) return { ok: false, error: 'No allowance is set for them.' };

      const famAccounts = data.accounts.filter((a) => a.familyId === familyId);
      const stash = kidAccount(famAccounts, kidId);
      const source = checkingAccount(famAccounts);
      if (!stash || !source) return { ok: false, error: 'That kid has no stash to pay into.' };
      if (source.balance < kid.allowance) {
        return { ok: false, error: `${source.name} doesn't have that much right now.` };
      }

      const cadence = kid.allowanceCadence ?? 'weekly';
      const value = toCents(kid.allowance);
      setData((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === kidId ? { ...u, allowanceLastPaid: periodKey(cadence) } : u,
        ),
        accounts: applyBalances(prev.accounts, { [source.id]: -value, [stash.id]: value }),
        transactions: [
          { id: makeId('t'), familyId, date: today(), name: `${kid.name} — allowance`, category: 'Kids', amount: -value, icon: 'coins', accountId: source.id, internal: true },
          { id: makeId('t'), familyId, date: today(), name: 'Allowance', category: 'Kids', amount: value, icon: 'coins', accountId: stash.id, internal: true },
          ...prev.transactions,
        ],
      }));
      return { ok: true };
    },
    [familyId, data.users, data.accounts],
  );

  // ---- Bills ------------------------------------------------------------

  const addBill = useCallback<StashfamContextValue['addBill']>(
    ({ name, amount, category, dueDay, autopay }) => {
      if (!familyId) return null;
      const bill: Bill = {
        id: makeId('b'),
        familyId,
        name: name.trim(),
        amount: toCents(amount),
        category: category.trim(),
        dueDay: Math.min(31, Math.max(1, Math.round(dueDay))),
        autopay,
        icon: 'home',
      };
      setData((prev) => ({ ...prev, bills: [...prev.bills, bill] }));
      return bill;
    },
    [familyId],
  );

  const updateBill = useCallback<StashfamContextValue['updateBill']>((billId, input) => {
    setData((prev) => ({
      ...prev,
      bills: prev.bills.map((b) =>
        b.id === billId
          ? {
              ...b,
              name: input.name.trim(),
              amount: toCents(input.amount),
              category: input.category.trim(),
              dueDay: Math.min(31, Math.max(1, Math.round(input.dueDay))),
              autopay: input.autopay,
            }
          : b,
      ),
    }));
  }, []);

  const deleteBill = useCallback<StashfamContextValue['deleteBill']>((billId) => {
    setData((prev) => ({ ...prev, bills: prev.bills.filter((b) => b.id !== billId) }));
  }, []);

  const markBillPaid = useCallback<StashfamContextValue['markBillPaid']>(
    (billId) => {
      if (!familyId) return { ok: false, error: 'Log in first.' };
      const bill = data.bills.find((b) => b.id === billId);
      if (!bill) return { ok: false, error: 'That bill no longer exists.' };
      if (billPayment(bill, data.transactions, key)) {
        return { ok: false, error: 'That bill is already paid this month.' };
      }
      const source = checkingAccount(data.accounts.filter((a) => a.familyId === familyId));
      if (!source) return { ok: false, error: 'No account to pay it from.' };

      const entry: Transaction = {
        id: makeId('t'),
        familyId,
        date: today(),
        name: bill.name,
        category: bill.category,
        amount: -toCents(bill.amount),
        icon: bill.icon,
        accountId: source.id,
      };

      setData((prev) => ({
        ...prev,
        transactions: [entry, ...prev.transactions],
        accounts: applyBalances(prev.accounts, { [source.id]: -bill.amount }),
      }));
      return { ok: true };
    },
    [familyId, data.bills, data.transactions, data.accounts, key],
  );

  const markBillUnpaid = useCallback<StashfamContextValue['markBillUnpaid']>(
    (billId) => {
      const bill = data.bills.find((b) => b.id === billId);
      if (!bill) return;
      const payment = billPayment(bill, data.transactions, key);
      if (!payment) return;
      setData((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((t) => t.id !== payment.id),
        accounts: applyBalances(prev.accounts, { [payment.accountId]: -payment.amount }),
      }));
    },
    [data.bills, data.transactions, key],
  );

  // ---- Family settings --------------------------------------------------

  const updateFamily = useCallback<StashfamContextValue['updateFamily']>(
    (patch) => {
      if (!familyId) return;
      setData((prev) => ({
        ...prev,
        families: prev.families.map((f) => (f.id === familyId ? { ...f, ...patch } : f)),
      }));
    },
    [familyId],
  );

  const setCategoryPlan = useCallback<StashfamContextValue['setCategoryPlan']>(
    (plan) => {
      if (!familyId) return;
      const cleaned: Record<string, number> = {};
      for (const [name, amount] of Object.entries(plan)) {
        const label = name.trim();
        if (label) cleaned[label] = toCents(Math.max(0, amount));
      }
      setData((prev) => ({
        ...prev,
        families: prev.families.map((f) => (f.id === familyId ? { ...f, categoryPlan: cleaned } : f)),
      }));
    },
    [familyId],
  );

  // ---- Backup -----------------------------------------------------------

  const exportBackup = useCallback(() => JSON.stringify(toBackup(data), null, 2), [data]);

  const importBackup = useCallback<StashfamContextValue['importBackup']>((text) => {
    const restored = fromBackup(text);
    if (!restored) return { ok: false, error: "That doesn't look like a Stashfam backup file." };
    setData(restored);
    return { ok: true };
  }, []);

  const resetDemo = useCallback(() => {
    store.clear();
    setData(createSeedData());
  }, [store]);

  const value: StashfamContextValue = {
    data,
    user,
    family,
    members,
    accounts,
    goals,
    transactions,
    ledger,
    bills,
    chores,
    currentMove,
    moveHistory,
    monthKey: key,
    monthName: monthKeyName(key),
    viewMonth,
    viewMonthName: monthKeyName(viewMonth),
    setViewMonth,
    availableMonths,
    login,
    signup,
    logout,
    addMember,
    updateMember,
    removeMember,
    addAccount,
    updateAccount,
    deleteAccount,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    transfer,
    addGoal,
    updateGoal,
    deleteGoal,
    contribute,
    acceptMove,
    dismissMove,
    addChore,
    updateChore,
    deleteChore,
    submitChore,
    approveChore,
    declineChore,
    payAllowance,
    addBill,
    updateBill,
    deleteBill,
    markBillPaid,
    markBillUnpaid,
    updateFamily,
    setCategoryPlan,
    exportBackup,
    importBackup,
    resetDemo,
  };

  return <StashfamContext.Provider value={value}>{children}</StashfamContext.Provider>;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function initialsFor(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('') || '?'
  );
}

export function useStashfam(): StashfamContextValue {
  const ctx = useContext(StashfamContext);
  if (!ctx) throw new Error('useStashfam must be used inside <StashfamProvider>');
  return ctx;
}
