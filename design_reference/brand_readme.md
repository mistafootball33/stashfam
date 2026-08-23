# Stashfam Design System

Stashfam helps families take control of their money together — budgeting and saving as a shared journey. Parents get clarity, kids get their first real money lessons, and every family sees exactly what move to make next. "Building wealth shouldn't be something you do alone; it's something you do as a fam."

**Products represented**
- **Stashfam app** — the family money hub: smart automation engine ("here's your move this month"), shared family accounts, family goal tracking, and age-appropriate kid views. See `ui_kits/app/`.
- **Marketing website** — homepage + pricing (three paid tiers: Sprout, Grove, Orchard). See `ui_kits/website/`.

**Sources provided:** none (no Figma, codebase, decks, or brand assets were attached). This system was authored from the company description alone. All colors, type choices, components, and screens are original proposals — flag anything that should change to match real brand materials.

**No logo was provided.** No logo was invented; the wordmark is set in plain type (Bricolage Grotesque 700, tight tracking, lowercase "stashfam"). Supply a real mark and it should replace the type-only treatment in `assets/`.

## Content fundamentals

- **Voice:** a smart, warm coach who's on the family's team. Confident, plain-spoken, never bank-speak, never scolding about spending.
- **Person:** "you/your family" for the user; "we" for Stashfam. Kids are addressed directly in kid views ("Your stash grew $4 this week!").
- **Casing:** sentence case everywhere — headings, buttons, nav. No ALL CAPS except tiny eyebrow labels (tracked-out, `--tracking-caps`).
- **The Move:** monthly guidance is always framed as one concrete next step: "Your move this month: shift $120 to the vacation fund." Verb-first, specific dollar amounts, one move at a time.
- **Family language:** "fam", "stash", "your crew" are on-brand in marketing and kid views; keep the app's money data itself sober and precise (real numbers, mono type).
- **Numbers:** always exact ("$1,240 saved"), never vague ("lots of progress"). Percentages for goal progress.
- **Emoji:** not used in product UI. Kid views use color and illustration slots instead.
- **Examples:** "Money's better as a team sport." / "One move a month. That's it." / "Maya just hit 60% of her bike goal."

## Visual foundations

- **Palette:** deep pine greens (`--green-800` surfaces, `--green-700` text-brand) grounded on warm paper cream (`--paper #FAF7F0`) — money-serious but sunlit. Lime (`--accent`) is the energy color for progress and CTAs on dark green. Amber = goals, coral = kids, sky = info. White cards on cream pages.
- **Type:** Bricolage Grotesque for display (characterful, friendly authority), Instrument Sans for UI/body, Spline Sans Mono for all money figures and data. Display is tight (-0.02em); money numbers always mono.
- **Spacing:** 4px base scale (`--space-*`), generous — cards pad 20–24px, sections 64–80px on marketing.
- **Backgrounds:** flat color fields only — cream pages, deep green hero/brand bands. No gradients, no textures, no patterns. Imagery slots (family photos) are warm-toned, rounded `--radius-xl`.
- **Corners:** friendly-rounded. Cards 16px, inputs/controls 12px, buttons pill, imagery 24px.
- **Borders & shadows:** hairline `--border-subtle` on cards *plus* soft low shadow `--shadow-card`; raised elements (menus, popovers) use `--shadow-raised`; dialogs `--shadow-overlay`. No inner shadows.
- **Cards:** white, 1px subtle border, 16px radius, soft shadow, 20px padding. Brand cards invert to `--green-800` with lime accents.
- **Animation:** quick and assured — 120–220ms `--ease-out` fades/translates; goal-progress fills and celebratory moments may use `--ease-spring`. No bounces elsewhere, no parallax.
- **Hover:** darken one step (green-800→900, lime brightens to `--lime-400`); surfaces tint to `--surface-sunken`. **Press:** darken further + translateY(1px); no scale-shrink.
- **Focus:** 3px green ring (`--focus-ring`), always visible.
- **Transparency/blur:** essentially none; dialog scrim is `rgba(28,40,34,.5)`, unblurred.
- **Imagery:** warm, natural-light family photography; no stock-blue corporate. B&W never; light grain acceptable in marketing.
- **Layout:** 1120px max container on web; app uses a fixed left sidebar (240px) + fluid content; kid view is single-column, larger type and touch targets (min 48px).

## Iconography

- **Icon set:** [Lucide](https://lucide.dev) via CDN (`lucide@latest` UMD), 1.75px stroke, `currentColor`. This is a **substitution/choice, not a sourced asset** — no icon files were provided. Chosen for its friendly rounded stroke matching the brand.
- Usage: 20px inline with text, 24px in nav, 16px inside badges/inputs. Icons always paired with labels in nav; never icon-only except IconButton with aria-label.
- No icon font, no emoji-as-icons, no unicode glyph icons.
- `assets/` contains no copied brand imagery because none was provided; photo slots in kits are placeholders labeled for real photography.

## Intentional additions

- **GoalMeter** — progress toward a family goal is the product's core object; no source defined one, so a labeled progress bar/ring component was added.
- **MoveCard** — the "here's your move this month" unit is the flagship pattern; added as a composed card component.

## Index

- `styles.css` — global entry (imports everything below)
- `tokens/` — `colors.css`, `typography.css`, `spacing.css`, `effects.css`, `fonts.css`
- `guidelines/` — foundation specimen cards (Design System tab)
- `components/core/` — Button, IconButton, Badge, Tag, Card, Tabs
- `components/forms/` — Input, Select, Checkbox, Radio, Switch
- `components/feedback/` — Dialog, Toast, Tooltip, GoalMeter, MoveCard
- `ui_kits/app/` — dashboard, goals, kid view (interactive)
- `ui_kits/website/` — homepage with 3-tier pricing
- `SKILL.md` — agent skill entry point
