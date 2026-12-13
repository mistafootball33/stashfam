# Stashfam

A family personal-finance web app — parents get the full picture, kids get an
age-appropriate view of their own stash, and every family gets one concrete
"move" per month.

Built from the design system in [`design_reference/`](design_reference), which is the
ground truth for every visual decision. Read
[`design_reference/brand_readme.md`](design_reference/brand_readme.md) before touching UI code.

**Start with [`handoff/`](handoff/)** — the product site and the handoff, same thing. Open
`handoff/index.html` in a browser: what Stashfam is and every screen, then the design system,
then these build notes with the parts that will bite you. No build step.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:5173.

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on port 5173 |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Run the test suite once |
| `npm run test:watch` | Run it in watch mode |

## Demo accounts

There is no backend. All data lives in `localStorage` under `stashfam:data:v3`,
seeded with the Rivera family and two months of history behind them. Passwords
are stored in the clear on purpose — this is a demo build, not an auth system.

| Who | Email | Password |
| --- | --- | --- |
| Sam (parent) | `sam@rivera.family` | `stashfam` |
| Dana (parent) | `dana@rivera.family` | `stashfam` |
| Maya (kid) | `maya@rivera.family` | `stashfam` |
| Leo (kid) | `leo@rivera.family` | `stashfam` |

Settings → **Reset demo data** restores the seed.

## Routes

| Route | What's there |
| --- | --- |
| `/` | Marketing homepage — hero, three feature cards, 3-tier pricing, footer |
| `/login`, `/signup` | Auth. Signup creates a brand-new empty family |
| `/app` | Family dashboard (parents) — greeting, MoveCard, stat cards, goals, activity |
| `/app/goals` | Create, edit, fund, and delete family and kid goals |
| `/app/budget` | Budget tracker, recurring bills, and the money-in/money-out view |
| `/app/accounts` | Accounts, transfers, and the full ledger — add, edit, delete any entry |
| `/app/family` | Add and edit people, set chores and allowance, approve what kids claim |
| `/app/kid/:kidId` | A kid's view, opened by a parent |
| `/app/me` | Where a signed-in kid lands |
| `/app/learn` | Money lessons — different content for parents and kids |
| `/app/report` | Printable monthly report (`window.print()` → save as PDF) |
| `/app/settings` | Family name, budget, automation, plan, demo reset |
| `/design-system` | Specimen page for every primitive — compare against `components/**.card.html` |

Kids can only reach `/app/me` and `/app/learn`; every parent route redirects them back.

## How it's put together

```
src/
  components/       16 typed primitives, props contracts from the reference .d.ts files
    core/           Button, IconButton, Badge, Tag, Card, Tabs
    forms/          Input, Select, Checkbox, Radio, Switch
    feedback/       Dialog, Toast, Tooltip, GoalMeter, MoveCard
  lib/
    money.ts        Every money format lives here — figures are always exact
    moveEngine.ts   The smart move engine (v1, rules-based)
    selectors.ts    Derived figures: stash, spend, goal progress
    dates.ts        Month keys, labels, greeting
  routes/
    app/            Shell + the six product screens
    auth/           Login, signup
    marketing/      Homepage
    DesignSystem.tsx
  state/
    StashfamProvider.tsx   Context — every action that touches money lives here
    persistence.ts  The store interface; localStorage is one implementation
    ToastProvider.tsx
    seed.ts         The Rivera family, three months deep
    types.ts
  styles/
    tokens.css + tokens/   Copied verbatim from design_reference
    global.css, components.css, app.css, site.css, auth.css, report.css, design-system.css
```

### Styling

Plain CSS with the design system's custom properties. No Tailwind, no CSS-in-JS.
The reference `.jsx` files use inline style objects; those values were transcribed
into stylesheets one-for-one, with hover/press/focus moved to real CSS
pseudo-classes. Paddings, radii, and font sizes match the reference exactly.

Rules that are not negotiable, in case you're extending this:

- Tokens only — never a raw hex.
- Cards get a hairline `--border-subtle` **and** `--shadow-card`, always both.
- Buttons are pills, controls 12px, cards 16px, dialogs 24px.
- Hover darkens one step; press darkens further and drops 1px — never scales.
- Focus is a 3px green ring (`--focus-ring`), always visible.
- Motion is 120–220ms ease-out. Spring easing only on goal fills and the switch knob.
- No gradients, no blur, no textures.
- Every money figure is Spline Sans Mono and exact — `$1,240.50`, never "about $1,200".

### Where the data lives

Everything goes through the `StashfamStore` interface in
[`src/state/persistence.ts`](src/state/persistence.ts). The local adapter uses
`localStorage` and listens for the `storage` event, so **every tab in the same
browser stays in step** — accept a move in one and the other updates without a
reload.

That is not the same as multi-device. Sam on a laptop and Dana on a phone are
still two unrelated families, because the data never leaves the browser. Making
"one family, one picture" literally true needs a server, and the interface is
where it plugs in: write a second adapter with the same four methods, make
`load` async, and add auth and conflict handling. Nothing above that line —
the provider, the selectors, the screens — has to change.

### Family, chores, and allowance

Parents add everyone from `/app/family`: a co-parent gets full access, a kid
gets their own sign-in and a stash created for them on the spot.

**Kids never pay themselves.** A kid taps a job to say it's done and it moves to
*waiting on a parent*; the money only moves when a parent approves it, which
records the transfer from checking into that kid's stash. Recurring jobs reset
on their own when the week rolls over. Allowance works the same way — it shows
as due once a period and a parent releases it.

**Kid views are age-aware.** Under 9 gets bigger type, bigger tap targets, and no
percentages or projections. 9–13 is the standard view. 14 and up also sees the
funding math and their own ledger for the month.

### Budget and bills

`/app/budget` is three things stacked:

1. **Money in / money out / left over** — income against everything that left the
   account, split into bills and everyday spending, with what the family stash
   actually gained.
2. **Budget tracker** — a monthly ceiling plus a per-category plan, both edited
   inline on the page. Every category shows actual against planned, and turns red
   when it goes over. Spending in a category with no plan is flagged rather than
   hidden.
3. **Bills** — the charges that repeat every month, with a due day, a category,
   and whether they've landed yet.

A bill counts as **paid** when a matching charge exists in the month's
transactions, so nothing is tracked twice. **Mark paid** records that charge —
checking drops, the category fills, the budget updates — and **Undo** removes it
again. Deleting a bill only stops it recurring; charges already recorded stay put.

With the seed, the month reconciles exactly:
`$3,322.00` in − `$1,363.00` bills − `$1,551.00` everyday − `$68.00` into
goals = **`+$340.00`** left over, which is the same figure the dashboard shows for
the family stash.

### Goals

Goal cards carry edit and delete actions. Editing takes the name, the target, an
optional target date, and who it belongs to; a target can never be set below what
the goal already holds. Deleting returns the balance — to checking for a family
goal, to the kid's own stash for theirs — and records it as a transaction.

**ETAs are computed, never stored.** Each goal's funding pace is the average of
the last three months from the ledger. With a target date, that pace decides
between *"On track for June"* and *"Behind — needs $95 a month"*. Without one, it
becomes *"About 9 months away"*. A goal nothing has gone into reads *"Just
started"*.

Renaming or deleting a goal that this month's **open** move points at clears that
move so the engine words a fresh one. Moves already made or skipped stay as they
are; they're history.

### Months

Dashboard figures always describe the live month, but Budget, Accounts, and
Reports each carry a month picker over every month with data. The seed ships two
months of history behind the current one, so trends, the ledger, and the move log
have something real in them from the first run.

Bills can only be settled in the month you're actually in — browsing back is
read-only.

### The smart move engine

`src/lib/moveEngine.ts` produces exactly one move per family per month.
Rules run in priority order and the first match wins:

1. **Over budget** → trim the worst category next month.
2. **A category came in under plan** → shift the difference to the nearest family goal.
3. **A dated goal is falling behind its own schedule** → close the gap.
4. **A kid goal is within one move of done** → finish it.
5. **The emergency fund is short** → move a sixth of what's missing.
6. **Checking is carrying more than two months of spending** → sweep half the excess to savings.
7. **Nothing pressing** → keep the top goal moving.

Every suggestion carries a `kind` — `goal`, `transfer`, `trim`, or `none` —
saying what accepting it does. A goal move funds the goal, a transfer moves money
between accounts, a trim lowers that category's plan. There is no such thing here
as a move that looks actionable and isn't.

With the seeded data, rule 2 fires: groceries came in $117.82 under the $860 plan,
which rounds to **"Shift $120 to the vacation fund."** Accepting it records a real
transfer — the goal fills, checking drops, and a transaction lands in the activity feed.

Moves are persisted, so accepting or dismissing sticks until the month rolls over,
and every past month's move stays on the record in Reports.

### Tests

```bash
npm test
```

54 tests over the money math and the state layer: formatting and rounding, the
seed reconciliation above, every move-engine rule, goal outlooks, and round-trips
through the provider — accept a move, delete a goal, transfer between accounts,
mark a bill paid then undo it, approve a chore, remove a member, export and
re-import a backup. Each one asserts the balances land exactly where they should.

The provider is exercised through a real mount with an in-memory store
([`src/state/testHarness.tsx`](src/state/testHarness.tsx)), so the tests run the
same code paths the app does.

### Backup

`localStorage` is the only copy of a family's data, so Settings has **Download a
backup** and **Restore from a file**. The file is versioned JSON; restoring
replaces everything.

## Notes on the design reference

- **Fonts and icons are stand-ins.** Google Fonts (Bricolage Grotesque, Instrument Sans,
  Spline Sans Mono) and Lucide, both chosen by the design system rather than supplied
  as brand assets.
- **There is no logo.** The wordmark is type-only: Bricolage Grotesque 700, tight
  tracking, lowercase `stashfam`. Swap in a real mark when one exists.
- **Goal ETAs now differ from the prototype.** The reference showed hand-written
  text like "12 weeks away". Those are computed from real funding pace here, so
  they read differently — and they stay true as the data changes.
- **Two deliberate deviations** from the reference prototypes, both to avoid shipping
  dead controls:
  - The marketing nav has three links (How it works / For kids / Pricing) instead of
    four. The reference's "Learn" link had no destination on a page that is hero +
    features + pricing.
  - Footer links that have no page yet (Security, About, Careers, Press, Support,
    Community, Contact) render as plain text rather than links to `#`.
- Every figure the reference shows is reproduced exactly — `$12,480.50`, `+$340`,
  `$2,914` of a `$3,600` budget, `$214.00` in kid stashes — but computed from the
  seeded transactions rather than hardcoded, so they stay true as you use the app.
