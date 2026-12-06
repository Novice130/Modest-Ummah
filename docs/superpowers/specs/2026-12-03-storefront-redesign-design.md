# Storefront redesign: web and mobile apps

Date: 2026-12-03. Status: design agreed in conversation, awaiting owner approval
of this document. Branch at time of writing: `feat/launch-finish-2026-11-25`.

## Intent

The store owner finds the current storefront dull and confusing: the colours do
not match each other or the logo, buttons do not stand out, the hero image is
muddy, the logo is too small to read, and the overall look resembles a generic
AI-generated template. The owner wants a modern, hand-designed look that follows
established UX and marketing practice, summed up in their words as "the user
should not think what to do, he should be drawn."

Audience: young women in the United States who dress modestly (Islamic modest
fashion), shopping on their phones first. The catalogue today is abayas plus
cubic-zirconia jewellery (necklace sets, bridal sets, bracelets, bangles and
cuffs, rings, brooches). Men's products may be added later.

Success looks like: a visitor knows within a few seconds what the shop sells
and what to tap next; the primary action on every screen is obvious; the site
and both apps look like one brand that grew out of the logo.

## Goals

- One visual identity derived from the logo, used everywhere (web, iOS,
  Android). Replace the six competing palettes (sage, rose, mocha, gold, navy,
  mint "deal") with one.
- Every customer-facing screen has exactly one visually dominant action.
- The logo is legible at every size it appears.
- The home page hero shows the real products, bright, without a dark overlay,
  and speaks to the actual audience and catalogue.
- Pass WCAG 2.2 AA contrast everywhere (4.5:1 body text, 3:1 large text and
  UI components).
- Works in current Chrome, Safari (iOS and macOS), Firefox and Edge; CSS and
  web platform features chosen against Baseline "Widely available".

## Non-goals

- The admin area (`app/admin`, `components/admin`) keeps its current look.
- No change to checkout logic, payments, tax, shipping rules, auth or the API.
  Visual and layout changes only; behaviour stays as is unless listed below.
- No new product features (reviews, size guides, loyalty, etc.).
- No men's section content. Only make the navigation able to take one later.

## Anti-goals (would count as failure even if it "works")

- Looking like a template: purple-blue gradients, glassmorphism, generic
  stock imagery, emoji icons, "AI startup" neon accents.
- Two or more buttons of equal weight competing on one screen.
- Fake social proof. Testimonials, review counts, "X people viewing" or stock
  scarcity that is not real data must not be added (US FTC rule on fake
  reviews). The current home "testimonials" section is a promise statement,
  not reviews; keep it that way or remove it.
- Breaking or slowing checkout. Any regression in the payment path blocks
  release.
- Claims the store cannot back: the hero must not advertise categories that do
  not exist (today it says "thobes, hijabs", which are not sold).

## Constraints

- Web: Next.js 16 (read `AGENTS.md`: APIs differ from older Next.js; check
  `node_modules/next/dist/docs/` before writing code), React 19, Tailwind v4
  with tokens in `app/globals.css` (`@theme` block plus HSL CSS variables for
  shadcn-style `--primary` etc.), Radix UI primitives in `components/ui/`,
  framer-motion, next-themes (a light/dark toggle exists in the header).
- Mobile: Flutter app in `mobile/`. Brand colours in
  `mobile/lib/core/theme/palette.dart`, typography and Material theme in
  `mobile/lib/core/theme/app_theme.dart`, fonts bundled as variable TTFs in
  `mobile/assets/fonts/` (currently Playfair Display + Inter).
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` is a Docker build arg: the production
  web image must be built with the live key (see root `CLAUDE.md`).
- Deployment and any server, cloud or store action need the owner's explicit
  "go" after the exact commands are shown (owner rule). Builds happen on the
  GMKtec VM, images are copied to the servers with `docker save | docker load`.
- Plain `flutter test` in `mobile/` may hit production; run only named test
  files, and live-API tests only against staging.
- The iOS 1.0 build 5 is in App Review (submitted 2026-12-03, manual release).
  The redesigned app ships as the next version (1.0.1 or 1.1) after 1.0 is
  approved, or replaces build 5 if 1.0 is rejected again. Android 1.0.0 is
  held: it goes to review with the redesign (new versionCode, live key).
- Recommended tooling: the Chrome team's Modern Web Guidance plugin
  (`GoogleChrome/modern-web-guidance`), installed by the owner with
  `/plugin marketplace add GoogleChrome/modern-web-guidance`,
  `/plugin install modern-web-guidance@googlechrome`, `/reload-plugins`.
  Use it for accessibility, performance, forms and Baseline checks.

## Approaches considered

| Approach | Trade-off |
|---|---|
| A. Reskin only: new tokens, fonts, logo, hero, buttons; layouts unchanged | Fastest, lowest risk; leaves the "where do I tap?" flow problems |
| B. Full redesign of every page from scratch, web and apps at once | Biggest gain; longest, highest risk to checkout |
| **C. Foundation first, then the money pages (chosen)** | Shared tokens and components fix consistency everywhere in one pass; real layout work goes where buyers decide |

Owner decision (2026-12-03): **C first, then continue to a full redesign** of
the remaining pages (phase 2 below). Reason: fixes "nothing matches"
everywhere immediately, puts the first effort where it earns money, and still
ends with every page redesigned.

## Decided

### Colour (owner picked direction C, "Plum & rose gold")

Light theme tokens:

| Role | Hex | Notes |
|---|---|---|
| Page background | `#FCF8F6` | blush cream |
| Raised panels, hero band | `#F4E9EC` | soft blush |
| Surface (cards, inputs) | `#FFFFFF` | |
| Primary (buttons, key links, active states) | `#5A2346` | deep plum; white text on it 11.9:1 |
| Primary hover/pressed | `#4A1C3A` | builder may tune |
| Accent (small highlights, price emphasis, focus ring, badges) | `#C98B6B` | rose gold from the logo; never as text on cream (contrast too low), only as fills, borders, icons, or with dark text |
| Text | `#22161D` | near-black plum |
| Secondary text | `#5A4852` | check ≥4.5:1 on both backgrounds |
| Hairlines/borders | text colour at ~10% | |
| Error | keep a clear red that passes AA | |
| Success | a muted green that passes AA | replaces the mint "deal" palette |

Dark theme: kept (the toggle exists on web and the app follows the system).
**Builder's call**, with these rules: deep plum-black background, light
blush text, rose gold as accent, primary buttons in a lighter plum or rose
gold with dark text so they still dominate; all pairs AA.

Remove the sage, rose, mocha, gold, navy palettes and the mint "deal" colours
from `globals.css` and `palette.dart` once nothing references them.

### Typography (proposed by Claude, owner did not object)

- Headings and product names: **Cormorant Garamond** (600; 500 for large
  display).
- Everything else (UI, body, prices, buttons): **DM Sans** (400/500/700).
- Web: load with `next/font/google` (replacing Poppins/Inter in
  `app/layout.tsx`). Mobile: bundle the TTFs (OFL) in `mobile/assets/fonts/`,
  replacing Playfair Display and Inter.
- Prices and buttons in DM Sans bold, never the serif.

### Logo

- Use the square monogram (`public/images/logo-square.png`) at 44–52 px in
  the header, on its own cream tile with small rounded corners, **not cropped
  into a circle**, with "MODEST UMMAH" set in Cormorant Garamond, letter-spaced,
  beside it. On small phones the wordmark may shrink but stays.
- Generate the favicon, apple-touch icon and app icon from the same monogram
  if they differ. (A vector/transparent version would be better; flag to the
  owner, do not redraw the logo.)

### Home hero

> **Changed 2026-12-03 by the owner:** the hero now has a photo in the
> background (`public/images/hero-bg.jpg`). Phones: full-bleed photo, copy on
> top and actions at the bottom over soft scrims in the page colour. Tablet
> and desktop: photo on the right ~58%, fading into the band, copy left. Still
> no dark overlay. The two-column product-photo layout below is superseded;
> the copy, button, link and trust points are unchanged.

- No full-bleed photo and no dark overlay. Two-column on desktop (copy left,
  2–3 real product photos right, rounded corners); stacked on phones (copy,
  then photos).
- Eyebrow (small caps, plum), headline in the serif, one-line subline, one
  plum pill button, one quiet text link, three trust points (free US shipping
  over $75, 30-day returns, secure checkout).
- Starting copy (owner may edit): eyebrow "New season", headline "Modest
  pieces, made to be noticed", subline "Abayas and statement jewellery for the
  modern Muslim woman.", button "Shop abayas", link "Browse jewellery".
- Photos: product photos from the catalogue (e.g. Black Embroidered Open Abaya,
  Sapphire V-Necklace Set). Owner may supply a lifestyle photo later; the
  layout must not depend on one.
- Reference mockup (three colour directions; option C, the third, was
  chosen): `docs/superpowers/specs/2026-12-03-redesign-mockup/index.html`.
  Open it with a static server from that folder (images are under `files/`).

### UX rules every redesigned screen follows

1. One primary action per screen, in plum, filled, pill-shaped, at least 48 px
   tall. Everything else is secondary (outlined or text link).
2. The primary action is reachable without hunting: on phone product pages
   "Add to bag" stays on screen (sticky bottom bar); in the bag "Checkout"
   is sticky on phones.
3. Clear visual hierarchy: one big thing, one medium thing, the rest quiet.
   Generous whitespace; no more than one accent colour per view.
4. Show price, total and delivery promise before the customer has to ask
   (shipping threshold and returns near every buying decision).
5. Immediate feedback for every action (added-to-bag confirmation with a
   "View bag" link, loading states on buttons, inline form errors).
6. Labels say what happens ("Add to bag", "Go to checkout", "Pay $55.00"),
   no vague "Submit"/"Continue".
7. Forms: as few fields as possible, correct input types and autocomplete
   attributes, errors next to the field.
8. Touch targets ≥44×44 px; tap feedback; focus rings visible (rose gold).
9. Real data only: no invented reviews, counts or urgency.
10. Respect `prefers-reduced-motion`; motion is short and purposeful (no
    staggered fade-ins on every block).

### Navigation

- Top-level: Abayas, Jewellery (with its sub-categories), Bridal, New in.
  Built from the category tree (`fetchCategoryTree`), so adding "Men" later is
  a data change plus at most a menu slot, not a redesign.
- Header: logo left, nav centre (desktop), search and bag right with item
  count. Announcement bar above with the shipping and returns promise.

### Known bug to fix in phase 1

- The app's product page says "Free over $50"
  (`mobile/lib/features/product/product_screen.dart:649`) but the server's
  free-shipping threshold is $75 (`lib/shipping.ts:537`). Make the app show
  $75 (ideally from one source, e.g. an API field, if one exists; otherwise a
  single constant).

## Scope and phases

### Phase 1 (approach C)

1. **Foundation, web**: tokens in `app/globals.css` (light and dark), fonts in
   `app/layout.tsx`, restyle `components/ui/*` (button variants: primary plum
   pill, secondary outline, ghost/link; input; card; badge; sheet; dialog;
   toast), header and footer, logo.
2. **Foundation, mobile**: `palette.dart`, `app_theme.dart`, fonts, shared
   widgets in `features/common/` (product card, surface card, states, legal
   links), bottom navigation.
3. **Money pages, web**: home (`app/page.tsx`, `components/home/*`), shop and
   category listing (`app/shop`, `components/shop/*`), product page
   (`app/product/[slug]`, `components/product/*`), bag (`app/cart`), checkout
   and success (`app/checkout`, `components/checkout/*`, layout only).
4. **Money screens, mobile**: shop, product (sticky add-to-bag), bag (sticky
   checkout), checkout (layout only), search.
5. Everything else (account, orders, auth, FAQ, legal, about, contact,
   shipping, returns, 404/error) inherits the new tokens and components so
   nothing looks old, without layout work yet.

### Phase 2 (full redesign, owner asked for it after C)

Redesign the remaining customer pages and screens with the same rules: account
and its sub-pages (orders, addresses, wishlist/saved, settings, payment),
sign-in/registration, search results, empty and error states, FAQ, about,
contact, shipping, returns, privacy, terms, 404 and error pages; mobile
account, auth, orders, saved and checkout gate.

## Verification (before calling either phase done)

- Typecheck, lint and the existing Vitest suite pass (`tsc --noEmit`,
  `eslint .`, `vitest run`); `flutter analyze` clean; only named Flutter test
  files run, never live tests against production.
- Contrast check of every token pair used (a small script or the plugin).
- Screenshots of each redesigned page at 390 px (phone), 768 px and 1440 px,
  light and dark, compared against the approved mockup.
- Manual pass in Safari (iOS simulator), Chrome, Firefox: navigation, add to
  bag, bag, checkout up to the payment step.
- Lighthouse (or equivalent) on home and a product page: no regressions in
  performance or accessibility vs. current production.
- Mobile: run the app on the iOS simulator and an Android emulator; re-run
  `mobile/integration_test/review_recording.dart` against staging to confirm
  the review flow still works (and to re-record if a store needs a new video).

## Release

1. Staging first (`staging.modestummah.com`, image built on the GMKtec VM with
   the staging test key), owner reviews on phone and desktop.
2. Production web image with the live publishable key, deployed with the usual
   procedure after the owner's "go"; keep the previous tag for rollback.
3. Mobile: new builds with `pk_live_`, API `https://modestummah.com`. Android:
   next versionCode, owner uploads to the Production release and sends for
   review. iOS: next version after 1.0 is approved (or replace build 5 if
   rejected), resubmit with a fresh recording if asked.

## Left to the builder

- Exact component structure, Tailwind class choices, animation details.
- Dark theme exact values (within the rules above).
- Hover/pressed shades and secondary-text tuning to meet AA.
- Whether the home "Our promise" block stays (as a non-review promise) or is
  removed, and which other home sections remain, provided the page keeps one
  clear path: hero, collections, new arrivals, featured, promise/trust,
  newsletter (optional).
- How the mobile app gets the free-shipping threshold (API vs constant).
