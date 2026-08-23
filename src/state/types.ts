export type Role = 'parent' | 'kid';
export type Plan = 'Sprout' | 'Grove' | 'Orchard';

export interface Family {
  id: string;
  name: string;
  plan: Plan;
  /** Monthly spending budget in dollars. */
  monthlyBudget: number;
  /** Auto-move spare change into goals. */
  autoMove: boolean;
  /** Planned spend per category — the move engine compares actuals against these. */
  categoryPlan: Record<string, number>;
}

export type AllowanceCadence = 'weekly' | 'monthly';

export interface User {
  id: string;
  familyId: string;
  name: string;
  email: string;
  /** Demo-only credential: this build has no backend and stores everything in localStorage. */
  password: string;
  role: Role;
  initials: string;
  /** CSS token for the member's avatar dot. */
  color: string;
  /** Kids only — drives how much detail their view shows. */
  age?: number;
  /** Kids only — recurring allowance. */
  allowance?: number;
  allowanceCadence?: AllowanceCadence;
  /** Period key ("2026-08" or "2026-W34") the last allowance covered. */
  allowanceLastPaid?: string;
}

export type AccountKind = 'checking' | 'savings' | 'kid';

export interface Account {
  id: string;
  familyId: string;
  name: string;
  kind: AccountKind;
  balance: number;
  /** Set for kid stashes. */
  ownerId?: string;
}

export type GoalTone = 'goal' | 'kid' | 'accent' | 'brand';

export interface Goal {
  id: string;
  familyId: string;
  label: string;
  current: number;
  target: number;
  tone: GoalTone;
  /** Owner display name — absent means the whole fam. */
  owner?: string;
  /** Name used in move copy, e.g. "vacation fund". Derived when absent. */
  shortName?: string;
  ownerId?: string;
  /** ISO date the family wants this funded by. Drives the computed ETA. */
  targetDate?: string;
  createdAt: string;
}

export type ActivityIcon =
  | 'arrow-down-left'
  | 'arrow-left-right'
  | 'shopping-cart'
  | 'piggy-bank'
  | 'coins'
  | 'home'
  | 'car'
  | 'utensils'
  | 'ticket';

export interface Transaction {
  id: string;
  familyId: string;
  /** ISO date. */
  date: string;
  name: string;
  category: string;
  /** Positive = money in, negative = money out — always from `accountId`'s side. */
  amount: number;
  icon: ActivityIcon;
  /** Which account this hit. Every transaction belongs to exactly one. */
  accountId: string;
  /** True for goal contributions, transfers and allowance — kept out of the spending total. */
  internal?: boolean;
  /** Set on goal contributions so each goal's funding pace is measurable. */
  goalId?: string;
  /** Links the two halves of an account-to-account transfer. */
  transferId?: string;
}

export interface Bill {
  id: string;
  familyId: string;
  name: string;
  /** Dollars charged each month. */
  amount: number;
  /** Which budget category the charge lands in. */
  category: string;
  /** Day of the month it comes out, 1–31. */
  dueDay: number;
  autopay: boolean;
  icon: ActivityIcon;
}

/** open → a kid can claim it · submitted → waiting on a parent · approved → paid. */
export type ChoreStatus = 'open' | 'submitted' | 'approved';

export interface Chore {
  id: string;
  familyId: string;
  kidId: string;
  label: string;
  reward: number;
  /** Comes back every week; one-offs disappear once approved. */
  recurring: boolean;
  status: ChoreStatus;
  /** Week the status belongs to — a new week resets recurring chores to open. */
  weekKey: string;
}

export interface Lesson {
  id: string;
  kidId: string;
  title: string;
  body: string;
}

export type MoveStatus = 'open' | 'accepted' | 'dismissed';

/**
 * What accepting a move actually does:
 * goal — fund a goal · transfer — shift money between accounts ·
 * trim — lower a category's plan · none — nothing to execute.
 */
export type MoveKind = 'goal' | 'transfer' | 'trim' | 'none';

export interface Move {
  id: string;
  familyId: string;
  /** "2026-08" */
  monthKey: string;
  /** "August" */
  month: string;
  kind: MoveKind;
  headline: string;
  detail: string;
  amount: number;
  goalId?: string;
  fromAccountId?: string;
  toAccountId?: string;
  /** Category a `trim` move applies to. */
  category?: string;
  status: MoveStatus;
}

export interface StashfamData {
  families: Family[];
  users: User[];
  accounts: Account[];
  goals: Goal[];
  transactions: Transaction[];
  bills: Bill[];
  chores: Chore[];
  lessons: Lesson[];
  moves: Move[];
  /** Id of the signed-in user, or null. */
  sessionUserId: string | null;
}
