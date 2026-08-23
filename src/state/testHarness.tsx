import { act, render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { StashfamProvider, useStashfam } from './StashfamProvider';
import { createSeedData } from './seed';
import type { StashfamStore } from './persistence';
import type { StashfamData } from './types';

/** An in-memory store so tests never touch localStorage or each other. */
export function memoryStore(initial: StashfamData = createSeedData()): StashfamStore {
  let data = initial;
  return {
    load: () => data,
    save: (next) => {
      data = next;
    },
    subscribe: () => () => undefined,
    clear: () => {
      data = createSeedData();
    },
  };
}

type Ctx = ReturnType<typeof useStashfam>;

/**
 * Mounts the provider and hands back a live handle to the context, plus an
 * `act`-wrapped runner so state settles before assertions.
 */
export function mountStashfam(store: StashfamStore = memoryStore()) {
  const handle: { current: Ctx } = { current: null as unknown as Ctx };

  function Probe() {
    handle.current = useStashfam();
    return null;
  }

  function Wrapper({ children }: { children: ReactNode }) {
    return <StashfamProvider store={store}>{children}</StashfamProvider>;
  }

  render(
    <Wrapper>
      <Probe />
    </Wrapper>,
  );

  const run = <T,>(fn: (ctx: Ctx) => T): T => {
    let out!: T;
    act(() => {
      out = fn(handle.current);
    });
    return out;
  };

  const signIn = (email = 'sam@rivera.family') => run((ctx) => ctx.login(email, 'stashfam'));

  return { handle, run, signIn, get ctx() { return handle.current; } };
}
