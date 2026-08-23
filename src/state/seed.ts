import { dayThisMonth, monthKey, monthName } from '../lib/dates';
import type { StashfamData, Transaction } from './types';

export const FAMILY_ID = 'fam-rivera';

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

function tx(
  id: string,
  day: number,
  name: string,
  category: string,
  amount: number,
  icon: Transaction['icon'],
  internal?: boolean,
): Transaction {
  return { id, familyId: FAMILY_ID, date: dayThisMonth(day), name, category, amount, icon, internal };
}

/**
 * The Rivera family. Figures match the design reference exactly:
 * family stash $12,480.50 · spent $2,914.00 of a $3,600 budget ·
 * kids' stashes $214.00 (Maya $142.00 · Leo $72.00).
 */
export function createSeedData(): StashfamData {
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
      { id: 'u-maya', familyId: FAMILY_ID, name: 'Maya', email: 'maya@rivera.family', password: 'stashfam', role: 'kid', initials: 'M', color: 'var(--coral-500)' },
      { id: 'u-leo', familyId: FAMILY_ID, name: 'Leo', email: 'leo@rivera.family', password: 'stashfam', role: 'kid', initials: 'L', color: 'var(--sky-500)' },
    ],

    accounts: [
      { id: 'ac-checking', familyId: FAMILY_ID, name: 'Everyday checking', kind: 'checking', balance: 2440.5 },
      { id: 'ac-savings', familyId: FAMILY_ID, name: 'Family savings', kind: 'savings', balance: 10040 },
      { id: 'ac-maya', familyId: FAMILY_ID, name: "Maya's stash", kind: 'kid', balance: 142, ownerId: 'u-maya' },
      { id: 'ac-leo', familyId: FAMILY_ID, name: "Leo's stash", kind: 'kid', balance: 72, ownerId: 'u-leo' },
    ],

    goals: [
      { id: 'g-vacation', familyId: FAMILY_ID, label: 'Summer vacation', shortName: 'vacation fund', current: 1240, target: 2000, tone: 'goal', eta: 'On track for June', createdAt: '2026-01-12' },
      { id: 'g-emergency', familyId: FAMILY_ID, label: 'Emergency fund', shortName: 'emergency fund', current: 4800, target: 6000, tone: 'brand', eta: 'On track', createdAt: '2025-09-04' },
      { id: 'g-bike', familyId: FAMILY_ID, label: 'New bike', shortName: 'bike fund', current: 90, target: 150, tone: 'kid', owner: 'Maya', ownerId: 'u-maya', eta: '12 weeks away', createdAt: '2026-05-20' },
      { id: 'g-nintendo', familyId: FAMILY_ID, label: 'Nintendo fund', shortName: 'Nintendo fund', current: 38, target: 120, tone: 'kid', owner: 'Leo', ownerId: 'u-leo', eta: 'Just started', createdAt: '2026-07-30' },
    ],

    transactions: [
      // Newest first — the dashboard activity feed shows the top four.
      tx('t-01', 22, 'Paycheck deposited', 'Income', 2150, 'arrow-down-left'),
      tx('t-02', 21, "Trader Joe's", 'Groceries', -86.4, 'shopping-cart'),
      tx('t-03', 20, 'Auto-move to vacation fund', 'Goal', -50, 'piggy-bank', true),
      tx('t-04', 19, 'Maya — allowance', 'Kids', -10, 'coins', true),
      tx('t-05', 19, 'Leo — allowance', 'Kids', -8, 'coins', true),

      tx('t-06', 18, 'Whole Foods', 'Groceries', -164.22, 'shopping-cart'),
      tx('t-07', 17, 'Pizza night', 'Dining', -46.8, 'utensils'),
      tx('t-08', 16, 'Shell', 'Transport', -58.27, 'car'),
      tx('t-09', 15, 'Movie night', 'Fun', -48, 'ticket'),
      tx('t-10', 14, 'Corner market', 'Groceries', -48.35, 'shopping-cart'),
      tx('t-11', 13, 'Maya — soccer cleats', 'Kids', -68, 'coins'),
      tx('t-12', 12, 'Car insurance', 'Transport', -52, 'car'),
      tx('t-13', 11, 'Taco stand', 'Dining', -31.57, 'utensils'),
      tx('t-14', 10, 'Mini golf', 'Fun', -42, 'ticket'),
      tx('t-15', 9, 'Costco run', 'Groceries', -312.86, 'shopping-cart'),
      tx('t-16', 8, 'Sunday brunch', 'Dining', -84, 'utensils'),
      tx('t-17', 8, 'Dana — invoice paid', 'Income', 1172, 'arrow-down-left'),
      tx('t-18', 7, 'Leo — school supplies', 'Kids', -42, 'coins'),
      tx('t-19', 6, 'Shell', 'Transport', -62.18, 'car'),
      tx('t-20', 6, 'Bookstore', 'Fun', -130, 'ticket'),
      tx('t-21', 5, "Trader Joe's", 'Groceries', -130.35, 'shopping-cart'),
      tx('t-22', 4, 'Coffee runs', 'Dining', -96, 'utensils'),
      tx('t-23', 3, 'Summer camp balance', 'Kids', -100, 'coins'),
      tx('t-24', 2, 'Rent', 'Housing', -1180, 'home'),
      tx('t-25', 2, 'Metro pass', 'Transport', -96, 'car'),
      tx('t-26', 1, 'Streaming bundle', 'Fun', -35, 'ticket'),
    ],

    bills: [
      { id: 'b-rent', familyId: FAMILY_ID, name: 'Rent', amount: 1180, category: 'Housing', dueDay: 2, autopay: true, icon: 'home' },
      { id: 'b-metro', familyId: FAMILY_ID, name: 'Metro pass', amount: 96, category: 'Transport', dueDay: 2, autopay: true, icon: 'car' },
      { id: 'b-insurance', familyId: FAMILY_ID, name: 'Car insurance', amount: 52, category: 'Transport', dueDay: 12, autopay: true, icon: 'car' },
      { id: 'b-streaming', familyId: FAMILY_ID, name: 'Streaming bundle', amount: 35, category: 'Fun', dueDay: 1, autopay: true, icon: 'ticket' },
      { id: 'b-phone', familyId: FAMILY_ID, name: 'Phone plan', amount: 88, category: 'Housing', dueDay: 26, autopay: false, icon: 'home' },
    ],

    chores: [
      { id: 'c-1', kidId: 'u-maya', label: 'Water the garden', reward: 2, done: true },
      { id: 'c-2', kidId: 'u-maya', label: 'Fold the laundry', reward: 3, done: false },
      { id: 'c-3', kidId: 'u-maya', label: 'Read for 20 minutes', reward: 1, done: false },
      { id: 'c-4', kidId: 'u-leo', label: 'Take out the trash', reward: 2, done: false },
      { id: 'c-5', kidId: 'u-leo', label: 'Practice piano', reward: 2, done: true },
      { id: 'c-6', kidId: 'u-leo', label: 'Help with the dishes', reward: 1, done: false },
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
        body: 'Every $4 you stash is one week closer. Do two chores a week and the Nintendo fund is full in 10 weeks.',
      },
    ],

    moves: [],

    sessionUserId: null,
  };
}

/** Month the seed data belongs to. */
export const SEED_MONTH_KEY = monthKey();
export const SEED_MONTH_NAME = monthName();
