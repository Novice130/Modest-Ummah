# Storefront Redesign Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One plum & rose gold identity on the web storefront and the Flutter app, with redesigned money pages (home, listing, product, bag, checkout layout), every other customer page re-tokened, and the admin area unchanged.

**Architecture:** Web: new shadcn-style HSL tokens in `app/globals.css`, new fonts via `next/font/google`, restyled `components/ui/*`. The admin keeps its old look through a CSS scope `html:has([data-admin-theme])` that restores the old token values (so Radix portals in `body` are covered too) plus a Tailwind custom variant `admin:` that re-applies old classes inside shared `components/ui/*`. Admin files are not edited; `AppShell` marks admin routes. Mobile: new `Brand` palette, bundled variable fonts with explicit `wght` variations, theme-level pill buttons, then the money screens.

**Tech Stack:** Next.js 16.4 (App Router), React 19, Tailwind v4, Radix UI, CVA, Vitest; Flutter (Material 3, Riverpod).

**Spec:** `docs/superpowers/specs/2026-12-03-storefront-redesign-design.md` (mockup option C in `docs/superpowers/specs/2026-12-03-redesign-mockup/index.html`).

## Global Constraints

- Admin (`app/admin/**`, `components/admin/**`) not edited and must render as before.
- Checkout, payment, tax, shipping rules, auth and API behaviour unchanged. Checkout files: class names and button labels only.
- Light tokens (spec): page `#FCF8F6`, raised `#F4E9EC`, surface `#FFFFFF`, primary `#5A2346`, primary hover `#4A1C3A`, accent rose gold `#C98B6B` (never text on cream), text `#22161D`, secondary text `#5A4852`, error `#B3261E`, success `#2F6B4F`. Focus ring `#A86E50` (rose gold deepened to pass 3:1; plain `#C98B6B` is 2.69:1 on cream).
- Dark tokens (builder's call, AA-checked): page `#1A1116`, surface `#221720`, raised `#2A1C24`, text `#F6EBEF`, secondary text `#CDB7C2`, primary `#E2B39A` with text `#22161D`, primary hover `#EBC4AF`, accent/ring `#C98B6B`, error `#F2B8B5` (text `#22161D`), success `#8FD1AE` (text `#22161D`).
- WCAG 2.2 AA: 4.5:1 text, 3:1 large text, focus ring and input borders.
- Fonts: Cormorant Garamond (600; 500 large display) for headings and product names; DM Sans 400/500/700 for everything else. Prices and buttons never serif.
- One primary action per screen: plum, filled, pill, ≥48 px tall. Touch targets ≥44×44.
- Copy: "Add to bag", "Go to checkout", "Pay $X.XX"; never "Submit"/"Continue" alone.
- Free-shipping threshold $75 and 30-day returns from one constant per codebase.
- No invented reviews, counts, urgency. No claims about thobes/hijabs/kufis/miswak/attar (not sold).
- Respect `prefers-reduced-motion`; no staggered fade-ins on page blocks.
- CSS/web features: Baseline "Widely available" (`:has()`, `env(safe-area-inset-*)`, `IntersectionObserver` qualify as of 2026-12).
- Mobile tests: only named files in `mobile/test/`, read first for network calls; never `flutter test` with no path; live tests only against staging.
- No server, cloud or store action without showing exact commands and getting the owner's "go".
- Modern Web Guidance plugin is not installed in this session; Baseline/accessibility checks are manual plus the contrast test.

## Review Focus

1. Admin pages and admin dialogs/sheets (portals) after the token change: must look as before (old black primary, navy buttons, Poppins/Inter). Test: `tests/brand-tokens.test.ts` asserts the admin scope block; Task 12 screenshots `/admin/login` before/after.
2. Dark mode on every redesigned page: no rose gold text on light, no plum text on plum-black. Test: dark pairs in `tests/brand-tokens.test.ts`; Task 12 dark screenshots.
3. Phone product page: sticky "Add to bag" bar must not cover the footer or the cookie/toast area, and must hide when the main button is visible. Test: Task 8 Step 1.
4. Categories change in admin (new top-level "Men", a parent with one child, no `bridal-sets`): nav still builds. Test: `tests/navigation.test.ts` cases in Task 4.
5. Long product names and $1,000+ prices in cards and the bag on 320–390 px screens: no overflow. Test: Task 12 screenshot at 390 px with the longest catalogue name ("Sapphire V-Necklace Set with Maang Tikka").

---

## Web

### Task 1: Brand tokens, fonts, admin scope

**Files:**
- Modify: `app/globals.css`, `app/layout.tsx`, `components/layout/app-shell.tsx`, `components/providers/theme-provider.tsx`
- Create: `tests/helpers/contrast.ts`, `tests/brand-tokens.test.ts`

**Interfaces:**
- Produces: CSS vars (HSL triples, shadcn format, so `hsl(var(--x))` in admin charts keeps working) `--background --foreground --card --card-foreground --popover --popover-foreground --primary --primary-foreground --primary-hover --secondary --secondary-foreground --muted --muted-foreground --accent --accent-foreground --highlight --success --success-foreground --destructive --destructive-foreground --border --input --ring`; Tailwind colors `primary-hover`, `highlight`, `success`, `success-foreground` added to `@theme`; fonts `--font-heading` (Cormorant), `--font-body` (DM Sans); Tailwind variant `admin:`; `contrastRatio(a: string, b: string): number` and `hslTripleToHex(t: string): string` in `tests/helpers/contrast.ts`.

- [ ] **Step 1: Write the failing test** `tests/brand-tokens.test.ts`: read `app/globals.css`, extract the first `:root {}` block, the first `.dark {}` block and the `html:has([data-admin-theme])` blocks into var maps.

```ts
expect(hex(light['--background'])).toBe('#FCF8F6');
expect(hex(light['--primary'])).toBe('#5A2346');
expect(hex(light['--foreground'])).toBe('#22161D');
expect(hex(light['--muted-foreground'])).toBe('#5A4852');
expect(hex(light['--secondary'])).toBe('#F4E9EC');
expect(hex(light['--highlight'])).toBe('#C98B6B');
expect(hex(light['--ring'])).toBe('#A86E50');
for (const [t, name] of [[light, 'light'], [dark, 'dark']]) {
  // text pairs ≥ 4.5
  for (const [fg, bg] of [['--foreground','--background'],['--muted-foreground','--background'],['--muted-foreground','--secondary'],['--muted-foreground','--card'],['--card-foreground','--card'],['--primary-foreground','--primary'],['--primary-foreground','--primary-hover'],['--destructive-foreground','--destructive'],['--success-foreground','--success'],['--secondary-foreground','--secondary']])
    expect(ratio(t[fg], t[bg]), `${name} ${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
  // UI components ≥ 3
  for (const [fg, bg] of [['--ring','--background'],['--ring','--card'],['--input','--card'],['--input','--background']])
    expect(ratio(t[fg], t[bg]), `${name} ${fg} on ${bg}`).toBeGreaterThanOrEqual(3);
}
expect(admin['--primary']).toBe('0 0% 12%');      // old admin black
expect(admin['--background']).toBe('38 18% 93%');
expect(css).toMatch(/@custom-variant admin \(&:where\(html:has\(\[data-admin-theme\]\) \*\)\)/);
```

- [ ] **Step 2: Run** `npx vitest run tests/brand-tokens.test.ts` — Expected: FAIL (`#F0EDE8` ≠ `#FCF8F6`).
- [ ] **Step 3: Implement.**
  - `globals.css` `:root` / `.dark`: values from Global Constraints as HSL triples (`#5A2346` = `321.8 44% 24.5%`, `#FCF8F6` = `20 50% 97.6%`, etc.; one decimal is exact enough to round-trip). `--accent` = raised tint (hover backgrounds), `--accent-foreground` = text. `--border` a hairline (text ≈10% on page), `--input` ≥3:1 on card (start light `#8C7883`, dark `#8A7480`, tune until the test passes).
  - Add `@custom-variant admin (&:where(html:has([data-admin-theme]) *));`.
  - Add `html:has([data-admin-theme]) { ...old :root values verbatim...; --font-heading: var(--font-poppins), sans-serif; --font-body: var(--font-inter), sans-serif; --primary-hover: 0 0% 20%; }` and `html.dark:has([data-admin-theme]) { ...old .dark values verbatim... }`. Keep the sage/rose/mocha/gold/navy `@theme` scales, commented "admin only".
  - `@theme`: `--font-heading: var(--font-cormorant), Georgia, serif; --font-body: var(--font-dm-sans), system-ui, sans-serif;` and the four new color entries. `h1..h6` weight 600.
  - `app/layout.tsx`: `Cormorant_Garamond({ subsets:['latin'], weight:['500','600'], variable:'--font-cormorant', display:'swap' })`, `DM_Sans({ subsets:['latin'], variable:'--font-dm-sans', display:'swap' })` (variable font); keep Poppins/Inter with `preload: false` (admin only, downloaded only when admin CSS uses them). Remove the two manual `<link rel="preconnect">` (next/font self-hosts). `themeColor`: light `#FCF8F6`, dark `#1A1116`. Metadata description/keywords/OG: abayas and cubic-zirconia jewellery; drop thobe, hijab, kufi, miswak, attar.
  - `AppShell`: admin branch returns `<div data-admin-theme className="contents">{children}</div>`.
  - `ThemeProvider`: wrap children in framer-motion `<MotionConfig reducedMotion="user">`.
- [ ] **Step 4: Run** `npx vitest run tests/brand-tokens.test.ts` — PASS. Run `npx tsc --noEmit` — 0 errors.
- [ ] **Step 5: Commit** `feat(web): plum & rose gold tokens, new fonts, admin token scope`.

### Task 2: One source for store promises

**Files:**
- Create: `lib/store-policy.ts`
- Modify: `lib/shipping.ts:537`
- Test: `tests/pricing.test.ts` (add one case)

**Interfaces:**
- Produces: `FREE_SHIPPING_THRESHOLD = 75`, `RETURN_WINDOW_DAYS = 30`, `SHIPPING_PROMISE = 'Free US shipping over $75 · 30-day returns'` (built from the two numbers). No imports (safe for client components).

- [ ] **Step 1: Test** in `tests/pricing.test.ts`: `expect(getFreeShippingInfo(0).threshold).toBe(FREE_SHIPPING_THRESHOLD); expect(SHIPPING_PROMISE).toBe('Free US shipping over $75 · 30-day returns');`
- [ ] **Step 2: Run** `npx vitest run tests/pricing.test.ts` — FAIL (module missing).
- [ ] **Step 3: Implement** `lib/store-policy.ts`; `getFreeShippingInfo` uses `FREE_SHIPPING_THRESHOLD` (behaviour identical).
- [ ] **Step 4: Run** `npx vitest run tests/pricing.test.ts` — PASS.
- [ ] **Step 5: Commit** `refactor: single free-shipping/returns constant`.

### Task 3: UI primitives

**Files:**
- Modify: `components/ui/button.tsx`, `badge.tsx`, `input.tsx`, `textarea.tsx`, `select.tsx`, `checkbox.tsx`, `card.tsx`, `surface-card.tsx`, `sheet.tsx`, `dialog.tsx`, `toast.tsx`
- Create: `tests/ui-variants.test.ts`

**Interfaces:**
- Consumes: tokens and `admin:` variant (Task 1).
- Produces: `buttonVariants` variants `default | destructive | outline | secondary | ghost | link` (remove `navy`, `gold`; replace the one storefront `variant="gold"` use in the task that owns its file, Task 11), sizes `default (h-10) | sm | lg (h-12) | xl (h-14) | icon (h-11 w-11)`. `badgeVariants` variants `default | secondary | destructive | outline | success | sale`.

Rule for every file here: a class that would change admin rendering is re-applied with the old value under `admin:` (e.g. `rounded-full admin:rounded-md`). Token-only classes (`bg-background`, `border-input`) need nothing: the admin scope restores the tokens.

- [ ] **Step 1: Test** `tests/ui-variants.test.ts`:

```ts
const primary = buttonVariants();
expect(primary).toContain('bg-primary');
expect(primary).toContain('text-primary-foreground');
expect(primary).toContain('rounded-full');
expect(primary).toContain('admin:bg-navy-900');
expect(primary).toContain('admin:rounded-md');
expect(buttonVariants({ size: 'lg' })).toContain('h-12');
expect(buttonVariants({ variant: 'outline' })).toContain('admin:border-sage-300');
expect(buttonVariants({ variant: 'ghost' })).toContain('admin:hover:bg-sage-50');
for (const v of ['default','outline','secondary','ghost','link','destructive'] as const)
  expect(buttonVariants({ variant: v })).toMatch(/focus-visible:ring-ring/);
expect(badgeVariants({ variant: 'sale' })).toContain('bg-primary');
expect(badgeVariants()).toContain('admin:bg-sage-300');
```

- [ ] **Step 2: Run** `npx vitest run tests/ui-variants.test.ts` — FAIL.
- [ ] **Step 3: Implement.** Button base: `rounded-full font-semibold` (+ `admin:rounded-md admin:font-medium`); default `bg-primary text-primary-foreground hover:bg-primary-hover shadow-sm`; outline `border-[1.5px] border-foreground/80 bg-transparent text-foreground hover:bg-secondary`; secondary `bg-secondary text-secondary-foreground hover:bg-secondary/80`; ghost `hover:bg-secondary`; link `text-primary underline-offset-4 hover:underline`; each with its old classes under `admin:`. Input/textarea/select trigger: `h-12 rounded-xl border-input bg-card` (+ `admin:h-10 admin:rounded-md`). Checkbox checked: `bg-primary` (+ old under `admin:`). Badge `sale`: `bg-primary text-primary-foreground`; `success`: `bg-success text-success-foreground`. Sheet/dialog/toast: `bg-card`, `rounded-2xl` on dialog, plum close-button focus ring; toast action renders as an outline pill.
- [ ] **Step 4: Run** `npx vitest run tests/ui-variants.test.ts` and `npx tsc --noEmit` — PASS / 0 errors.
- [ ] **Step 5: Commit** `feat(web): restyle UI primitives, keep admin look via admin: variant`.

### Task 4: Navigation from the category tree

**Files:**
- Create: `lib/navigation.ts`, `tests/navigation.test.ts`

**Interfaces:**
- Produces: `interface NavItem { name: string; href: string; submenu?: { name: string; href: string }[] }`; `buildNavigation(tree: CategoryNode[]): NavItem[]`.

Rules: each top-level category in tree order → a parent with exactly one child is replaced by that child (`Apparel > Abayas` → `Abayas /shop/abayas`); more than one child → item with submenu `[All <name>, ...children]`; none → plain item. Then `Bridal → /shop/bridal-sets` if any node has slug `bridal-sets`. Then always `New in → /shop?sort=newest`. No "Home" item (the logo links home).

- [ ] **Step 1: Test** with the live tree shape (`jewellery` with 6 children incl. `bridal-sets`; `apparel` with `abayas`):

```ts
expect(buildNavigation(tree).map(i => i.name)).toEqual(['Jewellery','Abayas','Bridal','New in']);
expect(nav[0].submenu?.[0]).toEqual({ name: 'All Jewellery', href: '/shop/jewellery' });
expect(nav.find(i => i.name === 'New in')?.href).toBe('/shop?sort=newest');
// a future top-level "Men" with no children
expect(buildNavigation([...tree, men]).map(i => i.name)).toEqual(['Jewellery','Abayas','Men','Bridal','New in']);
// no bridal-sets anywhere
expect(buildNavigation([apparel]).map(i => i.name)).toEqual(['Abayas','New in']);
expect(buildNavigation([]).map(i => i.name)).toEqual(['New in']);
```

- [ ] **Step 2: Run** `npx vitest run tests/navigation.test.ts` — FAIL.
- [ ] **Step 3: Implement** `buildNavigation`.
- [ ] **Step 4: Run** — PASS.
- [ ] **Step 5: Commit** `feat(web): nav built from category tree (Abayas, Jewellery, Bridal, New in)`.

Note for the owner: order follows category order in the admin; to show Abayas first, move Apparel above Jewellery there (data change, no deploy).

### Task 5: Header, footer, logo, icons

**Files:**
- Create: `components/layout/brand-logo.tsx`, `app/icon.png` (512), `app/apple-icon.png` (180)
- Modify: `components/layout/header.tsx`, `components/layout/footer.tsx`, `public/apple-touch-icon.png`, `public/apple-touch-icon-precomposed.png`, `public/manifest.json`, `app/layout.tsx` (drop `icons`, the file convention adds them)
- Delete: `app/icon.svg`, `app/apple-icon.svg` (397 KB embedded rasters of the circle badge)

**Interfaces:**
- Consumes: `buildNavigation` (Task 4), `SHIPPING_PROMISE` (Task 2).
- Produces: `BrandLogo({ className?: string }): JSX.Element` — `next/image` of `/images/logo-square.png` 44 px (<sm) / 52 px, `rounded-lg`, not circle-cropped, on its cream tile, plus `MODEST UMMAH` in `font-heading font-semibold tracking-[0.12em]` (smaller on phones, never hidden).

- [ ] **Step 1: Header**: announcement bar `bg-primary text-primary-foreground` with `SHIPPING_PROMISE`; row: menu button (phones), `BrandLogo`, centred nav (desktop, submenu opens on hover and on keyboard focus/Enter, `aria-expanded`), right: search, theme toggle, account, wishlist, bag with count badge (`bg-primary`). All icon buttons 44×44. Remove `bg-[#141414]`, `bg-[#B3261E]`, `text-sage-500`. Mobile menu uses the same `NavItem[]`; mobile menu top offset computed from header height, not a hardcoded `calc(2rem+4rem)`.
- [ ] **Step 2: Footer**: `bg-secondary` band, logo, short line about the store, columns Shop (from nav), Help (shipping, returns, FAQ, contact), Legal (privacy, terms); payment icons kept; no legacy classes.
- [ ] **Step 3: Icons**: `sips -z 512 512 public/images/logo-square.png --out app/icon.png`, `sips -z 180 180 ... --out app/apple-icon.png` and the two `public/apple-touch-icon*.png`. `manifest.json`: `theme_color #5A2346`, `background_color #FCF8F6`, icons → the new PNGs. Leave `favicon.ico` unless Pillow is available to regenerate it from the square.
- [ ] **Step 4: Check** `npx tsc --noEmit`, `npx eslint components/layout lib/navigation.ts` — 0 errors. Visual check deferred to Task 12.
- [ ] **Step 5: Commit** `feat(web): new header, footer, legible square logo and icons`.

### Task 6: Home page

**Files:**
- Modify: `app/page.tsx`, `components/home/hero.tsx`, `featured-collections.tsx`, `new-arrivals.tsx`, `featured-products.tsx`, `features.tsx`, `newsletter.tsx`
- Delete: `components/home/testimonials.tsx` (duplicates `features.tsx` promise; spec allows removal)
- Create: `public/images/hero/abaya.jpg`, `public/images/hero/sapphire-set.jpg` (copied from the mockup `files/`), `tests/home-hero.test.tsx`

**Interfaces:**
- Consumes: `SHIPPING_PROMISE`, `FREE_SHIPPING_THRESHOLD`, `RETURN_WINDOW_DAYS`.
- Produces: `Hero(): JSX.Element` — a server component, no framer-motion.

- [ ] **Step 1: Test** `tests/home-hero.test.tsx` (`renderToStaticMarkup(<Hero />)`, mock `next/image` to a plain `<img>` if it needs config):

```ts
expect(html).toContain('New season');
expect(html).toContain('Modest pieces, made to be noticed');
expect(html).toContain('Abayas and statement jewellery for the modern Muslim woman.');
expect(html).toMatch(/href="\/shop\/abayas"[^>]*>[^<]*Shop abayas/);
expect(html).toContain('href="/shop/jewellery"');
expect(html).toContain('Free shipping over $75');
expect(html).toContain('30-day returns');
expect(html).toContain('Secure checkout');
expect(html).not.toMatch(/thobe|hijab/i);
expect(html).not.toContain('bg-gradient');
```

- [ ] **Step 2: Run** `npx vitest run tests/home-hero.test.tsx` — FAIL.
- [ ] **Step 3: Implement** hero per spec: `bg-secondary` band; two columns ≥md (copy left, two photos right, `rounded-2xl`, `priority` on the first image, `sizes` set), stacked on phones; eyebrow small caps plum; serif H1; one `Button size="lg"` "Shop abayas →" (full width on phones); one text link "Browse jewellery"; three trust points with check icons in `text-muted-foreground`. Page order: Hero, collections, new arrivals, featured, features (promise/trust), newsletter. Remove staggered `whileInView` animations from home sections; collections tiles `rounded-2xl` with name in serif; section titles serif with a "View all →" text link in `text-primary`. Features copy uses the constants.
- [ ] **Step 4: Run** test — PASS; `npx tsc --noEmit` — 0 errors.
- [ ] **Step 5: Commit** `feat(web): new home hero and calmer home sections`.

### Task 7: Shop and category listing, product card

**Files:**
- Modify: `app/shop/page.tsx`, `app/shop/[category]/page.tsx`, `components/shop/shop-content.tsx`, `shop-filters.tsx`, `category-pills.tsx`, `shop-sort-select.tsx`, `components/product/product-card.tsx`, `product-card-skeleton.tsx`

**Interfaces:**
- Consumes: `buttonVariants`, `badgeVariants` (Task 3).

- [ ] **Step 1: Implement**: page title serif with product count (real), category pills as outline pills with active = `bg-primary text-primary-foreground`; filters on phones in a `Sheet`; product card: image 4:5 `rounded-xl`, name (serif, 2-line clamp), price DM Sans bold, compare-at struck in `text-muted-foreground`, sale badge `variant="sale"`, "Add to bag" as `variant="outline"` full-width pill (secondary on a listing; the page has no filled CTA competing). Remove all hex and legacy classes (13 in filters, 6 hex in card). Toast on add: "Added to bag" with `ToastAction` "View bag" → `openCart()`.
- [ ] **Step 2: Check** `npx tsc --noEmit`, `npx eslint components/shop components/product app/shop` — 0 errors.
- [ ] **Step 3: Commit** `feat(web): restyle shop listing and product card`.

### Task 8: Product page with sticky add-to-bag on phones

**Files:**
- Modify: `app/product/[slug]/page.tsx`, `components/product/product-info.tsx`, `product-gallery.tsx`, `product-recommendations.tsx`
- Create: `components/product/sticky-add-to-bag.tsx`, `tests/sticky-add-to-bag.test.tsx`

**Interfaces:**
- Produces: `StickyAddToBag({ visible, price, label, disabled, onAdd }: { visible: boolean; price: string; label: string; disabled: boolean; onAdd: () => void })` — presentational; `useInViewport(ref: RefObject<Element | null>): boolean` in the same file (IntersectionObserver, `true` before mount so nothing flashes).

- [ ] **Step 1: Test** `tests/sticky-add-to-bag.test.tsx` (static markup):

```ts
const on = render({ visible: true, price: '$55.00', label: 'Add to bag', disabled: false });
expect(on).toContain('md:hidden');           // phones only
expect(on).toContain('Add to bag');
expect(on).toContain('$55.00');
expect(on).toContain('env(safe-area-inset-bottom)');
expect(render({ ...props, visible: false })).toContain('translate-y-full'); // off-screen, not unmounted
expect(render({ ...props, visible: false })).toContain('aria-hidden="true"');
expect(render({ ...props, disabled: true, label: 'Sold out' })).toContain('disabled=""');
```

- [ ] **Step 2: Run** `npx vitest run tests/sticky-add-to-bag.test.tsx` — FAIL.
- [ ] **Step 3: Implement** the component; in `product-info.tsx`: one primary `Button size="lg"` "Add to bag" (full width), "Buy it now" becomes `variant="outline"` (same handler), wishlist becomes a ghost icon button with `aria-pressed`; trust row from constants (`Free shipping over $75`, `30-day returns`, `Secure checkout`); remove the 14 hex classes; sticky bar shown when the main button is out of view (`visible = !useInViewport(mainButtonRef)`); product page gets `pb-24 md:pb-0` so the bar never covers the footer. Add-to-bag toast as in Task 7. Gallery: `rounded-2xl`, thumbnails 44 px min.
- [ ] **Step 4: Run** test — PASS; `npx tsc --noEmit` — 0 errors.
- [ ] **Step 5: Commit** `feat(web): product page hierarchy and sticky add-to-bag on phones`.

### Task 9: Bag (page and drawer)

**Files:**
- Modify: `app/cart/page.tsx`, `components/cart/cart-page-content.tsx`, `components/cart/cart-drawer.tsx`, `e2e/purchase.spec.ts` (selector text only)

**Interfaces:**
- Consumes: `FREE_SHIPPING_THRESHOLD` (replaces the local `75`), `StickyAddToBag` pattern (not the component).

- [ ] **Step 1: Implement**: free-shipping progress bar in `bg-highlight` on `bg-secondary`; summary card; primary CTA "Go to checkout" (`Button size="lg"`, link to `/checkout`) — sticky bottom bar with total on phones (`md:hidden`, safe-area padding, page `pb-28 md:pb-0`), in the summary card on desktop; drawer footer: subtotal, "Go to checkout" primary, "View bag" outline. Remove 10 hex classes. Shipping estimate math unchanged except the constant. Update `e2e/purchase.spec.ts:98` to `getByRole('link', { name: 'Go to checkout', exact: true })`.
- [ ] **Step 2: Check** `npx tsc --noEmit`; `npx vitest run tests/cart-store.test.ts` — PASS.
- [ ] **Step 3: Commit** `feat(web): bag page and drawer, sticky checkout on phones`.

### Task 10: Checkout and success (layout only)

**Files:**
- Modify: `app/checkout/page.tsx`, `components/checkout/checkout-form.tsx` (class names and labels only), `app/checkout/success/page.tsx`, `e2e/purchase.spec.ts`
- Test: `tests/checkout-success.test.tsx` (must keep passing unchanged)

- [ ] **Step 1: Implement**: two-column ≥lg (form left, order summary right `lg:sticky`), step headers serif, inputs from Task 3, legacy classes removed (10). Labels: "Proceed to Shipping Method" → "Choose shipping", "Continue to Payment" → "Go to payment", "Pay Now" → `Pay ${formatPrice(<the total already in scope>)}` only if that total is already in scope of the button without new state or props; otherwise keep "Pay now". No handler, state, effect, fetch or Stripe prop changes: `git diff components/checkout/checkout-form.tsx` must show only `className`, JSX text and wrapper `div`s. Success page: same headings ("Order Confirmed", "Payment Processing", "Payment Failed"), new tokens. Update the three e2e selectors.
- [ ] **Step 2: Run** `npx vitest run tests/checkout-success.test.tsx tests/pricing.test.ts tests/stripe-webhook.test.ts` — PASS.
- [ ] **Step 3: Commit** `style(web): checkout and success layout`.

### Task 11: Re-token every other customer page, drop old palettes

**Files:**
- Modify: every non-admin file still using legacy classes or hex (from the survey: `app/account/**`, `app/about`, `app/contact`, `app/faq`, `app/privacy`, `app/terms`, `app/shipping`, `app/returns`, `app/not-found.tsx`, `app/loading.tsx`, `app/error.tsx`, `components/auth/*`, `components/contact/contact-form.tsx`), `app/globals.css`
- Create: `tests/legacy-palette.test.ts`

- [ ] **Step 1: Test** `tests/legacy-palette.test.ts`: walk `app/` and `components/` `.tsx` files, skip paths containing `/admin`; split each file into class-like tokens on whitespace/quotes/backticks; flag a token that does not start with `admin:` and matches `/(^|:)(bg|text|border|ring|from|to|via|fill|stroke|outline|divide|shadow|placeholder|decoration)-(sage|rose|mocha|gold|navy|deal|backdrop|ink|hairline|brand-gold|brand-charcoal|brand-cream)(-|\/|$)/` or `/\[#[0-9a-fA-F]{3,8}\]/` or is one of `btn-primary btn-secondary link-hover card-hover`. Expect the flagged list to equal `[]` (print file:token on failure).
- [ ] **Step 2: Run** `npx vitest run tests/legacy-palette.test.ts` — FAIL listing the remaining files.
- [ ] **Step 3: Implement**: map mechanically (sage/navy text → `text-primary` or `text-foreground`; sage/rose tints → `bg-secondary`; gold/deal badges → `Badge variant="success"` or `bg-highlight` fills with dark text; white-on-navy panels → `bg-primary text-primary-foreground`). Then delete from `globals.css` the `deal*`, `backdrop*`, `ink*`, `hairline*`, `brand-*` tokens and the `.btn-primary`, `.btn-secondary`, `.link-hover`, `.card-hover` classes; keep sage/rose/mocha/gold/navy scales (admin uses them).
- [ ] **Step 4: Run** `npx vitest run` (whole suite) — all PASS; `npx tsc --noEmit`; `npx eslint .` — 0 errors.
- [ ] **Step 5: Commit** `style(web): re-token remaining customer pages, drop unused palettes`.

### Task 12: Web visual and accessibility verification

Needs a running app with catalogue data. Local `next dev` needs a `DATABASE_URL`; the only safe one is staging Neon (wakes its compute briefly; read-only browsing plus one bag). **Ask the owner** before pointing local dev at staging; if declined, run this task on staging after Task 17.

- [ ] **Step 1:** Screenshot with Playwright MCP at 390, 768, 1440 px, light and dark: `/`, `/shop`, `/shop/jewellery`, `/product/sapphire-v-necklace-set-maang-tikka`, `/cart` (one item), `/checkout` (to the payment step, no payment), `/auth/login`, `/account` (signed out redirect ok), `/admin/login` (compare with production `/admin/login`: must match).
- [ ] **Step 2:** Compare with mockup option C; fix and re-shoot. Check Review Focus items 1, 2, 3, 5.
- [ ] **Step 3:** Keyboard pass: tab through header, nav submenu, product page, bag; focus ring visible everywhere.
- [ ] **Step 4:** Lighthouse (mobile) on `/` and a product page, compared with production numbers; no drop in performance or accessibility.
- [ ] **Step 5: Commit** fixes `fix(web): visual review fixes`.

---

## Mobile (`mobile/`)

### Task 13: Fonts, palette, theme

**Files:**
- Create: `mobile/assets/fonts/CormorantGaramond-Variable.ttf`, `mobile/assets/fonts/DMSans-Variable.ttf`, `mobile/assets/fonts/OFL-CormorantGaramond.txt`, `mobile/assets/fonts/OFL-DMSans.txt` (from `github.com/google/fonts` `ofl/cormorantgaramond/CormorantGaramond[wght].ttf` and `ofl/dmsans/DMSans[opsz,wght].ttf`), `mobile/test/theme_test.dart`
- Modify: `mobile/pubspec.yaml` (fonts), `mobile/lib/core/theme/palette.dart`, `mobile/lib/core/theme/app_theme.dart`
- Delete: `PlayfairDisplay-Variable.ttf`, `Inter-Variable.ttf`

**Interfaces:**
- Produces: `Brand` constants `plum 0xFF5A2346`, `plumPressed 0xFF4A1C3A`, `roseGold 0xFFC98B6B`, `roseGoldDeep 0xFFA86E50`, `page 0xFFFCF8F6`, `raised 0xFFF4E9EC`, `surface 0xFFFFFFFF`, `ink 0xFF22161D`, `inkMuted 0xFF5A4852`, `hairline 0x1A22161D`, `error 0xFFB3261E`, `success 0xFF2F6B4F`, and dark `pageDark 0xFF1A1116`, `surfaceDark 0xFF221720`, `raisedDark 0xFF2A1C24`, `inkDark 0xFFF6EBEF`, `inkMutedDark 0xFFCDB7C2`, `primaryDark 0xFFE2B39A`, `hairlineDark 0x1FF6EBEF`, `errorDark 0xFFF2B8B5`, `successDark 0xFF8FD1AE`. Remove `gold`, `charcoal`, `cream`, `paperDark`, `sale`, `deal*`, `backdrop*` (update the 6 files that use them in Tasks 13–15). `AppText` keeps its names (`display`, `heading`, `productName`, `body`, `bodySmall`, `price`, `overline`, `button`); serif styles use family `CormorantGaramond`, sans `DMSans`; every style sets both `fontWeight` and `fontVariations: [FontVariation.weight(<same>)]` (variable fonts do not map `fontWeight` to `wght` on every platform).

- [ ] **Step 1: Test** `mobile/test/theme_test.dart` (pure, no network):

```dart
expect(AppTheme.light().colorScheme.primary, Brand.plum);
expect(AppTheme.light().colorScheme.onPrimary, Colors.white);
expect(AppTheme.dark().colorScheme.primary, Brand.primaryDark);
expect(AppTheme.dark().colorScheme.onPrimary, Brand.ink);
expect(AppText.display.fontFamily, 'CormorantGaramond');
expect(AppText.display.fontVariations, contains(const FontVariation('wght', 500)));
expect(AppText.heading.fontVariations, contains(const FontVariation('wght', 600)));
expect(AppText.button.fontFamily, 'DMSans');
expect(AppText.price.fontWeight, FontWeight.w700);
final shape = AppTheme.light().filledButtonTheme.style!.shape!.resolve({});
expect(shape, isA<StadiumBorder>());
expect(AppTheme.light().filledButtonTheme.style!.minimumSize!.resolve({})!.height, greaterThanOrEqualTo(48));
double ratio(Color a, Color b) { final x = a.computeLuminance(), y = b.computeLuminance(); return (max(x, y) + .05) / (min(x, y) + .05); }
for (final t in [AppTheme.light(), AppTheme.dark()]) {
  expect(ratio(t.colorScheme.onPrimary, t.colorScheme.primary), greaterThanOrEqualTo(4.5));
  expect(ratio(t.colorScheme.onSurface, t.scaffoldBackgroundColor), greaterThanOrEqualTo(4.5));
  expect(ratio(t.textTheme.bodySmall!.color!, t.scaffoldBackgroundColor), greaterThanOrEqualTo(4.5));
}
```

- [ ] **Step 2: Run** `cd mobile && flutter test test/theme_test.dart` — FAIL.
- [ ] **Step 3: Implement**: download fonts (`curl -L` to `mobile/assets/fonts/`, verify with `file` that they are TrueType), pubspec families `CormorantGaramond`, `DMSans`; palette; theme: scheme primary plum / primaryDark, secondary roseGold, error error/errorDark, scaffold page/pageDark; filled button `StadiumBorder`, min height 52, `Brand.plum`; outlined button `StadiumBorder`, 1.5 px ink border; inputs `OutlineInputBorder(borderRadius: 14)`, focused border `roseGoldDeep` (light) / `roseGold` (dark); bottom nav selected = primary. `fontFamily: 'DMSans'`.
- [ ] **Step 4: Run** `flutter test test/theme_test.dart` — PASS; `flutter analyze` — 0 issues (fix renamed `Brand.*` refs).
- [ ] **Step 5: Commit** `feat(mobile): plum & rose gold palette, Cormorant + DM Sans, pill buttons`.

### Task 14: Shared widgets, shop, search, free-shipping constant

**Files:**
- Create: `mobile/lib/core/store_policy.dart`, `mobile/test/store_policy_test.dart`
- Modify: `mobile/lib/features/common/{product_card,surface_card,product_image,states,legal_links}.dart`, `mobile/lib/core/router/app_router.dart` (bottom nav styling only), `mobile/lib/features/shop/shop_screen.dart`, `mobile/lib/features/search/search_screen.dart`, `mobile/lib/features/product/product_screen.dart:649`

**Interfaces:**
- Produces: `const int kFreeShippingThreshold = 75; const int kReturnWindowDays = 30; const String kFreeShippingShort = 'Free over \$75';` (built from the int), `const String kShippingPromise = 'Free US shipping over \$75 · 30-day returns';`.

- [ ] **Step 1: Test** `store_policy_test.dart`: `expect(kFreeShippingShort, 'Free over \$75'); expect(kShippingPromise, 'Free US shipping over \$75 · 30-day returns');` plus a file scan: `expect(File('lib/features/product/product_screen.dart').readAsStringSync().contains('\\\$50'), isFalse);`
- [ ] **Step 2: Run** `flutter test test/store_policy_test.dart` — FAIL.
- [ ] **Step 3: Implement**: constants; `_MetaStrip` and `_PolicyCard` use them. Shop screen header: logo tile (`logo_square.png`, 40 px, rounded 8) + `MODEST UMMAH` in Cormorant letter-spaced (keep the text, tests find it); promise strip under the app bar using `kShippingPromise` on `Brand.raised`; category rail as pills (active = plum fill); product card: rounded 12 image, serif name 2 lines, bold price, sale badge plum; surface card uses `raised`/`surface`, no deal colours; states (empty/error) with one filled action. Bottom nav: labels unchanged (`SHOP`, `BAG`, `ACCOUNT`, …; tests find them).
- [ ] **Step 4: Run** `flutter test test/store_policy_test.dart test/theme_test.dart` — PASS; `flutter analyze` — 0 issues.
- [ ] **Step 5: Commit** `feat(mobile): shared widgets, shop and search restyle; $75 threshold fix`.

### Task 15: Product, bag, checkout screens

**Files:**
- Modify: `mobile/lib/features/product/product_screen.dart`, `mobile/lib/features/cart/cart_screen.dart`, `mobile/lib/features/checkout/checkout_screen.dart` (layout and labels only), tests that find changed labels (`grep -rn "'Checkout'\|Add to cart" mobile/test mobile/integration_test`)

- [ ] **Step 1: Implement**: product — "Add to bag" filled pill (primary), "Buy it now" outlined (same handlers); sticky buy bar (exists) restyled with price + "Add to bag"; snackbar "Added to bag" with action "View bag" → `context.go` to the bag route already used by the bottom nav. Bag — `_CheckoutBar` label "Go to checkout", shows subtotal and `kFreeShippingShort` progress line. Checkout — summary card on `raised`, plum CTA; label "Continue to payment" → "Go to payment"; no logic change (`git diff` of `checkout_screen.dart`: only widgets' style/text). Update finders `find.text('Checkout')` → `find.text('Go to checkout')` in the affected test files and `integration_test/review_recording.dart`.
- [ ] **Step 2: Read** each named test file for network calls, then run: `flutter test test/theme_test.dart test/store_policy_test.dart test/saved_and_cart_test.dart test/checkout_gate_test.dart test/orders_test.dart test/account_and_startup_test.dart test/auth_session_test.dart test/social_sign_in_test.dart test/live_test_guard_test.dart test/crash_reporting_test.dart` — all PASS. `flutter analyze` — 0 issues.
- [ ] **Step 3: Commit** `feat(mobile): product, bag and checkout screens on the new design`.

### Task 16: Mobile visual verification

- [ ] **Step 1:** Run on the iOS simulator and an Android emulator with `--dart-define=API_BASE_URL=https://staging.modestummah.com` (read-only browsing plus bag; no payment). Screenshots light and dark: shop, product, bag, checkout (to the payment sheet, not paying), search, account.
- [ ] **Step 2:** Fix and re-shoot. Commit `fix(mobile): visual review fixes`.
- [ ] **Step 3:** `integration_test/review_recording.dart` against staging: **ask the owner first** (it creates and deletes a throwaway staging account).

---

## Release (each step needs the owner's "go")

### Task 17: Staging

- [ ] **Step 1:** Full gate: `npx tsc --noEmit`, `npx eslint .`, `npx vitest run`, `cd mobile && flutter analyze` + the named test list from Task 15.
- [ ] **Step 2:** Prepare the exact staging build/deploy commands (GMKtec VM build with `NEXT_PUBLIC_APP_URL=https://staging.modestummah.com` and the staging test pk, tag `stg-<sha>`, compose backup, `up --pull never`, smoke checks, rollback to `stg-a89f48e`) from root `CLAUDE.md` and `docs/launch-illinois.md`; show them; wait for "go".
- [ ] **Step 3:** After deploy: give the owner https://staging.modestummah.com for phone and desktop review; run Task 12 there if it was deferred.

### Task 18: Android bundle (after owner approves staging)

- [ ] **Step 1:** Ask the owner: send the Phase 1 app to Play review now, or wait for Phase 2.
- [ ] **Step 2:** If now: bump `mobile/pubspec.yaml` to `1.0.1+5`, build AAB with `pk_live_` and API `https://modestummah.com` (same defines as build 4), output `/Volumes/Mac_main/Downloads_Ext/modestummah-android-1.0.1-5.aab`; give the path and the Play Console link (`https://play.google.com/console` → app → Production → Create new release). Owner uploads.

Phase 2 (remaining pages) gets its own plan after the owner signs off Phase 1 on staging.
