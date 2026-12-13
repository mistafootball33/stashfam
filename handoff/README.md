# Stashfam handoff site

The product site for Stashfam and the handoff for whoever builds on it. Same thing, three pages.

- **`index.html`** — what Stashfam is, every screen, pricing, and an honest status list
- **`design.html`** — tokens, type, the 16 primitives, the rules that aren't negotiable
- **`build.html`** — stack, how to run it, the data model, the money invariants, the move engine, the tests, what isn't done

## Running it

Plain HTML and CSS. No build step, no dependencies.

```bash
open index.html
```

Or serve it if you'd rather:

```bash
npm start
```

That puts it on `http://localhost:4500`.

## Deploying it

Upload the folder. Any static host works — it's eight files and nine images, about 500 KB in total.

Fonts load from Google Fonts, so with no network it falls back to system faces and everything still reads.

## When the app gets hosted

Put the live URL in the nav of all three pages. There's a comment marking the spot:

```html
<!-- Swap this for the deployed app URL once it is hosted. See README. -->
```

Right now the nav points at the repo and at the "Run it" section of the build notes, so nothing is a dead link.

## Keeping it honest

The screenshots in `assets/img/` were captured from the running app. If the UI changes enough to make them wrong, recapture them — the capture is a headless Chrome pass against `npm run dev`, described in the repo's git history.

The design tokens in `assets/tokens/` are copied from `design_reference/tokens/`. They're the same files the app imports, so colour and type can't drift between this site and the product. If the design system changes, copy them across again.

Figures quoted on the build page came from the build at the time of writing. `npm test` in the app folder confirms they still hold.
