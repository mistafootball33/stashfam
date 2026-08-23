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
  /** Short status line, e.g. "On track for June". */
  eta?: string;
  createdAt: string;
}

export type ActivityIcon =
  | 'arrow-down-left'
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
  /** Positive = money in, negative = money out. */
  amount: number;
  icon: ActivityIcon;
  /** True for goal contributions and allowance — kept out of the spending total. */
  internal?: boolean;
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

export interface Chore {
  id: string;
  kidId: string;
  label: string;
  reward: number;
  done: boolean;
}

export interface Lesson {
  id: string;
  kidId: string;
  title: string;
  body: string;
}

export type MoveStatus = 'open' | 'accepted' | 'dismissed';

export interface Move {
  id: string;
  familyId: string;
  /** "2026-08" */
  monthKey: string;
  /** "August" */
  month: string;
  headline: string;
  detail: string;
  amount: number;
  goalId?: string;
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
