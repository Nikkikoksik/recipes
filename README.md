# Handoff: Shared Recipe & Shopping List App ("Our Kitchen")

## Overview
A two-person household web app for a couple. Core jobs:
1. Save recipes — primarily by pasting a URL from any cooking site and auto-extracting title/ingredients/steps.
2. View a recipe while cooking, with serving-size scaling and step-by-step reading.
3. Maintain ONE shared shopping list, populated from recipe ingredients, with automatic merging (no duplicates — same ingredient from two recipes becomes one row with summed quantity).

Accessible from phone browsers and desktop at the same URL, data shared between exactly two accounts, synced in near-real-time.

## About the Design Files
The files in this bundle are **design references created in HTML** — a working prototype showing intended look and behavior, NOT production code to copy directly. Your task is to **recreate this design in a real application stack**. No codebase exists yet — choose an appropriate framework (recommendation below). The prototype (`Recipe App Prototype.dc.html`) contains a custom templating format; read it for exact styles, copy, and interaction logic, but re-implement everything natively.

## Fidelity
**High-fidelity.** Colors, typography, spacing, and interactions in the prototype are final intent. Recreate the UI faithfully.

## Recommended Stack (greenfield)
- **Frontend**: Next.js (or plain React + Vite) — responsive web app, one URL for phone + desktop. No native app needed.
- **Backend**: Supabase (hosted Postgres + Auth + Row Level Security + Realtime). Avoid a hand-rolled server; this is a 2-user app and the managed platform eliminates most security/maintenance burden.
- **Recipe extraction**: a single serverless function (Next.js API route / Supabase Edge Function) that fetches a pasted URL server-side and parses it. See "Recipe Import" below.
- **Hosting**: Vercel or similar. HTTPS only.

## Data Model
```
households  (id, name, created_at)
users       (managed by auth provider; profile row: id, household_id, display_name)
recipes     (id, household_id, title, source_url, source_domain, total_time_text,
             base_servings int, created_by, created_at)
ingredients (id, recipe_id, name, amount numeric, unit text, position int)
steps       (id, recipe_id, position int, text)
shopping_items (id, household_id, name, normalized_name, amount numeric, unit text,
                category text, checked bool, sources text[] -- recipe titles it came from,
                updated_at)
```
- Exactly one household; both users' profile rows point to it. Design the schema multi-household anyway (it's free) — RLS below depends on it.
- `normalized_name` = lowercased, trimmed, singularized ingredient name; used for merge matching.

### Shopping-list merge rule (core feature)
When adding an ingredient: match on `(normalized_name, unit)`.
- Match found → `amount += new_amount`, append recipe title to `sources` if not present.
- No match → insert new row.
- Category assigned from a lookup table (name → Produce / Meat & Seafood / Dairy / Pantry), default Pantry. Ship a seed dictionary; let users re-categorize later.
- "Clear checked" deletes all rows where `checked = true`.
- Amounts respect the serving-scale active at add time (scaled amount is what gets added).

### Serving scaling
`display_amount = base_amount × selected_servings / base_servings`, rounded to 1 decimal (drop trailing .0). Servings stepper range 1–12, default = recipe's base servings.

## Recipe Import (URL → structured recipe)
Server-side function, never client-side (CORS + SSRF control):
1. Validate URL: http/https only, resolve DNS and **reject private/loopback/link-local IP ranges** (SSRF), cap redirects (≤3), response size (≤2 MB), timeout (≤10 s).
2. Fetch HTML; look for `<script type="application/ld+json">` containing a schema.org `Recipe` object (most recipe sites have it). Extract: `name`, `recipeIngredient[]`, `recipeInstructions[]`, `recipeYield`, `totalTime`.
3. Parse each ingredient string into `{amount, unit, name}` (a small parser or an LLM call works; store the raw string too as fallback).
4. If no JSON-LD: fall back to heuristic scraping or return "couldn't parse — paste the text instead" (a manual paste-text path is a good v1.1).
5. Show extracted result for user confirmation BEFORE saving ("Add to My Recipes" button) — never save silently.

## Security
- **Auth**: two individual accounts (email + password or magic link via the auth provider). No shared credential.
- **Row Level Security on every table**: `household_id = (select household_id from profiles where id = auth.uid())`. Enforced in the database so an API bug can't leak data.
- Sessions: short-lived access token + refresh token (auth provider default). HTTPS only, secure cookies.
- Import endpoint requires auth; rate-limit it (e.g. 10/min) since it fetches arbitrary URLs.
- No public pages; nothing is shareable outside the household in v1.
- Store nothing sensitive beyond emails; no payment data.

## Realtime Sync
Subscribe to `shopping_items` changes (Supabase Realtime or polling every ~5 s as fallback) so a check-off in the store appears on the other phone. Recipes can be fetch-on-navigate; only the shopping list needs live sync.

## Screens / Views
The app is a single responsive layout: max-width containers centered on desktop, full-width on phone. Persistent top nav on all screens.

### Top Navigation (all screens)
- Bar: 64px tall, white background, 1px bottom border `#e4e4e4` (oklch 90% 0 0), horizontal padding 28px, sticky top.
- Left: wordmark "Our Kitchen" — Manrope 800, 18px, letter-spacing -0.2px; then tabs "Recipes" and "Shopping List" — Manrope 700, 13.5px; active tab: near-black text + 2px bottom border in teal; inactive: gray `oklch(55% 0 0)`.
- Shopping List tab shows a count badge: teal pill, white Manrope 700 10.5px text, padding 1px 7px.
- Right: two overlapping 30px circular avatars (initials), one teal-tinted, one gray, 2px white ring.

### Screen 1 — Recipes (home)
- Container max-width 900px, padding 32px 28px.
- Header row: "Recipes" (Manrope 800, 24px) + subtitle "N saved" (13px, gray); right-aligned primary button "+ Import recipe" (teal bg, white Manrope 700 13px, radius 8px, padding 10px 16px).
- **Import panel** (toggled by the button): 12px-radius card, 1px border, very light teal bg `oklch(98% 0.005 175)`, padding 16px. Contains: label "Paste a recipe link", a text input (1px border, radius 7px, 13px) + "Extract" button (teal). After extraction: divider, then result preview — recipe title + "✓" (teal), meta line "domain · N ingredients · N steps found" (11.5px gray), and a secondary button "Add to My Recipes" (light-teal bg `oklch(94% 0.03 175)`, teal text). Button label flips to "Added ✓" then panel closes.
- **Recipe grid**: `grid-template-columns: repeat(auto-fill, minmax(230px, 1fr))`, gap 16px. Card: 1px border `#e4e4e4`, radius 10px, padding 14px; hover: border becomes teal. Contents: 100px-tall image placeholder block (radius 6px, tinted bg with big initial — replace with recipe photo when available), title (Manrope 700, 14.5px), time (11.5px gray), tag pill (10.5px, 999px radius — e.g. "Tonight" in teal tint).

### Screen 2 — Recipe Detail
- Max-width 900px. "← Back to recipes" link (teal, Manrope 700 13px).
- Title (Manrope 800, 24px) with right-aligned "via {domain}" (12px gray).
- Two columns (flex, gap 32px, wrap at <~700px, each min 280px):
- **Left — Ingredients**: "Servings" row with – / + stepper buttons (26px square, radius 6px, 1px teal border, teal glyph) and count (Manrope 800 14px). "Ingredients" heading + "Add all" outline button (teal border, radius 6px, 11px). Ingredient rows: name (Manrope 500, 13px) left, scaled quantity (Manrope 600, 12px gray) + per-item "+" button (22px square, light border, teal glyph) right; 1px bottom hairline `oklch(93% 0 0)`, 8px vertical padding.
- **Right — Steps**: "Steps" heading + pill "Screen stays on" (light-teal bg, teal text — implement with the Screen Wake Lock API during cook viewing). Step rows: 22px square number chip (teal bg, white 700 11px), text 13.5px/1.5. Current step highlighted with light-teal row background and 600 weight (prototype hardcodes step 2 as an illustration; real app should let the user tap a step to mark it current).

### Screen 3 — Shopping List
- Max-width 640px. Header: "Shopping List" (Manrope 800, 24px), subtitle "N items · shared with {partner name}"; right link "Clear checked" (teal, 700, 12px).
- Grouped by category in fixed order: Produce, Meat & Seafood, Dairy, Pantry. Group label: Manrope 800, 11px, uppercase, letter-spacing 0.6px, gray.
- Item row (9px vertical padding, hairline bottom border): checkbox (22px, radius 5px, 1.5px teal border; checked = teal fill + white ✓), name (Manrope 500, 13.5px), source line under name (10.5px, light gray — e.g. "Stir-Fry + Salmon"), quantity right-aligned (Manrope 600, 12.5px gray).
- Checked state: name struck through, color fades to warm gray `oklch(62% 0.01 60)`.
- Empty state: centered gray message "Nothing on the list yet — add ingredients from a recipe."

## Interactions & Behavior
- Nav tabs switch views client-side; recipe card click → detail; back link → home.
- Import: Extract shows "Parsing…" state (~1 s in prototype; real duration varies), then preview, then confirm-to-save.
- Servings stepper re-scales all ingredient quantities instantly.
- "+" per ingredient and "Add all" push scaled quantities into the shopping list using the merge rule; button flashes "Added ✓" ~1 s.
- Checkbox toggle is optimistic-UI + syncs to the other device.
- "Clear checked" removes checked rows.
- Hover states: recipe cards get teal border; all buttons/links pointer cursor. Keep transitions subtle (border-color .15s).
- Responsive: nav stays; recipe grid collapses to 1 column; detail columns stack (ingredients first); tap targets ≥44px on phone (prototype's 22–26px controls should get larger hit areas via padding on touch).

## State Management
- `page/route`, `selectedRecipeId`, `servings` (per open recipe, default base), import panel state (`idle | parsing | done`), `shoppingItems[]` + checked flags.
- Shopping list is server state with realtime subscription; optimistic updates for check/uncheck and add.
- Recipes: fetch list on home, detail by id.

## Design Tokens
- **Font**: Manrope (Google Fonts), weights 400/500/600/700/800. Fallback: system sans.
- **Colors** (oklch; hex approximations in parens):
  - Ink: `oklch(16% 0 0)` (#222)
  - Gray text: `oklch(55% 0 0)` (#808080); light gray: `oklch(62% 0 0)`
  - Borders: `oklch(90% 0 0)` (#e2e2e2); hairlines: `oklch(93% 0 0)` (#ebebeb)
  - Background: `oklch(99% 0 0)` (#fcfcfc); cards white
  - **Accent teal**: `oklch(48% 0.11 175)` (≈ #00795f)
  - Teal dark text: `oklch(38% 0.1 175)` (≈ #005c48)
  - Teal tint bg: `oklch(94% 0.03 175)` (≈ #dcf2ea); faint tint: `oklch(98% 0.005 175)`
  - Checked/faded text: `oklch(62% 0.01 60)`
- **Radii**: buttons/inputs 6–8px, cards 10–12px, pills 999px, checkboxes 4–5px.
- **Spacing**: base padding 28px page / 14–16px card; row vertical padding 8–9px; section gaps 16–32px.
- **Type scale**: 24px/800 page titles, 14.5px/700 card titles, 13–13.5px body, 11–12px meta, 10.5–11px pills & group labels.

## Assets
None — image placeholders are tinted blocks with initials. Real app should show the recipe's photo (from the imported page's `image` field in JSON-LD) with the initial block as fallback.

## Files
- `Recipe App Prototype.dc.html` — the full working prototype (all three screens, import flow, merge logic, scaling). The merge and scaling functions in its script section are reference implementations worth porting directly.

## Explicit non-goals for v1 (user confirmed)
Offline support, meal-plan calendar, timers, notes/photos/ratings, pantry tracking, public sharing. Keep the schema open to them but do not build them.
