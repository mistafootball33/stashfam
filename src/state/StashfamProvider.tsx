import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { monthKey, monthName } from '../lib/dates';
import { formatMoneyShort, toCents } from '../lib/money';
import { suggestMove, fundName } from '../lib/moveEngine';
import { billPayment } from '../lib/selectors';
import { clearData, loadData, makeId, saveData } from './storage';
import { createSeedData } from './seed';
import type { Account, Bill, Family, Goal, Move, StashfamData, Transaction, User } from './types';

interface SignupInput {
  familyName: string;
  name: string;
  email: string;
  password: string;
}

interface NewGoalInput {
  label: string;
  target: number;
  /** Display name of the owner, or undefined for the whole fam. */
  owner?: string;
}

interface GoalEdit {
  label: string;
  target: number;
  /** Display name of the owner, or undefined for the whole fam. */
  owner?: string;
}

export interface BillInput {
  name: string;
  amount: number;
  category: string;
  dueDay: number;
  autopay: boolean;
}

type Result = { ok: true } | { ok: false; error: string };

interface StashfamContextValue {
  data: StashfamData;
  user: User | null;
  family: Family | null;
  members: User[];
  accounts: Account[];
  goals: Goal[];
  transactions: Transaction[];
  bills: Bill[];
  currentMove: Move | null;
  monthKey: string;
  monthName: string;

  login: (email: string, password: string) => { ok: true } | { ok: false; error: string };
  signup: (input: SignupInput) => { ok: true } | { ok: false; error: string };
  logout: () => void;

  addGoal: (input: NewGoalInput) => Goal | null;
  updateGoal: (goalId: string, edit: GoalEdit) => Result;
  /** Closes the goal and returns whatever it holds to checking. */
  deleteGoal: (goalId: string) => Result;
  contribute: (goalId: string, amount: number) => Result;
  acceptMove: () => void;
  dismissMove: () => void;
  toggleChore: (choreId: string) => void;
  updateFamily: (patch: Partial<Family>) => void;

  addBill: (input: BillInput) => Bill | null;
  updateBill: (billId: string, input: BillInput) => void;
  deleteBill: (billId: string) => void;
  /** Records the charge, which is what makes a bill "paid". */
  markBillPaid: (billId: string) => Result;
  /** Undoes the charge this month. */
  markBillUnpaid: (billId: string) => void;

  setCategoryPlan: (plan: Record<string, number>) => void;

  resetDemo: () => void;
}

const StashfamContext = createContext<StashfamContextValue | null>(null);

export function StashfamProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<StashfamData>(() => loadData());

  useEffect(() => {
    saveData(data);
  }, [data]);

  const key = monthKey();
  const month = monthName();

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
  const transactions = useMemo(
    () =>
      (familyId ? data.transactions.filter((t) => t.familyId === familyId) : []).slice().sort(
        (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0),
      ),
    [data.transactions, familyId],
  );

  const bills = useMemo(
    () => (familyId ? data.bills.filter((b) => b.familyId === familyId) : []),
    [data.bills, familyId],
  );

  // One move per family per month — generated on first sight, then persisted
  // so accepting or dismissing it sticks.
  useEffect(() => {
    if (!family) return;
    const exists = data.moves.some((m) => m.familyId === family.id && m.monthKey === key);
    if (exists) return;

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
      month,
      headline: suggestion.headline,
      detail: suggestion.detail,
      amount: suggestion.amount,
      goalId: suggestion.goalId,
      status: 'open',
    };
    setData((prev) => {
      if (prev.moves.some((m) => m.familyId === family.id && m.monthKey === key)) return prev;
      return { ...prev, moves: [...prev.moves, move] };
    });
  }, [family, data.moves, data.goals, data.transactions, data.accounts, key, month]);

  const currentMove = useMemo(
    () => data.moves.find((m) => m.familyId === familyId && m.monthKey === key) ?? null,
    [data.moves, familyId, key],
  );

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
      const initials = name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? '')
        .join('');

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
        initials: initials || 'S',
        color: 'var(--green-600)',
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

  const addGoal = useCallback<StashfamContextValue['addGoal']>(
    ({ label, target, owner }) => {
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
        eta: 'Just started',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setData((prev) => ({ ...prev, goals: [...prev.goals, goal] }));
      return goal;
    },
    [familyId, data.users],
  );

  const updateGoal = useCallback<StashfamContextValue['updateGoal']>(
    (goalId, { label, target, owner }) => {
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

      const ownerUser = owner
        ? data.users.find((u) => u.familyId === familyId && u.name === owner)
        : undefined;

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
                // A goal that changed hands changes color with it.
                tone: ownerUser ? 'kid' : g.tone === 'kid' ? 'goal' : g.tone,
                // shortName was set for the old label; let it re-derive.
                shortName: renamed ? undefined : g.shortName,
              }
            : g,
        ),
        // An open move naming the old goal reads as a stale instruction, so drop
        // it and let the engine word a fresh one. Moves already made or skipped
        // stay put — they're history.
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

      const source = data.accounts.find((a) => a.familyId === familyId && a.kind === 'checking');
      const returned = toCents(goal.current);

      setData((prev) => {
        const next: StashfamData = {
          ...prev,
          goals: prev.goals.filter((g) => g.id !== goalId),
          // An open move pointing at a closed goal is dead weight — drop it and
          // the engine hands the family a fresh one.
          moves: prev.moves.filter((m) => !(m.goalId === goalId && m.status === 'open')),
        };

        if (returned > 0) {
          const entry: Transaction = {
            id: makeId('t'),
            familyId,
            date: new Date().toISOString().slice(0, 10),
            name: `Closed ${fundName(goal)} — returned to checking`,
            category: 'Goal',
            amount: returned,
            icon: 'piggy-bank',
            internal: true,
          };
          next.accounts = prev.accounts.map((a) =>
            a.id === source?.id ? { ...a, balance: toCents(a.balance + returned) } : a,
          );
          next.transactions = [entry, ...prev.transactions];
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

      const source = data.accounts.find((a) => a.familyId === familyId && a.kind === 'checking');
      if (source && source.balance < amount) {
        return { ok: false, error: 'Checking does not have that much right now.' };
      }

      const entry: Transaction = {
        id: makeId('t'),
        familyId,
        date: new Date().toISOString().slice(0, 10),
        name: `Moved to ${fundName(goal)}`,
        category: 'Goal',
        amount: -toCents(amount),
        icon: 'piggy-bank',
        internal: true,
      };

      setData((prev) => ({
        ...prev,
        goals: prev.goals.map((g) =>
          g.id === goalId ? { ...g, current: toCents(Math.min(g.target, g.current + amount)) } : g,
        ),
        accounts: prev.accounts.map((a) =>
          a.id === source?.id ? { ...a, balance: toCents(a.balance - amount) } : a,
        ),
        transactions: [entry, ...prev.transactions],
      }));
      return { ok: true };
    },
    [familyId, data.goals, data.accounts],
  );

  const acceptMove = useCallback(() => {
    if (!currentMove || !familyId || currentMove.status !== 'open') return;
    const goal = currentMove.goalId ? data.goals.find((g) => g.id === currentMove.goalId) : undefined;

    setData((prev) => {
      const next: StashfamData = {
        ...prev,
        moves: prev.moves.map((m) => (m.id === currentMove.id ? { ...m, status: 'accepted' } : m)),
      };

      if (goal && currentMove.amount > 0) {
        const source = prev.accounts.find((a) => a.familyId === familyId && a.kind === 'checking');
        const entry: Transaction = {
          id: makeId('t'),
          familyId,
          date: new Date().toISOString().slice(0, 10),
          name: `Move made — ${fundName(goal)}`,
          category: 'Goal',
          amount: -toCents(currentMove.amount),
          icon: 'piggy-bank',
          internal: true,
        };
        next.goals = prev.goals.map((g) =>
          g.id === goal.id
            ? { ...g, current: toCents(Math.min(g.target, g.current + currentMove.amount)) }
            : g,
        );
        next.accounts = prev.accounts.map((a) =>
          a.id === source?.id ? { ...a, balance: toCents(a.balance - currentMove.amount) } : a,
        );
        next.transactions = [entry, ...prev.transactions];
      }

      return next;
    });
  }, [currentMove, familyId, data.goals]);

  const dismissMove = useCallback(() => {
    if (!currentMove) return;
    setData((prev) => ({
      ...prev,
      moves: prev.moves.map((m) => (m.id === currentMove.id ? { ...m, status: 'dismissed' } : m)),
    }));
  }, [currentMove]);

  const toggleChore = useCallback<StashfamContextValue['toggleChore']>((choreId) => {
    setData((prev) => {
      const chore = prev.chores.find((c) => c.id === choreId);
      if (!chore) return prev;
      const nowDone = !chore.done;
      const delta = nowDone ? chore.reward : -chore.reward;

      return {
        ...prev,
        chores: prev.chores.map((c) => (c.id === choreId ? { ...c, done: nowDone } : c)),
        accounts: prev.accounts.map((a) =>
          a.kind === 'kid' && a.ownerId === chore.kidId
            ? { ...a, balance: toCents(a.balance + delta) }
            : a,
        ),
      };
    });
  }, []);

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

  /* ---- Bills ---------------------------------------------------------- */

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

      const source = data.accounts.find((a) => a.familyId === familyId && a.kind === 'checking');
      const entry: Transaction = {
        id: makeId('t'),
        familyId,
        date: new Date().toISOString().slice(0, 10),
        name: bill.name,
        category: bill.category,
        amount: -toCents(bill.amount),
        icon: bill.icon,
      };

      setData((prev) => ({
        ...prev,
        transactions: [entry, ...prev.transactions],
        accounts: prev.accounts.map((a) =>
          a.id === source?.id ? { ...a, balance: toCents(a.balance - bill.amount) } : a,
        ),
      }));
      return { ok: true };
    },
    [familyId, data.bills, data.transactions, data.accounts, key],
  );

  const markBillUnpaid = useCallback<StashfamContextValue['markBillUnpaid']>(
    (billId) => {
      if (!familyId) return;
      const bill = data.bills.find((b) => b.id === billId);
      if (!bill) return;
      const payment = billPayment(bill, data.transactions, key);
      if (!payment) return;

      const source = data.accounts.find((a) => a.familyId === familyId && a.kind === 'checking');
      setData((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((t) => t.id !== payment.id),
        accounts: prev.accounts.map((a) =>
          a.id === source?.id ? { ...a, balance: toCents(a.balance + Math.abs(payment.amount)) } : a,
        ),
      }));
    },
    [familyId, data.bills, data.transactions, data.accounts, key],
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

  const resetDemo = useCallback(() => {
    clearData();
    setData(createSeedData());
  }, []);

  const value: StashfamContextValue = {
    data,
    user,
    family,
    members,
    accounts,
    goals,
    transactions,
    bills,
    currentMove,
    monthKey: key,
    monthName: month,
    login,
    signup,
    logout,
    addGoal,
    updateGoal,
    deleteGoal,
    contribute,
    acceptMove,
    dismissMove,
    toggleChore,
    updateFamily,
    addBill,
    updateBill,
    deleteBill,
    markBillPaid,
    markBillUnpaid,
    setCategoryPlan,
    resetDemo,
  };

  return <StashfamContext.Provider value={value}>{children}</StashfamContext.Provider>;
}

export function useStashfam(): StashfamContextValue {
  const ctx = useContext(StashfamContext);
  if (!ctx) throw new Error('useStashfam must be used inside <StashfamProvider>');
  return ctx;
}
