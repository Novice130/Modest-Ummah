# Google Play Console — Modest Ummah (Android)

Everything Play Console asks for, in the order it asks. Companion to
`APP_STORE.md` (iOS). Data safety answers come from the Android manifest and
the plugins in `pubspec.yaml`, not from memory.

Developer account: **At Tayyibun LLC** (organization, ID 6950142446707490917).
The store page shows "At Tayyibun LLC" as the developer. Organization accounts
do not need the 12-tester / 14-day closed test that new personal accounts need.

Package name: `com.modestummah.modest_ummah` (`android/app/build.gradle.kts`).
Permanent once a bundle is uploaded.
Version: `1.0.0` / versionCode `3` (`pubspec.yaml:4`).
Default language: English (United States) – en-US.
Free app (physical goods are sold through Stripe, not Google Play Billing, which
Play allows for physical goods).

Store assets: `/Volumes/Mac_main/Downloads_Ext/modestummah-play-assets/`
(made 2026-11-26 from `screenshots/icon-1024.png`, `public/og-image.png` and
`screenshots/69-*.png`; screenshots cropped to remove the iOS status bar and
home indicator so the ratio is under Play's 2:1 limit).

---

## 1. Create app

| Field | Value |
|---|---|
| App name | `Modest Ummah` |
| Default language | English (United States) – en-US |
| App or game | App |
| Free or paid | Free |
| Declarations | Developer Program Policies: yes. US export laws: yes. |

---

## 2. Main store listing

### App name (30)

```
Modest Ummah
```

### Short description (80)

```
CZ jewellery, bridal sets and modest wear. Shop, save and check out securely.
```
(77)

### Full description (4000)

```
Modest Ummah brings our cubic-zirconia jewellery and modest wear to your phone.

Every piece in the shop is here: necklace sets, bridal sets, bracelets, bangles and cuffs, rings, brooches, and abayas — photographed properly, priced clearly, and searchable in a second.

BROWSE
Shop by collection or search by name. Product pages show the full photo set, the description, and what is in stock right now.

SAVE
Tap the heart on anything you are not ready to buy. Your saved list stays on your device, no account needed.

BAG AND CHECKOUT
Add to your bag while signed out and it is still there later. When you are ready, checkout takes a shipping address and hands off to a secure payment sheet — card details go straight to our payment processor, Stripe, and never touch the app or our servers.

ORDERS
Sign in to see every order you have placed, with its status and contents.

YOUR ACCOUNT, YOUR CALL
Sign in with email and password or with Google. No tracking, no ad identifiers, no data sold to anyone. You can delete your account from inside the app at any time — Account → Delete my account.

Questions? modestummah.com/contact
```

### Graphics

| Asset | File | Spec |
|---|---|---|
| App icon | `app-icon-512.png` | 512×512 PNG |
| Feature graphic | `feature-graphic-1024x500.png` | 1024×500 PNG |
| Phone screenshots (6) | `flat/01-shop.jpg` … `flat/06-account.jpg` | 1320×2568 JPEG |

Screenshot order: shop, product, search, bag, checkout, account. Tablet
screenshots are optional; skip unless Play asks.

---

## 3. Store settings

| Field | Value |
|---|---|
| App category | Shopping |
| Tags | Shopping, Fashion, Jewelry (pick the closest Play offers) |
| Contact email | `support@modestummah.com` (owner: confirm this mailbox receives mail) |
| Phone | leave empty |
| Website | `https://modestummah.com` |

---

## 4. App content (Policy → App content)

### Privacy policy

`https://modestummah.com/privacy`

### App access

**All or some functionality is restricted.** Browsing, search, saved items and
the bag work signed out; checkout and order history need an account.

Instruction name: `Customer sign-in`

| Field | Value |
|---|---|
| Username | `appreview@modestummah.com` (customer account only; created 2026-12-02) |
| Password | see `vibe_modest/APP_REVIEW_ACCOUNT.local.md` (gitignored) |
| Other information | below |

```
Open the Account tab and sign in with email and password (not Google).
This is a normal customer account with no orders and no saved card.

Browsing, search, saved items and the bag work without signing in.

Payments are live and any card entered is really charged, so you do not need
to complete a purchase: the Stripe payment sheet can be closed without paying.

Account deletion: Account tab → "Delete my account" → confirm.
```

(Live-payments paragraph replaced the test-card one on 2026-12-03.)
learnnovice130@gmail.com is a Play Console admin user, not an app login; do not
give it to reviewers.

### Ads

No, the app does not contain ads.

### Content rating (IARC)

Email: `support@modestummah.com`. Category: **All other app types**
(shopping). Answer **No** to every content question: violence, fear, sexuality,
language, controlled substances, crude humour, gambling, user interaction or
content sharing, sharing location, digital purchases. The app sells physical
goods only. Expected result: Everyone / PEGI 3 / 3+.

### Target audience and content

Age groups: **18 and over** only. (Payments and accounts; keeps the app out of
the Families policy.) Appeal to children: No.

### News app

No.

### Health apps

None of the health features apply.

### Financial features

The app provides none of the listed financial features. (Card payments for the
store's own goods through Stripe are not a financial feature.)

### Government apps

No.

### Advertising ID

No. The app does not use the advertising ID and the manifest has no
`com.google.android.gms.permission.AD_ID`. Re-check the merged manifest of the
release bundle before answering.

### Data safety

Overview:

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | Yes |
| Is all user data encrypted in transit? | Yes (HTTPS only) |
| Account creation methods | Username and password; OAuth (Sign in with Google) |
| Delete account URL | `https://modestummah.com/privacy` ("Your rights" and "Data retention") |
| Can users request that some data is deleted without deleting the account? | Yes (by email, per the privacy policy) |

Data types. Every row: **Collected = Yes, Shared = No** (Stripe and Brevo are
service providers, which Play does not count as sharing), **not processed
ephemerally**.

| Play category → type | Required? | Purposes | Source |
|---|---|---|---|
| Personal info → Name | Required | App functionality, Account management | sign-up, Google sign-in, shipping address |
| Personal info → Email address | Required | App functionality, Account management, Developer communications | sign-in, order emails (Brevo) |
| Personal info → Address | Required | App functionality | checkout shipping address |
| Financial info → User payment info | Required | App functionality, Fraud prevention, security and compliance | Stripe payment sheet |
| Financial info → Purchase history | Required | App functionality | orders |
| App activity → App interactions | Required | Analytics, Fraud prevention, security and compliance | Stripe SDK telemetry |
| Device or other IDs | Required | Fraud prevention, security and compliance | Stripe SDK device signals |

Not collected: location, phone number, messages, photos and videos, audio,
files, calendar, contacts, web browsing, health, app info and performance.

The last two Stripe rows follow Stripe's mobile SDK privacy note, which says
the SDK collects device characteristics and interaction data for fraud
prevention and analytics
(https://support.stripe.com/questions/stripe-mobile-sdk-privacy-details).

**If a release is built with `--dart-define=SENTRY_DSN=...`**, add App info and
performance → Crash logs and Diagnostics (collected, not shared, required,
App functionality). Builds without a DSN send nothing to Sentry.

Follow-up: the privacy page only says to email support. A dedicated
`/delete-account` page naming Modest Ummah, the steps, what is deleted and what
is kept (orders, for accounting) would satisfy Play's deletion-URL rule more
clearly.

---

## 5. Build and upload (status 2026-12-02)

Play Console: developer account At Tayyibun LLC is reached as Google account
slot `u/3` in Chrome (admin.attayyibun@). App id `4972552530103068179`.

Done:
- Upload keystore: `~/keys/modestummah-upload.jks` (PKCS12, alias `upload`),
  passwords in `~/keys/modestummah-upload.PASSWORDS.txt` (mode 600; move to the
  password manager, back up the .jks there too, then delete the txt).
  `android/key.properties` points at it (gitignored).
  Upload key SHA-1 `57:41:A8:21:F1:3D:FB:E7:B2:E7:18:13:B6:96:DA:29:8E:B3:42:C9`.
- Release build fixed (commit `77bffe7`): R8 rule for Stripe push
  provisioning, lintVital off for release, cart SnackBar no longer persists.
- Bundle 1.0.0 (3), Stripe TEST key, API https://modestummah.com:
  `/Volumes/Mac_main/Downloads_Ext/modestummah-android-1.0.0-3.aab`.
- Store listing: text, icon, feature graphic, 6 phone screenshots in place.
- Data safety: all answers from section 4 entered and saved as draft (final
  save waits for Target audience).
- Internal testing: draft release created, tester list "Core testers" selected.
- Google Cloud project `modestummah` (Chrome slot `authuser=4`): new Android
  OAuth client "ModestApp Android (Play upload key)" with the upload SHA-1.
  The older client "ModestApp" holds the debug-key SHA-1.
- 2026-12-02: owner uploaded the .aab to a Production draft release (1.0.0 (3)).
  Play app-signing SHA-1 `D1:56:97:DE:9A:35:E7:38:72:0D:8B:3F:26:3D:34:5C:AA:16:BE:6D`;
  Google Cloud client "ModestApp Android (Play app signing)" created with it.
  Account is At Tayyibun LLC (organization): no 12-tester closed-test rule.
- 2026-12-02 later: Sign in details saved (username + instructions; owner to
  add the PASSWORD, row must read "Username / phone number, password,
  instructions"). Target audience 18+, Data safety, trader status (trader,
  Terms URL https://modestummah.com/terms), AI asset declaration (icon and
  feature graphic labelled AI; screenshots not) all saved. Production release
  3 (1.0.0): United States, release notes, no errors on preview, saved to
  Publishing overview. NOT sent for review: owner decided to wait for Stripe
  live. When live: rebuild with pk_live_ as versionCode 4, replace bundle in
  this release, remove the test-card sentence from Sign in details, then send.

Owner to do, in order:
1. Internal testing → draft release → upload the .aab above (72 MB; the
   browser tool cannot upload files over 10 MB). Accept Play App Signing.
2. App integrity → copy the Play app-signing SHA-1 → Google Cloud → create a
   third Android OAuth client with it (same package).
3. Google Cloud → Google Auth Platform → Branding (complete) → Audience →
   Publish app. It is in Testing with 0 test users, so Google sign-in fails for
   everyone (web and apps) until published.
4. App content → Sign in details: username `appreview@modestummah.com`, password
   from `APP_REVIEW_ACCOUNT.local.md`, instructions from section 4.
5. Then Target audience (18+), then the final Data safety Save.
6. Trader status (EU DSA): owner's decision; it publishes contact details.
7. Store listing → Review → AI asset declaration (owner knows how the
   logo/feature graphic were made) → Save.
8. Review and roll out the internal release; install from the tester link;
   test Google sign-in and a 4242 test-card order on a real phone.
9. Production: only after Stripe live. Rebuild with `pk_live_...` as
   versionCode 4, remove the test-card paragraph from App access, then send
   for review.

Open issue: twice, on emulators under heavy load, the release build showed
"Could not load the shop / Something went wrong" on launch while debug worked.
Not reproduced in 7 instrumented launches afterwards. Watch for it on real
devices.
- 2026-12-02 (evening): review account switched to `appreview@modestummah.com`,
  a new customer row in prod `users` (bcrypt 12, verified). Password in
  `vibe_modest/APP_REVIEW_ACCOUNT.local.md` ("USE THIS ONE" section). Play
  Sign in details username updated and saved; owner adds the password. Old
  customer row `admin@` kept: it has 1 order.
- 2026-12-03: owner entered the `appreview@` password in Play Sign in details
  (row now "Username / phone number, password, instructions", saved, not sent)
  and in App Store Connect (verified via API to match the local file). iOS
  App Review notes for the Guideline 2.1 reply saved via API; copy in
  `vibe_modest/APP_REVIEW_NOTES.local.md`. Still needed for iOS: device screen
  recording link in the notes' first line, then Update Review / Resubmit.
- 2026-12-03: Stripe live on prod. Bundle 1.0.0 (4) built with `pk_live_`
  (API https://modestummah.com, upload key SHA-1 `57:41:...:42:C9`):
  `/Volumes/Mac_main/Downloads_Ext/modestummah-android-1.0.0-4.aab`. Sign in
  details: test-card paragraph replaced with the live-payments text above,
  saved, not sent. Owner: Production release 3 -> replace the 1.0.0 (3) bundle
  with 1.0.0 (4) (72 MB, too large for browser automation), then send for
  review from Publishing overview.
- 2026-12-06: Google sign-in moved to a new Google Cloud project
  `modest-ummah` (consent screen In production). Web client
  `442157513992-ln45hj8rrkmbgukva2ok7r4ah1t96q5g` is the app's
  `serverClientId`. The Android OAuth clients could NOT be created there yet:
  package + SHA-1 are still registered in the old project `modestummah`
  (488492087162, Chrome slot authuser=4: "ModestApp Android (Play app
  signing)", "ModestApp Android (Play upload key)", "ModestApp" Android).
  After those are deleted, create in `modest-ummah`: Android client with the
  Play app-signing SHA-1 `D1:56:...:BE:6D` and one with the upload SHA-1
  `57:41:...:42:C9`. No rebuild needed. Until then Google sign-in fails on
  Android (email and Apple sign-in work).
  Bundle **1.0.1 (8)** (pk_live `...UflKPh3b`, new Google client, upload key):
  `/Volumes/Mac_main/Downloads_Ext/modestummah-android-1.0.1-8.aab`. Owner
  uploads it in Production release 3 instead of 5/7, then sends for review.
- 2026-12-06 (later): owner said yes; the 3 old Android clients in project
  `modestummah` were deleted (restorable until ~2027-01-05). Created in
  `modest-ummah`: "Modest Ummah Android (Play app signing)"
  `442157513992-hplertu1gbfc10gk7cff39l4pfr0em4b` (SHA-1 D1:56...BE:6D) and
  "Modest Ummah Android (upload key)"
  `442157513992-cde5tkpdblo4agr43tlunr5013rospru` (SHA-1 57:41...42:C9).
  Google says changes can take 5 min to a few hours. Android Google sign-in
  should then work with bundle 1.0.1 (8); not yet tested on a device.
