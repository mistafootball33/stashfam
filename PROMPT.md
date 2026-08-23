# Claude Code prompt — Stashfam React app

Copy everything below the line into Claude Code, run from the folder containing `design_reference/`.

---

Build **Stashfam**, a family personal-finance web app, as a production React application. The `design_reference/` folder in this repo is the ground truth for all visuals: it contains the full design system (CSS tokens, React component references, and two high-fidelity UI-kit prototypes). Recreate those designs faithfully — the reference files are HTML/JSX prototypes, not production code to copy verbatim.

## Product

Stashfam helps families take control of money together. Parents get the full picture; kids get age-appropriate views and their first money lessons; every family gets one concrete "move" per month.

Core features to implement:
1. **Auth** — email/password login and signup; each user belongs to one family; roles: parent / kid.
2. **Family dashboard** (parents) — greeting, the monthly MoveCard (accept/dismiss), stat cards (family stash, spent vs budget, kids' stashes), family goals with progress, recent activity feed. See `design_reference/ui_kits/app/Dashboard.jsx` and run `ui_kits/app/index.html` for the interactive reference.
3. **Goals** — create/track family and kid goals (name, target $, owner); progress bars; contribute funds. Reference: `ui_kits/app/Goals.jsx`.
4. **Kid view** — a kid logging in sees only their stash, their goal, "ways to earn" chores checklist, and a money lesson card. Coral-accented, single column, ≥48px touch targets. Reference: `ui_kits/app/KidView.jsx`.
5. **Smart move engine (v1 stub)** — a rules-based function that produces one verb-first move per month with an exact dollar amount (e.g. "Shift $120 to the vacation fund"); accepting it records a transfer.
6. **Reports** — a printable monthly report page (family stash, goal progress, spending by category) with a branded header, exportable to PDF via the browser print flow (`@media print` styles).
7. **Pricing / marketing page** — public homepage with hero, three feature cards, and 3-tier pricing (Sprout $5 / Grove $12 / Orchard $24, monthly/yearly toggle; Grove is "Most popular"). Reference: `ui_kits/website/`.

## Stack

- React 18 + TypeScript + Vite, React Router.
- State: React context or Zustand; persist demo data in localStorage (no backend required — seed with the Rivera family: parents Sam & Dana, kids Maya (bike goal $90/$150) and Leo (Nintendo fund $38/$120)).
- Styling: plain CSS with the custom properties from `design_reference/styles.css` + `design_reference/tokens/*.css` — import these verbatim as the global stylesheet. No Tailwind, no CSS-in-JS libraries.
- Icons: `lucide-react`, 1.75px stroke, currentColor.
- Fonts: Google Fonts — Bricolage Grotesque (display), Instrument Sans (body/UI), Spline Sans Mono (ALL money figures).

## Design system (non-negotiable rules)

- Tokens: use the CSS custom properties, never raw hex. Deep pine green `--green-800 #0E4A34` for brand surfaces/primary buttons; warm paper `--paper #FAF7F0` pages; white cards; lime `--accent #A8D437` only on dark green or celebratory CTAs; amber = goals, coral = kids, sky = info.
- Rebuild the reference primitives as typed React components (props contracts in the `.d.ts` files next to each `.jsx`): Button, IconButton, Badge, Tag, Card, Tabs, Input, Select, Checkbox, Radio, Switch, Dialog, Toast, Tooltip, GoalMeter, MoveCard. Match paddings, radii, and font sizes exactly — do not snap to a different grid.
- Buttons are pills; controls 12px radius; cards 16px radius, hairline border `--border-subtle` AND soft shadow `--shadow-card` (always both); dialogs 24px on a flat `rgba(28,40,34,.5)` scrim.
- States: hover darkens one step; press darkens further + translateY(1px), never scale; focus = 3px green ring `--focus-ring`; disabled = 45% opacity.
- Motion: 120–220ms ease-out; spring easing only for goal-progress fills and celebrations. No gradients, no blur, no textures anywhere.
- Every money figure is Spline Sans Mono and exact ("$1,240.50", never "about $1,200").
- Layout: app = fixed 240px deep-green sidebar + fluid content (max 960px); marketing = 1120px container, 64–80px section padding.

## Voice (applies to all copy)

Sentence case everywhere. "You/your family" for users, "we" for Stashfam. Verb-first moves with exact amounts. "Fam", "stash" are on-brand in marketing/kid views; money data stays sober. No emoji in product UI. No bank-speak: say "Your move this month: shift $120 to the vacation fund", never "Consider optimizing your discretionary allocation."

## Fidelity

The references are **high-fidelity** — recreate pixel-perfectly. Where a screen isn't covered (login, settings, report), compose it strictly from the design-system primitives and rules above. Read `design_reference/brand_readme.md` in full before writing any UI code.

Start by scaffolding the project, importing the token CSS, and rebuilding the primitives with a demo/storybook route to verify them against `design_reference/components/*/**.card.html`; then build the app screens, then the marketing page.
