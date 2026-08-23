# Stashfam

A family personal-finance web app — parents get the full picture, kids get an
age-appropriate view of their own stash, and every family gets one concrete
"move" per month.

Built from the design system in [`design_reference/`](design_reference), which is the
ground truth for every visual decision. Read
[`design_reference/brand_readme.md`](design_reference/brand_readme.md) before touching UI code.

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

## Demo accounts

There is no backend. All data lives in `localStorage` under `stashfam:data:v2`,
seeded with the Rivera family. Passwords are stored in the clear on purpose —
this is a demo build, not an auth system.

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
| `/app/family` | The crew, plus a way into each kid's view |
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
    StashfamProvider.tsx   Context + localStorage persistence
    ToastProvider.tsx
    seed.ts         The Rivera family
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

### Editing and deleting goals

Goal cards carry edit and delete actions. Editing takes the name, the target, and
who it belongs to; a target can never be set below what the goal already holds.
Deleting returns whatever the goal was holding to everyday checking and records
that as a transaction — nothing silently disappears.

Renaming or deleting a goal that this month's **open** move points at clears that
move so the engine words a fresh one. Moves already made or skipped stay as they
are; they're history.

### The smart move engine

`src/lib/moveEngine.ts` produces exactly one move per family per month.
Rules run in priority order and the first match wins:

1. **Over budget** → trim the worst category next month.
2. **A category came in under plan** → shift the difference to the nearest family goal.
3. **A kid goal is within one move of done** → finish it.
4. **The emergency fund is short** → move a sixth of what's missing.
5. **Checking is carrying more than two months of spending** → sweep half the excess to savings.
6. **Nothing pressing** → keep the top goal moving.

With the seeded data, rule 2 fires: groceries came in $117.82 under the $860 plan,
which rounds to **"Shift $120 to the vacation fund."** Accepting it records a real
transfer — the goal fills, checking drops, and a transaction lands in the activity feed.

Moves are persisted, so accepting or dismissing sticks until the month rolls over.

## Notes on the design reference

- **Fonts and icons are stand-ins.** Google Fonts (Bricolage Grotesque, Instrument Sans,
  Spline Sans Mono) and Lucide, both chosen by the design system rather than supplied
  as brand assets.
- **There is no logo.** The wordmark is type-only: Bricolage Grotesque 700, tight
  tracking, lowercase `stashfam`. Swap in a real mark when one exists.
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
