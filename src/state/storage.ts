import { createSeedData } from './seed';
import type { StashfamData } from './types';

const KEY = 'stashfam:data:v2';

export function loadData(): StashfamData {
  if (typeof window === 'undefined') return createSeedData();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return createSeedData();
    const parsed = JSON.parse(raw) as Partial<StashfamData>;
    if (!parsed.families?.length || !parsed.users?.length) return createSeedData();
    return {
      families: parsed.families,
      users: parsed.users,
      accounts: parsed.accounts ?? [],
      goals: parsed.goals ?? [],
      transactions: parsed.transactions ?? [],
      bills: parsed.bills ?? [],
      chores: parsed.chores ?? [],
      lessons: parsed.lessons ?? [],
      moves: parsed.moves ?? [],
      sessionUserId: parsed.sessionUserId ?? null,
    };
  } catch {
    return createSeedData();
  }
}

export function saveData(data: StashfamData): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    /* Storage full or blocked — the demo keeps running in memory. */
  }
}

export function clearData(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** Short, collision-safe enough for a local demo. */
export function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
