/**
 * Where Stashfam data lives.
 *
 * Everything the app does goes through this one interface, so swapping the
 * browser for a server is a matter of writing a second adapter — the provider,
 * the selectors and every screen stay as they are. The local adapter below is
 * the only implementation today; see README for what a remote one has to add
 * (per-request auth, conflict handling, and an async `load`).
 */

import { createSeedData } from './seed';
import type { StashfamData } from './types';

export interface StashfamStore {
  load(): StashfamData;
  save(data: StashfamData): void;
  /** Fires when another client changes the data. Returns an unsubscribe. */
  subscribe(onChange: (data: StashfamData) => void): () => void;
  clear(): void;
}

const KEY = 'stashfam:data:v3';

function hydrate(raw: string | null): StashfamData | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StashfamData>;
    if (!parsed.families?.length || !parsed.users?.length) return null;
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
    return null;
  }
}

/**
 * localStorage, plus the `storage` event so every tab in this browser stays in
 * step. The event never fires in the tab that wrote, so there is no write loop.
 */
export const localStore: StashfamStore = {
  load() {
    if (typeof window === 'undefined') return createSeedData();
    return hydrate(window.localStorage.getItem(KEY)) ?? createSeedData();
  },

  save(data) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* Storage full or blocked — the app keeps running in memory. */
    }
  },

  subscribe(onChange) {
    if (typeof window === 'undefined') return () => undefined;
    const handler = (e: StorageEvent) => {
      if (e.key !== KEY) return;
      const next = hydrate(e.newValue);
      if (next) onChange(next);
    };
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  },

  clear() {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};

/** Short, collision-safe enough for a local demo. */
export function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

/** The file a family downloads from Settings — data plus a version stamp. */
export interface StashfamBackup {
  app: 'stashfam';
  version: 3;
  exportedAt: string;
  data: StashfamData;
}

export function toBackup(data: StashfamData): StashfamBackup {
  return { app: 'stashfam', version: 3, exportedAt: new Date().toISOString(), data };
}

export function fromBackup(text: string): StashfamData | null {
  try {
    const parsed = JSON.parse(text) as Partial<StashfamBackup>;
    if (parsed.app !== 'stashfam' || !parsed.data) return null;
    return hydrate(JSON.stringify(parsed.data));
  } catch {
    return null;
  }
}
