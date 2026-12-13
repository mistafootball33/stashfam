import { dayInMonth, monthKey, monthName, shiftMonthKey, weekKey } from '../lib/dates';
import type { ActivityIcon, StashfamData, Transaction } from './types';

export const FAMILY_ID = 'fam-rivera';

const CHECKING = 'ac-checking';
const SAVINGS = 'ac-savings';
const MAYA_STASH = 'ac-maya';
const LEO_STASH = 'ac-leo';

/**
 * Demo credentials. This build has no backend — everything lives in
 * localStorage, so passwords are stored in the clear on purpose.
 */
export const DEMO_LOGINS = [
  { email: 'sam@rivera.family', password: 'stashfam', who: 'Sam (parent)' },
  { email: 'dana@rivera.family', password: 'stashfam', who: 'Dana (parent)' },
  { email: 'maya@rivera.family', password: 'stashfam', who: 'Maya (kid)' },
  { email: 'leo@rivera.family', password: 'stashfam', who: 'Leo (kid)' },
];

/** Planned spend per category — the move engine compares actuals against these. */
export const CATEGORY_PLAN: Record<string, number> = {
  Housing: 1268,
  Groceries: 860,
  Transport: 300,
  Dining: 300,
  Kids: 250,
  Fun: 300,
};

let seq = 0;

interface TxOptions {
  account?: string;
  internal?: boolean;
  goalId?: string;
}

/** `back` is how many months ago; 0 is the current month. */
function tx(
  back: number,
  day: number,
  name: string,
  category: string,
  amount: number,
  icon: ActivityIcon,
  opts: TxOptions = {},
): Transaction {
  seq += 1;
  return {
    id: `t-${String(seq).padStart(3, '0')}`,
    familyId: FAMILY_ID,
    date: dayInMonth(-back, day),
    name,
    category,
    amount,
    icon,
    accountId: opts.account ?? CHECKING,
    internal: opts.internal,
    goalId: opts.goalId,
  };
}

/** Allowance leaves checking and lands in the kid's stash — both halves recorded. */
function allowance(back: number, day: number, kid: string, stash: string, amount: number): Transaction[] {
  return [
    tx(back, day, `${kid} — allowance`, 'Kids', -amount, 'coins', { internal: true }),
    tx(back, day, 'Allowance', 'Kids', amount, 'coins', { account: stash, internal: true }),
  ];
}

/**
 * The June the family is aiming at. Always at least nine months out, so the
 * seeded vacation goal reads "on track" whatever month the demo is opened in —
 * picking the literal next June makes it look behind for half the year.
 */
function nextJune(today: Date): string {
  const JUNE = 5;
  let year = today.getFullYear();
  while ((year - today.getFullYear()) * 12 + (JUNE - today.getMonth()) < 9) year += 1;
  return `${year}-06-01`;
}

/**
 * The Rivera family, three months deep.
 *
 * The current month reproduces the design reference exactly — family stash
 * $12,480.50, spent $2,914.00 of a $3,600 budget, kids' stashes $214.00
 * (Maya $142.00 · Leo $72.00), and a computed move of "Shift $120 to the
 * vacation fund". The two months before it exist so history, trends and the
 * move log have something real to show.
 */
export function createSeedData(): StashfamData {
  seq = 0;
  const today = new Date();
  const thisMonth = monthKey(today);
  const lastWeek = weekKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7));

  return {
    families: [
      {
        id: FAMILY_ID,
        name: 'Rivera',
        plan: 'Grove',
        monthlyBudget: 3600,
        autoMove: true,
        categoryPlan: CATEGORY_PLAN,
      },
    ],

    users: [
      { id: 'u-sam', familyId: FAMILY_ID, name: 'Sam', email: 'sam@rivera.family', password: 'stashfam', role: 'parent', initials: 'SR', color: 'var(--lime-500)' },
      { id: 'u-dana', familyId: FAMILY_ID, name: 'Dana', email: 'dana@rivera.family', password: 'stashfam', role: 'parent', initials: 'DR', color: 'var(--amber-500)' },
      { id: 'u-maya', familyId: FAMILY_ID, name: 'Maya', email: 'maya@rivera.family', password: 'stashfam', role: 'kid', initials: 'M', color: 'var(--coral-500)', age: 11, allowance: 10, allowanceCadence: 'weekly', allowanceLastPaid: lastWeek },
      { id: 'u-leo', familyId: FAMILY_ID, name: 'Leo', email: 'leo@rivera.family', password: 'stashfam', role: 'kid', initials: 'L', color: 'var(--sky-500)', age: 8, allowance: 8, allowanceCadence: 'weekly', allowanceLastPaid: lastWeek },
    ],

    accounts: [
      { id: CHECKING, familyId: FAMILY_ID, name: 'Everyday checking', kind: 'checking', balance: 2440.5 },
      { id: SAVINGS, familyId: FAMILY_ID, name: 'Family savings', kind: 'savings', balance: 10040 },
      { id: MAYA_STASH, familyId: FAMILY_ID, name: "Maya's stash", kind: 'kid', balance: 142, ownerId: 'u-maya' },
      { id: LEO_STASH, familyId: FAMILY_ID, name: "Leo's stash", kind: 'kid', balance: 72, ownerId: 'u-leo' },
    ],

    goals: [
      { id: 'g-vacation', familyId: FAMILY_ID, label: 'Summer vacation', shortName: 'vacation fund', current: 1240, target: 2000, tone: 'goal', targetDate: nextJune(today), createdAt: '2026-01-12' },
      { id: 'g-emergency', familyId: FAMILY_ID, label: 'Emergency fund', shortName: 'emergency fund', current: 4800, target: 6000, tone: 'brand', createdAt: '2025-09-04' },
      { id: 'g-bike', familyId: FAMILY_ID, label: 'New bike', shortName: 'bike fund', current: 90, target: 150, tone: 'kid', owner: 'Maya', ownerId: 'u-maya', createdAt: '2026-05-20' },
      { id: 'g-nintendo', familyId: FAMILY_ID, label: 'Nintendo fund', shortName: 'Nintendo fund', current: 38, target: 120, tone: 'kid', owner: 'Leo', ownerId: 'u-leo', createdAt: '2026-07-30' },
    ],

    transactions: [
      /* ---- This month — matches the design reference exactly -------------- */
      tx(0, 22, 'Paycheck deposited', 'Income', 2150, 'arrow-down-left'),
      tx(0, 21, "Trader Joe's", 'Groceries', -86.4, 'shopping-cart'),
      tx(0, 20, 'Auto-move to vacation fund', 'Goal', -50, 'piggy-bank', { internal: true, goalId: 'g-vacation' }),
      ...allowance(0, 19, 'Maya', MAYA_STASH, 10),
      ...allowance(0, 19, 'Leo', LEO_STASH, 8),

      tx(0, 18, 'Whole Foods', 'Groceries', -164.22, 'shopping-cart'),
      tx(0, 17, 'Pizza night', 'Dining', -46.8, 'utensils'),
      tx(0, 16, 'Shell', 'Transport', -58.27, 'car'),
      tx(0, 15, 'Movie night', 'Fun', -48, 'ticket'),
      tx(0, 14, 'Corner market', 'Groceries', -48.35, 'shopping-cart'),
      tx(0, 13, 'Maya — soccer cleats', 'Kids', -68, 'coins'),
      tx(0, 12, 'Car insurance', 'Transport', -52, 'car'),
      tx(0, 11, 'Taco stand', 'Dining', -31.57, 'utensils'),
      tx(0, 10, 'Mini golf', 'Fun', -42, 'ticket'),
      tx(0, 9, 'Costco run', 'Groceries', -312.86, 'shopping-cart'),
      tx(0, 8, 'Sunday brunch', 'Dining', -84, 'utensils'),
      tx(0, 8, 'Dana — invoice paid', 'Income', 1172, 'arrow-down-left'),
      tx(0, 7, 'Leo — school supplies', 'Kids', -42, 'coins'),
      tx(0, 6, 'Shell', 'Transport', -62.18, 'car'),
      tx(0, 6, 'Bookstore', 'Fun', -130, 'ticket'),
      tx(0, 5, "Trader Joe's", 'Groceries', -130.35, 'shopping-cart'),
      tx(0, 4, 'Coffee runs', 'Dining', -96, 'utensils'),
      tx(0, 3, 'Summer camp balance', 'Kids', -100, 'coins'),
      tx(0, 2, 'Rent', 'Housing', -1180, 'home'),
      tx(0, 2, 'Metro pass', 'Transport', -96, 'car'),
      tx(0, 1, 'Streaming bundle', 'Fun', -35, 'ticket'),

      /* ---- Last month — under budget, but they skipped the move ----------- */
      tx(1, 26, 'Phone plan', 'Housing', -88, 'home'),
      tx(1, 23, 'Bowling night', 'Fun', -128, 'ticket'),
      tx(1, 22, 'Paycheck deposited', 'Income', 2150, 'arrow-down-left'),
      tx(1, 21, 'Maya — bike fund', 'Goal', -20, 'piggy-bank', { account: MAYA_STASH, internal: true, goalId: 'g-bike' }),
      tx(1, 20, 'Auto-move to vacation fund', 'Goal', -120, 'piggy-bank', { internal: true, goalId: 'g-vacation' }),
      tx(1, 20, 'Auto-move to emergency fund', 'Goal', -200, 'piggy-bank', { internal: true, goalId: 'g-emergency' }),
      tx(1, 20, 'Ramen night', 'Dining', -112.4, 'utensils'),
      ...allowance(1, 19, 'Maya', MAYA_STASH, 10),
      ...allowance(1, 19, 'Leo', LEO_STASH, 8),
      tx(1, 19, 'Costco run', 'Groceries', -268.12, 'shopping-cart'),
      tx(1, 17, 'Shell', 'Transport', -71.3, 'car'),
      tx(1, 15, 'Maya — swim lessons', 'Kids', -132, 'coins'),
      tx(1, 14, 'Sunday brunch', 'Dining', -84.5, 'utensils'),
      tx(1, 12, 'Whole Foods', 'Groceries', -187.4, 'shopping-cart'),
      tx(1, 12, 'Car insurance', 'Transport', -52, 'car'),
      tx(1, 11, 'Mini golf and arcade', 'Fun', -125, 'ticket'),
      tx(1, 8, 'Dana — invoice paid', 'Income', 1210, 'arrow-down-left'),
      tx(1, 7, 'Shell', 'Transport', -71.88, 'car'),
      tx(1, 6, "Trader Joe's", 'Groceries', -214.55, 'shopping-cart'),
      tx(1, 5, 'Taco stand', 'Dining', -79, 'utensils'),
      tx(1, 4, 'Leo — cleats', 'Kids', -100, 'coins'),
      tx(1, 2, 'Rent', 'Housing', -1180, 'home'),
      tx(1, 2, 'Metro pass', 'Transport', -96, 'car'),
      tx(1, 2, 'Corner market', 'Groceries', -142.37, 'shopping-cart'),
      tx(1, 1, 'Streaming bundle', 'Fun', -35, 'ticket'),

      /* ---- Two months ago — over budget, mostly on fun --------------------- */
      tx(2, 26, 'Phone plan', 'Housing', -88, 'home'),
      tx(2, 22, 'Paycheck deposited', 'Income', 2150, 'arrow-down-left'),
      tx(2, 22, 'Concert tickets', 'Fun', -165, 'ticket'),
      tx(2, 21, 'Maya — bike fund', 'Goal', -20, 'piggy-bank', { account: MAYA_STASH, internal: true, goalId: 'g-bike' }),
      tx(2, 21, 'Steakhouse', 'Dining', -168.6, 'utensils'),
      tx(2, 20, 'Auto-move to vacation fund', 'Goal', -120, 'piggy-bank', { internal: true, goalId: 'g-vacation' }),
      tx(2, 20, 'Auto-move to emergency fund', 'Goal', -200, 'piggy-bank', { internal: true, goalId: 'g-emergency' }),
      tx(2, 20, 'Costco run', 'Groceries', -312.8, 'shopping-cart'),
      ...allowance(2, 19, 'Maya', MAYA_STASH, 10),
      ...allowance(2, 19, 'Leo', LEO_STASH, 8),
      tx(2, 18, 'Shell', 'Transport', -88.24, 'car'),
      tx(2, 16, 'Summer camp deposit', 'Kids', -168, 'coins'),
      tx(2, 15, 'Sunday brunch', 'Dining', -132.5, 'utensils'),
      tx(2, 13, 'Whole Foods', 'Groceries', -244.1, 'shopping-cart'),
      tx(2, 12, 'Car insurance', 'Transport', -52, 'car'),
      tx(2, 9, 'Theme park day', 'Fun', -312, 'ticket'),
      tx(2, 8, 'Dana — invoice paid', 'Income', 1180, 'arrow-down-left'),
      tx(2, 7, "Trader Joe's", 'Groceries', -198.4, 'shopping-cart'),
      tx(2, 6, 'Shell', 'Transport', -82.2, 'car'),
      tx(2, 4, 'Pizza night', 'Dining', -104, 'utensils'),
      tx(2, 3, 'Leo — school clothes', 'Kids', -100, 'coins'),
      tx(2, 2, 'Rent', 'Housing', -1180, 'home'),
      tx(2, 2, 'Metro pass', 'Transport', -96, 'car'),
      tx(2, 2, 'Corner market', 'Groceries', -150, 'shopping-cart'),
      tx(2, 1, 'Streaming bundle', 'Fun', -35, 'ticket'),
    ],

    bills: [
      { id: 'b-rent', familyId: FAMILY_ID, name: 'Rent', amount: 1180, category: 'Housing', dueDay: 2, autopay: true, icon: 'home' },
      { id: 'b-metro', familyId: FAMILY_ID, name: 'Metro pass', amount: 96, category: 'Transport', dueDay: 2, autopay: true, icon: 'car' },
      { id: 'b-insurance', familyId: FAMILY_ID, name: 'Car insurance', amount: 52, category: 'Transport', dueDay: 12, autopay: true, icon: 'car' },
      { id: 'b-streaming', familyId: FAMILY_ID, name: 'Streaming bundle', amount: 35, category: 'Fun', dueDay: 1, autopay: true, icon: 'ticket' },
      { id: 'b-phone', familyId: FAMILY_ID, name: 'Phone plan', amount: 88, category: 'Housing', dueDay: 26, autopay: false, icon: 'home' },
    ],

    chores: [
      { id: 'c-1', familyId: FAMILY_ID, kidId: 'u-maya', label: 'Water the garden', reward: 2, recurring: true, status: 'approved', weekKey: weekKey(today) },
      { id: 'c-2', familyId: FAMILY_ID, kidId: 'u-maya', label: 'Fold the laundry', reward: 3, recurring: true, status: 'open', weekKey: weekKey(today) },
      { id: 'c-3', familyId: FAMILY_ID, kidId: 'u-maya', label: 'Read for 20 minutes', reward: 1, recurring: true, status: 'open', weekKey: weekKey(today) },
      { id: 'c-4', familyId: FAMILY_ID, kidId: 'u-leo', label: 'Take out the trash', reward: 2, recurring: true, status: 'open', weekKey: weekKey(today) },
      { id: 'c-5', familyId: FAMILY_ID, kidId: 'u-leo', label: 'Practice piano', reward: 2, recurring: true, status: 'submitted', weekKey: weekKey(today) },
      { id: 'c-6', familyId: FAMILY_ID, kidId: 'u-leo', label: 'Help with the dishes', reward: 1, recurring: true, status: 'open', weekKey: weekKey(today) },
    ],

    lessons: [
      {
        id: 'l-1',
        kidId: 'u-maya',
        title: 'Money lesson',
        body: 'If you save $5 a week, your bike is 12 weeks away. Skipping one treat gets you there 2 weeks sooner.',
      },
      {
        id: 'l-2',
        kidId: 'u-leo',
        title: 'Money lesson',
        body: 'Every dollar you keep is a dollar that is still yours tomorrow. That is the whole trick.',
      },
    ],

    moves: [
      {
        id: 'mv-seed-2',
        familyId: FAMILY_ID,
        monthKey: shiftMonthKey(thisMonth, -2),
        month: monthName(new Date(today.getFullYear(), today.getMonth() - 2, 1)),
        kind: 'trim',
        category: 'Fun',
        headline: 'Trim $210 from fun next month',
        detail: "You're $76.84 over budget this month, and fun is where it went.",
        amount: 210,
        status: 'accepted',
      },
      {
        id: 'mv-seed-1',
        familyId: FAMILY_ID,
        monthKey: shiftMonthKey(thisMonth, -1),
        month: monthName(new Date(today.getFullYear(), today.getMonth() - 1, 1)),
        kind: 'goal',
        goalId: 'g-vacation',
        headline: 'Shift $50 to the vacation fund',
        detail: "You're ahead on groceries — this keeps the vacation fund on schedule for June.",
        amount: 50,
        status: 'dismissed',
      },
    ],

    sessionUserId: null,
  };
}

export const SEED_MONTH_KEY = monthKey();
export const SEED_MONTH_NAME = monthName();
