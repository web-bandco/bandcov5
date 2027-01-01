<!--
  Handoff file for Claude Code in VSCode.
  Part 1 = facts, decisions and progress (keep this part up to date).
  Part 2 = the full guide, copied from the live document on 11 November 2026.
-->

# Part 1: Facts, decisions and progress

## How to use this file (for Claude Code)

1. Read `CLAUDE.md` first, then all of this file.
2. Do one phase at a time. Show a plan and wait for Harry's approval before you change files (plan mode).
3. After each step, tick it in "Progress" below and commit.
4. If a fact here is wrong, correct it here and tell Harry.

## Decisions (made by Harry, 9 to 11 November 2026)

| Topic | Decision |
| --- | --- |
| Method | Option B: a fresh Velocity 2.6.4 project on branch `upgrade/velocity-2.6`, then rebuild each page. |
| Velocity version | Now 2.12.1, on branch `upgrade/velocity-2.12` (Phase 5d). Before: 2.8.0 (Harry, 5 December 2026), and 2.7.4 (Harry, 26 November 2026). The 2.6.4 rebuild was upgraded in place with `npx create-velocity-astro@2.3.2 upgrade --ref v2.7.4`. The branch keeps the name `upgrade/velocity-2.6`, so the Cloudflare preview address stays the same. |
| Velocity files | Never edit Velocity-owned files (the `files.safe` list in `velocity-manifest.json`, and `.velocity.json` hashes). Put changes only in files that Velocity gives to the project. |
| Build | Fully static. No server adapter. No Astro Actions (`src/actions/` removed). |
| Contact form | Keep Web3Forms with hCaptcha. Do not use the Velocity `ContactForm` or `NewsletterForm`. |
| Analytics | GA4 only, no Tag Manager. Consent mode `strict` (nothing loads before "Accept"). Only 2 consent categories: `necessary`, `analytics`. Increase consent `version`. |
| Design | Look largely the same. Keep the current colour system (teal brand scale, tokens in `src/styles/themes/default.css` on `master`). WCAG AA or better. |
| Home page | Keep the rotating text carousel and its pause button. Add reduced-motion support. Less script. |
| Photography | Keep the lightbox behaviour (full-size view, next and previous, swipe, Esc). Build it on the Velocity `Dialog`. Rows use the Velocity `Carousel`. |
| Pages | Keep all current pages and URLs. |
| Shop | Keep Sanity. `bandco-shop/` (Sanity Studio) stays in the repository, unchanged. |
| Package manager | npm only. Harry uses Windows (main) and a Mac. |
| Domain | Live: `bandco.uk` (1 January 2027). `brightonandco.co.uk` redirects to it. Keep the old domain and its redirect permanently. |
| Writing style | Harry wants replies in ASD-STE100 (Simplified Technical English). |
| Logos | Vector SVG logos for B&Co, SHOP, GAME and MUSIC (Harry, 1 December 2026). The "B" is traced from the .pdn files. Circle gradients come from the .pdn files. The SHOP, GAME and MUSIC full logos have no prefix and one version for light and dark (3:1 or better on both). |

## Facts (checked 11 November 2026)

- `.velocity.json` on `master`: Velocity 1.0.0, made 2026-05-05. Target: Velocity 2.6.4 (the CLI gave 2.6.4 on 14 November 2026, not 2.6.2).
- `master` (v5.5.3a) already uses Astro 7.0.3, Tailwind 4.3 and ESLint 10.
- 48 of the 156 Velocity 1.0.0 files on `master` were changed by Harry. Do not copy these files across. Rebuild their effect in project-owned files.
- Cloudflare: Worker `bandcov5`, Workers Builds, automatic builds on. `master` runs `npx wrangler deploy`. Other branches run `npx wrangler versions upload`. Preview URLs are on. Build caching is on (both triggers). Build command `npm run build`, root `/`.
- Cloudflare build variables: `PUBLIC_CONSENT_ENABLED=true`, `PUBLIC_GA_MEASUREMENT_ID` (set), `PUBLIC_PRIVACY_POLICY_URL=/about/privacy`. No `PUBLIC_GTM_ID`. No `NODE_VERSION`.
- Tool versions in Cloudflare builds: Node 24.22.2 (from `.nvmrc`), npm 10.9.2, Wrangler 4.158.0.
- `wrangler.bandco.toml` (added by the handoff pull request) has the same settings as the old `wrangler.toml`, plus `preview_urls = true`. Velocity owns `wrangler.toml` and replaces it (name `velocity`, folder `./dist/client`), so the Cloudflare deploy commands must use `--config wrangler.bandco.toml`.
- Claude Code reaches Cloudflare through `.mcp.json` (server `https://mcp.cloudflare.com/mcp`), with `workers-scripts.write` and `workers-ci.write` scopes. Ask Harry before any write.
- Velocity 2.6 `astro.config.mjs` picks an adapter from `integrations/deploy-target.mjs`. On Cloudflare it sees `WORKERS_CI` and loads `@astrojs/cloudflare`. Remove the adapter and cache lines for a static build.
- URLs: `trailingSlash: 'never'` in `astro.config.mjs`, with the normal folder output (not `build.format: 'file'`, which makes the Velocity SEO code write `.html` canonical URLs). `html_handling = "drop-trailing-slash"` in `wrangler.bandco.toml` serves `about/index.html` at `/about` and redirects `/about/` to `/about`.
- Colours: light `--accent` is `#0B6B74` (not `#0E7C86`), so accent text passes 4.5:1 on every light surface. This replaces the old `--accent-strong` token. Buttons (`--primary`) and focus rings keep `#0E7C86`.
- Logo (updated 1 December 2026): all logos are true vectors. `src/assets/branding/` holds `logomark.svg`, `logomark-dark.svg`, `logo-full.svg`, `logo-full-dark.svg` (Velocity names, used by share images and `<Logo>`), plus `shop-mark.svg`, `game-mark.svg`, `music-mark.svg` and `shop-logo-full.svg`, `game-logo-full.svg`, `music-logo-full.svg`. The header, footer, CTA, About and Shop use `<Image>` of these SVGs. `public/favicon*.svg` and the app icons come from the same files. Source files and the generator script: OneDrive `B&Co Branding/NEW B&Co Logos/Source/`.
- Favicon: `public/favicon.svg` and `favicon-dark.svg` hold the 64px PNGs. A script in `SiteHeader.astro` changes the favicon with the theme toggle.
- Version in `package.json`: `preview-6.0.0` (not semver, but npm accepts it). The footer adds "v" only when the version starts with a number.
- Phase 2 (14 November 2026): the static build writes to `./dist`, which agrees with `wrangler.bandco.toml`. The trial passed with npm 10.9.2 `ci`, `WORKERS_CI` set, and a Wrangler 4.158.0 dry run.
- The Velocity `.gitignore` ignores `package-lock.json` and does not ignore `.wrangler/`. Do not edit it. `package-lock.json` is tracked with `git add -f` (necessary one time only). `.wrangler/` is in `.git/info/exclude` on Windows.
- `eslint .` also checks `bandco-shop/` with its own config. It passes only when `bandco-shop/node_modules` is installed.
- `npm run validate` fails at `check:agent` until the Privacy page exists (Phase 4), because the consent banner links to `/about/privacy`. Lint, type check, unit tests and build pass.
- A fresh install reports 27 known vulnerabilities (3 high). None reach visitors (static site, build-time packages only). Decision (14 November 2026): fix them in Phase 6 with option 1, because packages will change during the upgrade.
- A second language would make Velocity server-render the 404 page, which needs an adapter. No second language is planned.
- Wrangler is a dev dependency (`^4.162.0`, fixed by `package-lock.json`), so Cloudflare does not download a new version on each build.
- Policy pages: `src/components/policy/` holds `PolicyLayout.astro`, `PolicyCard.astro` and `clauses.ts` (`src/layouts/` and `src/lib/` are Velocity-owned). Sections are native `<details>` with the Velocity Accordion card style. The contents list wraps (no drag script). Decision to review after the page is done.
- Velocity floating cookie button (`#consent-reopener`) is hidden in `brand.css`. The footer link and the Privacy Policy button reopen the settings.
- Photos: `src/components/site/PhotoCarousel.astro` (Velocity Carousel; each photo opens the lightbox) and `PhotoLightbox.astro` (native `<dialog>`, CSS scroll snap, one short script). Use them for Photography and Shop too. Not included, for later: swipe down to close (option B, 14 November 2026), and loop from the last photo to the first (Velocity Carousel stops at the ends).
- Blog: `src/views/BlogIndexView.astro` (centred hero, Featured, All posts, SiteCta). Copy in `blog` keys in `src/i18n/translations/en.ts`. Option for later: a Version 5 / Version 6 filter on the blog index (Velocity ToggleGroup, native radio buttons, CSS only). Add it with the first Version 6 post.
- Contact: `src/components/site/ContactForm.astro` adds Web3Forms and hCaptcha to the CSP for the Contact page only (script-src and form-action). Without JavaScript the form still posts to Web3Forms (hCaptcha cannot load then, so Web3Forms may refuse it).
- Photography: helpers in `src/components/site/photos.ts` (`toGalleryImages`, `getHolidays`). To add a holiday: add the photos to `src/assets/images/holidays/<name>/` (resized by the image rule) and a file in `src/content/holidays/`. The page, the index card and the sitemap follow.
- Shop: `src/components/site/shop.ts` reads Sanity at build time with `fetch` (public dataset, no token). The `master` deploy hook rebuilds the site when Sanity changes. Option for site finalisation (Harry, 19 November 2026): change back to the Sanity packages (`@sanity/client`, `@sanity/image-url`). Shop red: `--shop-gradient` in `brand.css` (#E8004D to #E1273A, 4.6:1 with white text; the live #FF0055 gives 3.90:1 and #FF2E43 gives 3.67:1). Vinted and eBay logos: `StoreIcon.astro` (Simple Icons paths, like the Linktree logo). Card hover: the second photo fades in over 0.7 s after 0.15 s (no flicker), and does not change at all with reduced motion. Lightbox: every photo fills the same box whatever its resolution (small photos are enlarged); from md the box is the full window height; on a phone, photos use the full window width. The arrow and counter pill at the bottom, and the close button (dark background), may overlap the photo (Harry, 19 and 21 November 2026). The photo row in the lightbox is focusable (axe `scrollable-region-focusable`). When the lightbox opens, the lightbox itself gets focus, not the photo row; otherwise some phones show the row's focus ring as a white border (Harry, 26 November 2026). All carousels and lightboxes loop continuously (Harry, 21 November 2026): after the last item the row moves on to the first, with the buttons, the arrow keys and a swipe. One helper does this for all of them: `src/components/site/loop.ts`. The browser's native scroll snap moves the rows (smooth at the screen's full frame rate, with the phone's own fling). Hidden copies give about 15 slides of room at each end, and the row moves back to the real slides only when it rests, so fast swipes never pause. The lightbox makes its copies when it first opens. History (Harry, 27 to 29 November 2026): one copy at each end paused after fast swipes; Embla Carousel (as on V5) fixed the pause but felt less smooth, because it moves the row from JavaScript at 60 steps a second; so the site went back to native scrolling with more room. No package. `PhotoCarousel` has its own copy of the Velocity Carousel markup, because the Velocity Carousel stops at the ends.
- Home (Harry, 19 and 21 November 2026): `src/components/site/HomeCarousel.astro` is the rotating hero (CSS scroll snap, no timer: the 8-second progress bar animation moves to the next slide). It loops continuously: hidden copies of the last and first slides sit at each end, and on a copy the row jumps to the real slide. Controls as on V5: one pill in the bottom-right corner of the card; a phone shows only pause; from md the arrows open on hover or focus (option for later: always show all three). Rotation stops only with the pause button or keyboard focus (no hover pause; option for later: add it back). Reduced motion: no autoplay and no zoom until the visitor presses Play. Titles 36, 60 and 72 px; card 1024 px wide. Site Updates shows the 3 newest "Site Updates" posts and a link to the blog. The hero "SHOP" text uses `--shop-gradient-bright` (the live #FF0055 to #FF2E43, 3.59:1 over the dark hero, large text). Velocity 2.6 has no `text-accent-strong`; use `text-accent`. The Velocity `brand` Badge gives 4.42:1 in light mode; use the default Badge.
- Buttons: use `variant="brand"` for solid buttons. The Velocity default (`primary`) uses 90% opacity on hover, which gives 4.18:1 in light mode (below AA).
- Carousels and lightboxes (Harry, 24 November 2026): `src/components/site/loop.ts` loops with no visible jump. Snap is off while an arrow animation runs. To leave a copy, the row moves by all the slides at once (cannot be seen). Every quick press counts. Swipes are left to the browser until the scroll ends ('scrollend', or a 150 ms wait) and no finger is on the row. Touch, wheel or resize stops an arrow animation. Each swipe still stops on one full photo (Harry chose option A).
- `src/components/site/SiteCta.astro`: the shared "Explore more of Brighton and Co" band (Velocity CTA).
- Source photos are reduced to 2560px, JPEG quality 85, before they are added (About: 20.8 MB to 2.3 MB).
- External links: the old "Leaving B&Co" dialog is removed (14 November 2026). Links open in a new tab and say so to screen readers. It can be rebuilt later as a project-owned component.
- Privacy Policy v1.1.0 (14 November 2026): clause 4.3 now describes `strict` consent mode. Change the `updated` date in `src/config/policies.config.ts` to the go-live date when the upgrade is merged.
- Sanity: project `63lsf8co`, dataset `shop-dataset1`, fetched at build time. Not yet known: whether a Sanity webhook calls a Cloudflare deploy hook.

## Progress

### Before Phase 1
- [x] Merge the handoff pull request (this file, `CLAUDE.md`, `wrangler.bandco.toml`) into `master`.
- [x] In Cloudflare, set the deploy command to `npx wrangler deploy --config wrangler.bandco.toml`, and the other-branch command to `npx wrangler versions upload --config wrangler.bandco.toml`. Push a small change to `master`. Check that the live site still deploys. (14 Nov 2026: both commands changed. `master` rebuilt and deployed with the new command. Branch `upgrade/velocity-2.6` built a preview with the new command.)
- [x] Commit `.mcp.json` to `master`, if it is not committed yet.

### Phase 1: Prepare
- [x] Node 24 on Windows (v24.22.1). The upgrade is done on Windows only. The Mac steps are at the end of this list.
- [x] Worktree `../bandcov5-old` on `master` (detached)
- [x] Branch `upgrade/velocity-2.6`

### Phase 2: Fresh 2.6.4 project
- [x] Scaffold, copy, `npm install`
- [x] Static build: adapter and `src/actions/` removed. Newsletter band removed from `src/views/BlogIndexView.astro`.
- [x] `npm run build` and `npm run test` pass
- [x] Consent `mode: 'strict'` set early (from Phase 5)
- [x] First preview build works (14 Nov 2026, commit `438409b`)

### Phase 3: Brand
- [x] `src/styles/brand.css` and `theme.css`
- [x] Logo and favicons
- [x] `site.config.ts` and `nav.config.ts`
- [x] Site header and footer
- [x] `astro.config.mjs` URL settings (and `wrangler.bandco.toml` `html_handling`)
- [x] Preview checked on PC and phone (14 Nov 2026, commit `963d10a`)

### Phase 4: Pages (tick the "Must keep" items in the page-by-page review)
- [x] Policies: AI, Privacy, Terms (text identical to live, except Privacy clause 4.3, now v1.1.0)
- [x] 404 (random memoji, Go Back, old copy; 404 analytics event left for Phase 5)
- [x] About (Velocity Section, Faq and CTA; photo carousels with the new lightbox; Version 6 text)
- [x] Blog index and posts (Velocity BlogLayout, unchanged; 6 posts, same URLs; post headings changed from h1 to h2; 3 text fixes in the v5 launch post (2 spelling, 1 heading wording); share and article_scroll events left for Phase 5)
- [x] Contact (Web3Forms and hCaptcha in src/components/site/ContactForm.astro; status line, no React toast; botcheck spam trap; generate_lead event left for Phase 5)
- [x] Photography, holiday galleries, holiday gallery (holidays collection in src/config/collections.ts; PhotoCarousel, new CSS-only PhotoGallery and HolidayCard; no React; 39 photos resized 125 MB to 29 MB)
- [x] Shop and product pages (Sanity read with plain fetch, no packages; filters and sort with Velocity Sheet, Checkbox and Select and one short script; CSS-only product gallery; shop red darkened for AA; no React)
- [x] Home (rotating hero on CSS scroll snap with pause, previous and next; 3 quick-link cards; What is B&Co; 3 newest Site Updates; SiteCta; no React; 6 photos 19.5 MB to 4.2 MB)
- [x] Search page on (Velocity Pagefind page; Search in the footer Quick Links; the header search icon and Ctrl/⌘ + K open Pagefind's own search pop-up (Component UI, src/components/site/SiteSearch.astro: no package, loads on first use, site colours, full screen on a phone; Velocity has no search pop-up and its Dialog moves focus to the close button); result links without the end slash; controls and the CTA marked data-pagefind-ignore; English text in en.ts; 23 pages indexed, not Home, Blog list, Search or 404)
- [x] Preview checked on PC and phone: https://upgrade-velocity-2-6-bandcov5.hbemails.workers.dev (22 November 2026, commit `4b77c95`)

### Phase 5: Analytics, consent and security
- [x] GA4 strict consent, 2 categories, page-view check (consent.config.ts: version 2, Necessary and Analytics only, UK text; tested: no Google request before a choice or after "Decline", 1 page view per page after "Accept"; the footer "Cookie Preferences" link reopens the settings; the consent switches get their names in SiteFooter.astro, because Velocity's switch label has no text)
  - Events (src/components/site/track.ts, sent only with analytics consent): `generate_lead` (contact), `page_not_found` (404), `search` (a result opened from the pop-up or the Search page), `use_filter` (shop), `photo_lightbox_open`, `share` and `article_scroll` 25/50/75% (blog posts). Dropped: `site_navigation`, `ui_interaction`, `cta_click`, `click_vinted`, `click_ebay` (GA4 enhanced measurement records outbound clicks).
  - Preview builds keep the live GA4 ID (Harry's choice). Filter by host name in GA4.
- [x] CSP allows Google, Web3Forms and hCaptcha only where used (no change: Velocity adds the Google hosts on every page because GA4 is set; Web3Forms and hCaptcha only on Contact; no CSP errors after "Accept")
  - Note: every page allows `'wasm-unsafe-eval'` in script-src (WebAssembly only, for the Pagefind search pop-up in SiteSearch.astro). Keep it.
- [x] `_redirects` and `_headers` (old redirects copied; old security headers plus `Content-Security-Policy: frame-ancestors 'none'`, because a meta CSP cannot block framing; year-long cache for `/_astro/*` only, because no page loads `/fonts/` (the font there is for the share images at build time))
- [x] GA4 settings (Harry): enhanced measurement on, but "Site search" and "Page changes based on browser history events" off; Google signals and ads personalisation off; data retention 2 months; custom dimensions for the event parameters you want in reports
  - Data retention stays at 14 months (Harry, 5 December 2026). Privacy Policy clause 7.2 says 14 months, so it agrees. If the GA4 setting changes, change clause 7.2 too.
- [x] Preview checked on PC and phone: https://upgrade-velocity-2-6-bandcov5.hbemails.workers.dev (6 December 2026, commit `7bbc415`, with the Phase 6 check)

### Phase 5b: Velocity 2.7.4 (Harry, 26 November 2026)
- [x] Upgrade in place from 2.6.4 to 2.7.4 with the CLI (a dry run first). The CLI only replaced Velocity-owned files.
  - The CLI adds `src/actions/index.ts` again. Delete it (a static build fails with Actions). `.velocity.json` now lists it as "seeded", so later upgrades do not add it again after you delete it.
  - Git on Windows checks files out with CRLF line endings, so the CLI thinks that all Velocity files were edited and saves copies in `.velocity-backup/` (ignored by Git). Delete that folder after the checks.
  - The CLI does not update `velocity-manifest.json`. It was replaced with the exact 2.7.4 file from Velocity (the owned-files list did not change). Do the same after each upgrade.
  - The CLI added `@tailwindcss/typography` to `dependencies`. It is already in `devDependencies`, so the duplicate was removed.
  - 2.7 changes that the site uses: native mobile menu (inert page, Esc), theme toggle (follows the computer's setting; `color-scheme` follows the theme), Sheet (shop filters) animates out, Input/Textarea/Select show an error after the visitor leaves an invalid field (contact form), the message box grows with its text (`autoResize`, on by default), the red `destructive` colour now works and passes AA, `BlogPosting` structured data on posts, logo data uses `/favicon.svg`.
  - `src/components/site/track.ts` now sends with Velocity's `track()` (`src/lib/analytics.ts`, beacon transport) and keeps its own consent check. Velocity's `track()` does not check consent: in strict mode an event sent before "Accept" stays in dataLayer and goes to Google after a later "Accept".
  - Tested: `npm run validate` (89 unit tests, `check:agent` 0 warnings); npm 10.9.2 `ci` and build; axe on all 27 pages (desktop light, phone dark); no Google request before a choice; mobile menu, theme toggle, shop filters, contact field errors (light and dark), search pop-up, carousel and lightbox tests.
  - Not used (Harry, 26 November 2026): `data-track` click tracking (no consent check), consent `opt_out` mode (UK law needs opt-in).
  - Options for later (Harry, 26 November 2026): `speculation: 'prerender'` in `site.config.ts` (test as a separate step after go-live); `createProductSchema()` on shop product pages, only where the page shows the price.
- [x] Preview checked on PC and phone (6 December 2026, with the Phase 5 preview check above)

### Phase 5c: Velocity 2.8.0 (Harry, 5 December 2026)
- [x] Upgrade in place from 2.7.4 to 2.8.0 with the CLI (Harry ran the dry run and the upgrade, because the CLI needs an interactive terminal).
  - Same steps after the upgrade as for 2.7.4: `velocity-manifest.json` replaced with the exact 2.8.0 file; the CLI added `@astrojs/node`, `@astrojs/vercel`, `@astrojs/netlify` and a second `@tailwindcss/typography` to `dependencies` again, so they were removed. `src/actions/` was not added. No `.velocity-backup/` this time.
  - 2.8.0 changes: site hooks (`src/config/hooks.ts`, ours, empty, so Velocity works as it ships); blog posts for the RSS feed and share images come through `getPostSummaries()`; `netlify.toml` and `vercel.json` say `X-Frame-Options: SAMEORIGIN` (not used on Cloudflare). Our `public/_headers` keeps `X-Frame-Options: DENY` and `frame-ancestors 'none'`, because no page of this site shows another in a frame.
  - Tested: npm 10.9.2 `ci`; `npm run validate` (93 unit tests, `check:agent` 0 warnings); 92 E2E tests; axe on all 29 pages; no page wider than a phone; carousel, lightbox and consent tests. The RSS feed and all 28 share images are identical to the 2.7.4 preview, and the page HTML is the same apart from the random mobile menu id.

### Phase 5d: Velocity 2.12.1 and Astro 7.5.3 (Harry, December 2026)
- [x] Upgrade in place from 2.8.0 to 2.12.1 on Windows (19 December 2026, branch `upgrade/velocity-2.12`, site version 6.0.1).
- [x] Work continued on the Mac (24 December 2026). All 285 Velocity-owned files match 2.12.1.
- [x] `astro` 7.5.2 to 7.5.3 (bug fixes only). The share images, the page list and the sitemap are the same as with 7.5.2.
- [x] `bandco-shop/package-lock.json` repaired (Harry approved). `npm ci` failed, because the lockfile did not agree with `package.json`. Only small command-line packages changed. Sanity, React and ESLint keep their versions. The Studio builds.
- [x] Tested: `npm ci --dry-run` with npm 10.9.2 (site and Studio); lint, type check, 93 unit tests, build, `check:agent` (0 warnings); 92 E2E tests. The 28 skipped tests are for the component showcase and a second language. This site has neither.
- [x] All 29 pages compared with the live site (desktop light, phone dark). The text is the same, apart from the version number. Visible change: the breadcrumb arrows are smaller, so long breadcrumbs use fewer lines on a phone.
- [x] Theme switch (Harry, 25 December 2026): the whole page cross-fades as one picture, as on version 5 (0.3 s). Script in `SiteHeader.astro`, CSS in `brand.css`. The Velocity toggle still changes and stores the theme. With reduced motion, the theme changes immediately.
- [x] "Browse the Shop" button in `SiteCta.astro` (Harry, 25 December 2026): teal at rest, the shop gradient on hover, press and keyboard focus (`.shop-cta` in `brand.css`; white text 4.62:1). Tests for both: `tests/e2e/theme.spec.ts` (97 E2E tests in total).
- [x] Preview: theme switch and shop button checked (Harry, 25 December 2026)
- [x] Pull request #7 merged, live site checked (25 December 2026: 29 pages load, 404 and old redirects work, theme and button tests pass, no Google request before a choice, hCaptcha loads when a visitor starts to use the contact form). hCaptcha does not work on preview addresses.
  - `npm audit`: 6 findings (2 high), all from `svgo` in Astro. No fix without forced major versions. Astro uses `svgo` only for the optional SVG optimiser, which this site does not use. Left as it is. Check again when Astro updates `svgo`.
  - `astro preview` now runs in the background. Stop it with `npx astro preview stop`, or the next test can use the old server.
  - `eslint .` fails if the packages in `bandco-shop/node_modules` are old. Run `npm ci` in `bandco-shop/` after a pull that changes its lockfile.
  - Some packages ask for Node 24.16 or later. 24.11 gives warnings, but all checks pass.

### Phase 6: Test and go live
- [x] `npm run validate`, `npm run test:e2e`, `npm run check:agent` (3 December 2026: 89 unit tests, 92 E2E tests, 0 warnings; the 8 skipped E2E tests are for the component showcase and the language switcher, which this site does not have)
- [x] E2E on a static build: `playwright.config.ts` (Velocity-owned) starts `dist/server/entry.mjs`, which a static build does not have. Run `npx astro preview`, then `E2E_PORT=<its port> npx playwright test`. Replace `tests/e2e/forms.spec.ts` (it tests the Velocity Action forms, which this site does not use) with a Web3Forms test that stops the request before it is sent.
  - Done: `forms.spec.ts` intercepts the Web3Forms and hCaptcha hosts, so no request leaves the test browser. It tests the missing security check, success, a Web3Forms error, and the form without JavaScript.
  - `tests/e2e/site.ts` is Velocity-owned (an exception in the owned `tests/` folder) and adds a slash at the end of each address. This site has `trailingSlash: 'never'`, so `pages.spec.ts` removes that slash. Do not edit `site.ts`. If you restore it with Git on Windows, keep LF line endings, or `check:agent` reports it as edited.
- [x] Old and new sitemaps compared (5 December 2026: the same 25 URLs, and each loads on the preview. The old redirects, RSS, robots, manifest, app icons, share images and email images work. New: `/search`. The old tab icons `/bncofavicon-light.png` and `/bncofavicon-dark.png` now redirect to `/favicon.svg`. The old `/zoom-cursor.svg` has no redirect, because only the old site's CSS used it.)
- [x] Preview checked on Windows, Mac and a phone, light and dark (Harry, 6 December 2026, commit `7bbc415`)
- [x] Vulnerabilities (option 1): run `npm audit` again. Remove `@astrojs/node`, `@astrojs/vercel` and `@astrojs/netlify`. Add overrides `fflate ^0.7.5`, `minimatch ^11.0.1`, and `postcss-selector-parser ^6.1.5` scoped to `@tailwindcss/typography` only. Test with npm 10.9.2 `ci`, lint, tests and build. Compare `dist/_astro` and `dist/og` with the build before.
  - Done 5 December 2026. The audit had new findings since the plan, so the overrides are: `cross-spawn ^7.1.2`, `fflate ^0.7.5`, `minimatch ^11.0.10` (11.0.1 is now in the advisory range), and `postcss-selector-parser ^6.1.5` under `@tailwindcss/typography`. `wrangler` updated to 4.171.0 in its range (its `ws` is fixed), so `ws` needs no override.
  - Tested: npm 10.9.2 `ci`; `npm run validate` (0 errors, 89 unit tests, `check:agent` 0 warnings); 92 E2E tests; `wrangler deploy --dry-run`. All 682 files in `dist/_astro` and `dist/og` are the same as before.
  - Left: `astro` 7.4.5 (GHSA-r3h5-4585-7x3w). It is about the image endpoint in `@astrojs/node`, which this site does not have. The fix is `astro` 7.4.14 (Harry's choice).
  - Remove the overrides when the packages that use them move to fixed versions (`npm ls <package>`).
- [x] Pull request merged, live site checked (6 December 2026: PR #4 merged at 14:27 UTC, PR #5 with version 6.0.0 and Privacy Policy 1.2.0, tag `v6.0.0`. All 27 sitemap pages, `/search` and `www` give 200; a missing page gives 404; the old icon redirect works; axe on all 29 pages with no serious or critical problems (desktop light, phone dark); no Google request before a choice.)
  - Cloudflare adds 2 scripts on the live domain only. Web Analytics (automatic setup): its host `https://static.cloudflareinsights.com` is now in `script-src` in `astro.config.mjs`, and Privacy Policy 1.2.0 (clauses 2.5, 3.1.3, 4.4, 5.1.1, 7.3) describes it. Bot Fight Mode JavaScript Detections: an inline script that a `<meta>` CSP cannot allow. Its console error stays (Harry, 6 December 2026: keep Bot Fight Mode on).
  - Windows: Git for Windows sets `core.autocrlf=true`, so a branch switch wrote CRLF files and `check:agent` reported 199 edited files. This repo now has `core.autocrlf input` (local setting, not in Git).

### After the upgrade: Mac (last step)
- [x] Install Node 24 LTS. Check with `node -v`. (24.24.0 with nvm, 24 December 2026)
- [ ] Run `git switch master`, then `git pull`.
- [ ] Delete `node_modules`, then run `npm install`.
- [ ] Copy `.env` from Windows (Git does not hold it).
- [x] Add `.wrangler/` to `.git/info/exclude` (the Velocity `.gitignore` does not ignore it).
- [x] Run `npm run build`. It must pass.
- [ ] Optional: in Claude Code, run `/mcp` and authenticate `cloudflare`.

---

# Part 2: The guide

# bandcov5: Velocity 2.6 upgrade guide

Written 9 November 2026, updated 11 November 2026, for Harry. Live copy: https://claude.ai/artifact/NKEoJFtcHvzVot6nagrTQG

## Summary

Rebuild bandcov5 on a fresh Velocity 2.6.2 project (Option B), on a new branch in the same repository. Move each page across one at a time. Keep your brand colours, all pages and Web3Forms. Keep the site fully static on Cloudflare.

**Decisions made so far**

| Decision | Choice | Reason |
| --- | --- | --- |
| Upgrade method | Option B: fresh 2.6.2 project, rebuild pages | You never edit Velocity-owned files. Future upgrades become almost automatic. |
| Where | New branch `upgrade/velocity-2.6` in bandcov5 | Keeps history, Cloudflare setup and secrets. |
| Build type | Fully static, no adapter | No page needs a server. |
| Contact form | Keep Web3Forms | Fewer parts. Email delivery and spam protection included. |
| Design | Largely the same, current colour system | Accessibility, uniformity and simplicity. |
| Package manager | npm | You use npm on Windows and Mac. |

**Principles for every step**

1. **Do not edit Velocity-owned files.** Put your changes only in the files that Velocity gives to you (theme, site header and footer, views, pages, content, config).
2. **Less is more.** Remove each package, script and component that the site does not need.
3. **HTML and CSS first.** Use JavaScript only when HTML and CSS cannot do the job.
4. **Accessible by default.** Each page must pass the Velocity axe tests (WCAG 2 A and AA).
5. **One change at a time.** Commit after each page. Check the Cloudflare preview after each push.

**Phases**

1. Prepare (Node 24, Cloudflare previews, branch).
2. Make the fresh 2.6.2 project on the branch.
3. Move the brand (colours, fonts, logo, header, footer).
4. Move the pages, one at a time.
5. Analytics, consent and security (CSP).
6. Test, preview and go live.

The audits below give the reasons for each suggested change.

## Option A or Option B

Option B is the better choice for your site. Your view that Option A is "whack-a-mole" is correct. Our earlier report recommended Option A because it uses less effort at the start. Your priorities are simplicity, polish and few problems. For these priorities, Option B is better.

| Factor | Option A: upgrade in place | Option B: fresh 2.6.2, rebuild pages |
| --- | --- | --- |
| Start point | Your current files, with 48 conflicts and 6 replaced folders | A clean Velocity 2.6.2 project that builds and passes its tests |
| How you work | Merge old and new versions of each file by hand | Copy your content into clean, known structures |
| Velocity-owned files after the work | Many still changed by you | None changed by you |
| Next Velocity upgrade (2.7, 3.0) | Conflicts again | Almost automatic: the tool replaces only Velocity files |
| Old code that remains | Some (old scripts, `astro:page-load` code, unused packages) | Only what you choose to bring across |
| Chance to simplify | Low. You fix what breaks. | High. Each page is reviewed as you move it. |
| Risk | Hidden breaks in merged files | You can forget a feature or a URL. The checklists below prevent this. |
| Effort | Medium, but unpredictable | Medium to large, but predictable: one page at a time |
| Tests | Velocity tests can fail on old code | Velocity tests pass from day one. Each page must keep them green. |

**How Option B works in the same repository**

1. Make the branch `upgrade/velocity-2.6` from `master`.
2. Make a fresh 2.6.2 project with the CLI in a temporary folder. Copy it into the branch. The CLI writes a new `.velocity.json` with the correct file hashes for future upgrades.
3. Keep the old site open beside the new one. Use a Git worktree: `git worktree add --detach ../bandcov5-old master`. VSCode can open both folders. You copy from the old folder to the new one.
4. Keep `bandco-shop/` (Sanity Studio) as it is. It is separate and the upgrade does not affect it.
5. When all pages pass, merge the branch into `master` with a pull request.

**Two controls stop features and URLs from getting lost**

1. A **feature checklist** for each page (see the page-by-page review).
2. A **URL check**. Before you go live, compare the old and new `sitemap-index.xml`. Each old URL must exist, or must have a redirect in `public/_redirects`.

## Simplicity and efficiency audit

Velocity 2.6 is simpler or more efficient than bandcov5 in 12 of 16 areas. The largest gains are: one component system instead of three, less JavaScript on each page, smaller source images, and tests. "High" priority means: do it during the rebuild.

| Area | bandcov5 now | Velocity 2.6 | Suggestion | Reason | Priority |
| --- | --- | --- | --- | --- | --- |
| Component systems | Three overlap: Velocity Astro, Velocity React (`.tsx) copies, and shadcn with radix-ui and embla | One Astro set with 41 UI parts, including Carousel, Sheet, Popover, Dialog, Spinner | Use Velocity components only. Remove shadcn, radix-ui`, `embla-carousel-*` and `components.json` | One system to learn and maintain. Less JavaScript. Uniform look. | High |
| Unused code | 4 shadcn parts are not used (card, progress, skeleton, tabs) | Not applicable | Do not bring them across | Dead code | High |
| Page navigation | `<ClientRouter /> (about 5.7 KB JS on each page) and custom fade | Native browser view transitions and hover prefetch (about 1.2 KB) | Use the Velocity method. Put your fade in CSS (::view-transition-old/new`) | Less JS. Works with the security policy. | High |
| React islands | 7 islands: 4 image carousels, product gallery, shop grid, toast | React only where needed | Carousels: Velocity `Carousel` (CSS scroll snap, no React). Toast: the inline status message you already have. Keep React only for the shop filters, or rewrite them in a short script | Less JS to download and run | High |
| Icons | `lucide-react` and `react-icons (only for the Vinted and eBay icons) | All Lucide icons by name in Astro | Use the Velocity Icon`. Put the Vinted and eBay logos in 2 small SVG files | Removes a large package for 2 icons | High |
| Source images | 165 MB in `src/assets` (75 files). 21 files are more than 3 MB. The largest is 10.8 MB | Not applicable | Resize the originals to 2560 px on the long side, JPEG quality 85, before you add them | Faster builds and Git. Visitors see no difference, because Astro already makes small versions | High |
| Fonts | `@fontsource` CSS imports (Manrope, Outfit) | Astro Fonts API, same fonts, with preload and size-matched fallbacks | Use the Velocity method | Less layout shift when the page loads | High (automatic) |
| Global CSS | `global.css is 1,123 lines. 526 lines differ from Velocity | Brand goes in theme.css and your theme file | Put colours in your theme file. Put page styles next to the page. Do not edit global.css` | Upgrades stay automatic | High |
| Security | Headers in `public/_headers`, no CSP | Hash-based CSP on every page | Use the Velocity CSP. Allow only Google Analytics, Web3Forms and hCaptcha where they are used | Blocks injected scripts | High |
| Tests | None | 97 unit and 51 browser tests, with axe accessibility checks | Keep them green after each page | Finds broken pages before visitors do | High |
| Click tracking | 37 `data-analytics-nav` links and a global listener with old Universal Analytics fields | Not included | Use GA4 enhanced measurement (page views, outbound clicks, scrolls). Keep 2 or 3 custom events only | Less code. GA4 already records most of this | Medium |
| Site search | Pagefind is installed but not used | `/search` page, built automatically | Turn it on | Useful for blog, shop and photos at no running cost | Medium |
| Header and footer | Velocity files changed: Header 820 lines, Footer 807 lines | `SiteHeader` and `SiteFooter (yours) wrap the Velocity parts | Set links and options through props and nav.config.ts`. Make your own part in `src/components/site/` only if props cannot do it | Upgrades stay automatic | Medium |
| Social images | Own code with `og-pages.ts` and `@resvg/resvg-wasm` | A themed image for every page | Use the Velocity method with your brand colours. Remove your own copy if it gives the same result | Less code to maintain | Medium |
| Package manager files | `package-lock.json` and `pnpm-workspace.yaml` and a `pnpm` field | Velocity uses pnpm, but npm works | Use npm only. Remove the pnpm files | One method, fewer mistakes | Low |
| Dark-mode favicon | Script with a `MutationObserver` | Not included | Keep it. It follows the manual theme switch | Small and useful | Keep |

After these changes, you can remove these packages: `radix-ui`, `embla-carousel-react`, `embla-carousel-wheel-gestures`, `react-icons`, `tailwindcss-animate` and possibly `@resvg/resvg-wasm`. Keep the `@fontsource-variable` packages, because the Fonts API loads the fonts from them. Check each removal with a build.

## Page-by-page review

Keep all 14 pages and their URLs. Each page gets simpler in the rebuild. The "Must keep" column is the feature checklist: tick each item when the new page has it.

| Page (URL) | Features now | Must keep | Suggested changes | Reason |
| --- | --- | --- | --- | --- |
| Home (`/) | Rotating text carousel with pause button (454 lines of script), 3 quick-link cards with large photos, Site Updates, CTA | Welcome text, 3 quick links, Site Updates, CTA | Keep the rotating text (your decision). Move it to src/components/site/. Keep the pause button. Stop the rotation for visitors who ask for reduced motion. Remove the astro:page-load code and run the script once on load`. Build the quick links with the Velocity `FeatureGrid` or `Card`. Use `CtaBand` for the CTA | Same look. Less script, and it meets WCAG 2.2.2 (pause, stop, hide) |
| About (`/about) | Hero, memoji, hobby and cat images (React carousel), FAQ accordion, policy cards, AboutPage schema | All content, policy cards, schema | Images: Velocity Carousel`. FAQ: Velocity `Faq` block. Consider `Timeline` for the site history | No React. Uniform sections |
| AI policy, Privacy, Terms (`/about/ai`, `/about/privacy`, `/about/terms`) | `PolicyLayout, clause helpers, cookie-settings button | All text and clause numbers | Keep your PolicyLayout` and helpers. Update Privacy for the new analytics set-up (see the analytics audit) | Works well now. Legal text must stay accurate |
| Photography (`/photography) | Hero, 2 React carousels (recent photos, more cats) with a lightbox | All photos, link to holidays | Velocity Carousel` for the rows. Keep the lightbox with the same behaviour (full-size view, next and previous, swipe, Esc to close), but build it on the Velocity Dialog (native HTML dialog) with a short script | Removes embla and radix. The largest saving of JS on the site |
| Holiday galleries (`/photography/holidays) | Content collection of 4 holidays, image cards, breadcrumbs | Cards, breadcrumbs, collection | Keep the collection. Move its schema to src/config/collections.ts` | Upgrades leave that file alone |
| Holiday gallery (`/photography/holidays/[slug]`) | React masonry gallery | All photos | CSS columns masonry in Astro (no React) | Same look with no JS |
| Shop (`/shop) | Sanity data at build time, React grid with sort and filter (shadcn Select and Sheet) | Sort, filter, product cards | Keep one small island for sort and filter. Use native <select>` and the Velocity `Sheet` | Sort and filter need script. The rest does not |
| Product (`/shop/[slug]) | React gallery, Vinted and eBay links (react-icons), features list, breadcrumbs | All product data, links, breadcrumbs | Velocity Carousel` for images. 2 SVG logos. Velocity `Icon` | Removes `react-icons` |
| Blog (`/blog`, `/blog/[slug]`) | Custom index, `BlogLayout, share buttons | All posts and URLs, share buttons | Use the Velocity blog views (reading time, typography, related posts). Add extra fields with blogFields` | Velocity fixed date, reading time and image bugs |
| Contact (`/contact) | Web3Forms with hCaptcha, React toast, FAQ accordion, contact cards | Web3Forms, hCaptcha, FAQ | Keep the form. Show the result in the existing status line, not a React toast. FAQ with the Faq` block | Removes one React island |
| 404 | Random memoji | Random memoji | Move it to `src/views/NotFoundView.astro` | Upgrades leave that file alone |
| Search (`/search`) | Not present | New | Turn on the Velocity search page | Finds posts, photos and products |
| RSS, sitemap, robots, manifest, social images | Present | All | Use the Velocity versions. Keep your manifest | Same result, less code |

**Shop question:** When you add a product in Sanity, how does the live site get it? A static site gets new Sanity data only when it builds again. If you start each build by hand now, we can add a Sanity webhook that starts a Cloudflare build automatically.

## Analytics and consent audit

**Decision (11 Nov 2026): Option 2, GA4 only, loaded only after the visitor says yes.** You keep the detail of Google Analytics. Tag Manager is not used.

**Current live site (checked in Cloudflare on 11 Nov 2026).** `PUBLIC_CONSENT_ENABLED` is `true` and `PUBLIC_GA_MEASUREMENT_ID is set. Tag Manager is not set. Thus the cookie banner is on, and GA4 runs in consent_mode_v2` ("advanced"): the Google script loads before the visitor chooses, sets no analytics cookies, and sends cookieless pings. GA4 sets cookies only after "Accept". This is a medium risk under the ICO guidance, not a missing-consent problem. To remove the risk on the current site (optional, before the upgrade):

1. In `src/config/consent.config.ts`, set `mode: 'strict'`. Increase `version` to `2`.
2. Push to `master`. Check that no request goes to Google before you select "Accept".

For visitors who accepted, the code probably sends 2 page views on the first page of each visit (one from `gtag('config')` and one from the `astro:page-load` listener). Velocity 2.6 does not have this listener, so the rebuild fixes it.

This audit is technical advice, not legal advice. It uses the ICO guidance on storage and access technologies (revised 29 April 2026) and the PECR changes from the Data (Use and Access) Act 2025, in force from 5 February 2026.

**What bandcov5 does now**

| Finding | Effect | Severity |
| --- | --- | --- |
| When both `PUBLIC_GA_MEASUREMENT_ID` and `PUBLIC_GTM_ID` are set, the code loads **only Tag Manager**. GA4 runs only if a GA4 tag is set up inside the Tag Manager container | If the container has no GA4 tag, you collect no data. If it has one, Tag Manager adds an extra script for one tag | High: check this |
| Consent mode is `consent_mode_v2` ("advanced"). Google scripts load before the visitor chooses, and send cookieless pings | The ICO guidance covers tracking that reads from or sends from the device, not only cookies. Pings before consent are a risk under PECR | High |
| The banner runs only if `PUBLIC_CONSENT_ENABLED` is `true` in Cloudflare | If this variable is not set, analytics loads with **no banner and no consent** | High: check this |
| The banner asks about Marketing and Preferences. The site has no adverts and no preference cookies | Visitors get choices that do nothing. More code and text | Medium |
| GA4-only path: `gtag('config')` runs on load, and again on `astro:page-load`, which also fires on the first load | Probably 2 page views for each first visit | Medium |
| 37 links send `site_navigation` events with Universal Analytics fields (`event_category`, `event_label`) | GA4 ignores the meaning of these fields. GA4 enhanced measurement already records outbound clicks | Low |

**Options**

|  | Option 1: Cloudflare Web Analytics (recommended) | Option 2: GA4 only, opt-in | Option 3: keep GA4 and Tag Manager |
| --- | --- | --- | --- |
| Cookies or device storage | None | Yes, after consent | Yes, after consent |
| Cookie banner | Not needed for analytics | Needed: 2 choices (Necessary, Analytics) | Needed |
| Data you get | Visits, pages, referrers, countries, devices, Core Web Vitals | All of Option 1, plus events, journeys and returning visitors | Same as Option 2 |
| Data for visitors who say no | All visits (no consent needed) | None | None |
| Scripts | 1 small Cloudflare script | Google tag | Tag Manager and Google tag |
| Data sent to Google | None | Yes | Yes |
| Cost | Free | Free | Free |
| Maintenance | Almost none | Low | Medium |

**Option 1 steps (recommended)**

1. In Cloudflare, turn on Web Analytics for `brightonandco.co.uk`.
2. Do not set `PUBLIC_GA_MEASUREMENT_ID` or `PUBLIC_GTM_ID`. Set `PUBLIC_CONSENT_ENABLED` to `false`.
3. If Cloudflare does not add the script automatically, add its beacon script once in your layout. Allow `static.cloudflareinsights.com` in the CSP.
4. Remove the "Cookie Preferences" link from the footer.
5. Update the Privacy page: say that you use Cloudflare Web Analytics, that it uses no cookies, and what it collects.

**Option 2 steps**

1. Remove `PUBLIC_GTM_ID` from Cloudflare. Keep `PUBLIC_GA_MEASUREMENT_ID`. Set `PUBLIC_CONSENT_ENABLED` to `true`.
2. In your `src/config/consent.config.ts` (yours, upgrades leave it alone): set `mode: 'strict'`. Keep only `necessary` and `analytics`. Increase `version` to `2`, so that each visitor chooses again.
3. In GA4, keep enhanced measurement on. Turn off Google signals and ads personalisation. Set data retention to 2 months.
4. Remove the global click listener and the 37 `data-analytics-nav` attributes. Keep 2 or 3 useful events, for example "contact form sent" and "shop link to Vinted or eBay".
5. Update the Privacy page: name Google as a recipient, give the retention period, and explain how to change the choice.

## Colours and design

Your colour system moves across almost unchanged. It is already a clean set of semantic tokens with contrast figures (for example, text `#161616` on page `#F2F6FC` at 16.7:1). In 2.6 it goes into a file that you own, so upgrades never change it.

**Where each part goes**

| Part | bandcov5 now (Velocity-owned file) | Velocity 2.6 (your file) |
| --- | --- | --- |
| Brand scale `--brand-50` to `--brand-900` (teal, `#119BA8`) | `src/styles/tokens/primitives.css` | New file `src/styles/brand.css` |
| Semantic tokens, light and dark | `src/styles/themes/default.css` | `src/styles/brand.css` |
| Active theme | Edited token files | `src/styles/theme.css`: import `default.css`, then `brand.css` |
| Logo and favicons | `src/assets/branding/`, `public/` | Same places |
| Name, links, theme colour | `src/config/site.config.ts` | Same file (yours) |
| Fonts (Manrope, Outfit) | `@fontsource` imports in `global.css` | Velocity already uses the same 2 fonts through the Fonts API |

**Tokens to check**

1. Velocity 2.6 adds tokens that your theme does not set: `--brand-hue`, `--theme-button-weight`, and `--success-foreground`, `--info-foreground`, `--info-light`, `--warning-foreground`, `--error-foreground`. Give each a value from your palette, or accept the Velocity value.
2. Your theme has 5 tokens that Velocity does not use: `--accent-strong`, `--background-cta`, `--cta-accent`, `--on-cta`, `--on-cta-muted`. Keep them in `brand.css` only if your CTA band still uses them. The Velocity `CtaBand` can use your brand colours.

**Accessibility and uniformity**

1. Keep every text colour at WCAG AA or better (4.5:1 for body text, 3:1 for large text and icons). Your current tokens already meet this. The Velocity axe tests check it on every page.
2. Use the Velocity spacing, radius and shadow tokens. Do not use fixed pixel values in pages. Then all pages look the same.
3. Use one heading style for each level. Your pages use many custom heading classes now. The Velocity `PageHero` and `Section` give one standard.
4. Keep "reduced motion". Velocity 2.6 stops all animations for visitors who ask for less motion.

**Design suggestions (optional)**

1. Home: keep the rotating text, with the pause button and reduced-motion support.
2. One CTA style on all pages, with `CtaBand`.
3. One card style for the home quick links, holidays and shop products. Visitors learn one pattern.

## Step-by-step guide in VSCode

Do these steps in the VSCode integrated terminal. The commands work in PowerShell (Windows) and in Terminal (Mac), except where the guide shows 2 versions. Commit after each step. Push after each phase. Claude Code in VSCode can do most of these steps for you, one phase at a time.

### Phase 1: Prepare

1. Install Node.js 24 LTS on both computers (from nodejs.org, or with `nvm`). Check with `node -v`. It must show `v24` or at minimum `v22.23.4`.
2. In VSCode, open the bandcov5 folder. Make sure there are no uncommitted changes. Run `git switch master` and `git pull`.
3. Make a copy of the old site for reference, beside the repository: `git worktree add --detach ../bandcov5-old master`. Use `--detach`, because Git does not let `master` be checked out in 2 folders. Do not commit in `bandcov5-old`. In VSCode, use **File > Add Folder to Workspace** to show `bandcov5-old` next to `bandcov5`.
4. Make the branch: `git switch -c upgrade/velocity-2.6`.
5. Do the Cloudflare steps in Phase 1 of the next section (Node version and preview builds).

### Phase 2: Make the fresh 2.6.2 project

1. Go up one folder: `cd ..`
2. Make the project. With npm, put `--` before the options: `npm create velocity-astro@latest velocity-fresh -- -y --start blank --name "Brighton and Co" --no-install`
3. Go back: `cd bandcov5`
4. Remove the old site files from the branch, but keep the Sanity Studio, the plan, `CLAUDE.md`, `.mcp.json` and `wrangler.bandco.toml`: `git rm -r -q -- . ":!bandco-shop" ":!docs" ":!CLAUDE.md" ":!.mcp.json" ":!wrangler.bandco.toml"`
5. Copy the fresh project into the branch:
   - Windows: `robocopy ..\velocity-fresh . /E /XD .git node_modules` /XF CLAUDE.md
   - Mac: `rsync -a --exclude .git --exclude node_modules --exclude CLAUDE.md ../velocity-fresh/ ./`
6. Delete `pnpm-lock.yaml` if it is present. Run `npm install`. This makes a new `package-lock.json`.
7. Copy your `.env` from `../bandcov5-old/.env`. Remove any variable that Velocity 2.6 does not list in `.env.example`.
8. Run `npm run build`, then `npm run test`. Both must pass.
9. Commit: "Start from fresh Velocity 2.6.2". Push the branch. Check that Cloudflare makes a preview.

### Phase 3: Move the brand

1. Make `src/styles/brand.css with your brand scale and semantic tokens. Import it at the end of src/styles/theme.css`.
2. Copy your logo and favicon files to `src/assets/branding/` and `public/`.
3. Fill in `src/config/site.config.ts`: name, URL, description, social links, theme colour, `defaultTheme`.
4. Set the navigation in `src/config/nav.config.ts`.
5. Set up the header and footer through `src/components/site/SiteHeader.astro` and `SiteFooter.astro`.
6. Keep the build settings that your URLs need: `trailingSlash: 'never'` in `astro.config.mjs`, and `html_handling = "drop-trailing-slash"` in `wrangler.bandco.toml` (not `build.format: 'file'`; see Facts). Remove the adapter set-up (see the Cloudflare section).
7. Run `npm run dev`. Check the empty site in light and dark mode. Commit.

### Phase 4: Move the pages, one at a time

Use this order: from the simplest page to the most complex.

1. Policies (AI, Privacy, Terms), with `PolicyLayout` and the clause helpers.
2. 404, in `src/views/NotFoundView.astro`.
3. About.
4. Blog: copy `src/content/blog/`. Add extra fields with `blogFields`.
5. Contact: Web3Forms, hCaptcha, FAQ.
6. Photography and holidays: copy the `holidays` collection to `src/config/collections.ts`.
7. Shop and product pages: copy `src/lib/sanity.ts`. Install `@sanity/client` and `@sanity/image-url`.
8. Home.

For each page:

1. Resize the page's images before you copy them (2560 px on the long side, JPEG quality 85).
2. Build the page with Velocity components. Use the page-by-page review.
3. Tick each item in the "Must keep" column.
4. Run `npm run validate`. Fix all errors.
5. Commit, push and check the Cloudflare preview on a phone and on a computer.

### Phase 5: Analytics, consent and security

1. Do the steps for the analytics option that you choose.
2. Allow Web3Forms and hCaptcha in the CSP on the contact page only.
3. Copy `public/_redirects`. Copy the useful rules from `public/_headers` (cache rules). Remove rules that the CSP now does.

### Phase 6: Test and go live

1. Run `npm run validate`, `npm run build` and `npm run test:e2e`. Run `npm run check:agent`.
2. Compare the old and new sitemaps. Each old URL must work or redirect.
3. Check the preview on Windows, Mac and a phone. Check light and dark mode.
4. Open a pull request from `upgrade/velocity-2.6` to `master`. Read the full change list.
5. Merge. Cloudflare builds and deploys `master`.
6. After 1 week with no problems, remove the old worktree: `git worktree remove ../bandcov5-old`. Delete `../velocity-fresh`.

**Future Velocity upgrades:** On a new branch, run `npx create-velocity-astro@latest upgrade --dry-run`, then `npx create-velocity-astro@latest upgrade`. Because you did not edit Velocity files, there are no conflicts. After the upgrade, remove the 3 server adapters again (`npm uninstall @astrojs/node @astrojs/vercel @astrojs/netlify`), and check that `astro.config.mjs` still has no adapter.

## Cloudflare steps

**Checked on 11 November 2026 (read only).** These facts replace older text in this guide:

- `PUBLIC_CONSENT_ENABLED` = `true` is already set (since 26 July 2026). The consent fix for the live site is not necessary. Check that the banner shows before GA loads.
- There is no `NODE_VERSION` variable. It is not necessary: `.nvmrc` gives Node 24 (24.22.2 in the last build). npm is 10.9.2. Wrangler is 4.158.0.
- The site deploys with `wrangler.toml` (assets from `./dist`). On the 2.6 branch, Velocity replaces this file with its own version (name velocity, folder ./dist/client), and later upgrades replace it again. Thus put your settings in your own file wrangler.bandco.toml, with preview_urls = true (Phase 2 below).
- Branch pushes run `npx wrangler versions upload`. Preview URLs are on. Build caching is on for both triggers (11 November 2026).

Your site stays on the same Worker (`bandcov5`) with Workers Builds. You change 4 settings and test each branch on a preview address before it goes live.

### Phase 1: Before you push the branch

1. **Node version.** In the Cloudflare dashboard, go to **Workers & Pages > bandcov5 > Settings > Build > Build variables and secrets**. No change needed. Cloudflare reads .nvmrc (24) and the last build used Node 24.22.2.
2. **Preview builds.** Already on. Branch pushes run npx wrangler versions upload, and preview URLs are on. Each push to upgrade/velocity-2.6 gets a preview address. Check it in Workers & Pages > bandcov5 > Deployments, or in the build log.
3. **Production branch.** Make sure the Git branch for production is `master`. Only `master` changes the live site.
4. **Optional privacy for previews.** Preview addresses are public. To hide them, protect them with Cloudflare Access (free for small use).

### Phase 2: Keep the build static

Velocity 2.6 is made for a server adapter. On Cloudflare it sees `WORKERS_CI` and tries to load `@astrojs/cloudflare`. For a static site, do these 3 things:

1. In `astro.config.mjs` (your file), remove `adapter: target.adapter` and the `cache` provider lines. Keep `output: 'static'`.
2. Remove `src/actions/` and do not use the Velocity `ContactForm` and `NewsletterForm`. Astro needs a server for Actions, so the build fails if they stay.
3. Velocity owns `wrangler.toml`. Its version uses the name `velocity` and the folder `./dist/client. Do not edit it. Copy compatibility_flags from your old wrangler.toml if you still need them. Make your own file wrangler.bandco.toml`:

```
name = "bandcov5"
compatibility_date = "2026-05-05"
compatibility_flags = ["nodejs_compat"]
preview_urls = true

[assets]
directory = "./dist"
not_found_handling = "404-page"
```

Then in **Settings > Build**, set **Deploy command** to `npx wrangler deploy --config wrangler.bandco.toml`. Set the command for other branches to npx wrangler versions upload --config wrangler.bandco.toml. The handoff pull request adds wrangler.bandco.toml to master already, with the same settings as your current wrangler.toml. Thus you can change both commands after you merge that pull request, before the upgrade. Then do a test push to master and check that the live site still deploys. Test this on the first preview build.

### Phase 6: Go live and roll back

1. Merge the pull request into `master`. Workers Builds builds and deploys it.
2. Open `brightonandco.co.uk`. Check the home page, a blog post, a product, the contact form and the 404 page.
3. If there is a problem, go to **Workers & Pages > bandcov5 > Deployments** and roll back to the last deployment. This takes seconds. Then fix the problem on the branch.
4. Purge the cache only if old pages still show: **Caching > Configuration > Purge Everything**.

### Settings to keep

- Custom domain `brightonandco.co.uk` (and `new.brightonandco.co.uk` if you still use it).
- Build variables: `SITE_URL`, and the analytics variables for the option that you choose.
- `public/_redirects` and `public/_headers` work the same with Workers static assets.

## Move the work to VSCode and connect Claude to Cloudflare

### Continue in Claude Code in VSCode

Claude Code in VSCode reads files in the repository. The plan therefore goes into the repository, not into a chat.

1. When you approve this guide, we add 2 files to the branch `upgrade/velocity-2.6`:
   - `docs/upgrade-plan.md`: this guide, with checklists for each phase and page.
   - `CLAUDE.md`: the project rules for Claude (do not edit Velocity-owned files, npm only, static build, Web3Forms, Simplified Technical English).
2. In VSCode, run `git fetch` and `git switch upgrade/velocity-2.6`.
3. Open the Claude Code panel. Type, for example: "Read docs/upgrade-plan.md. Do Phase 2. Stop after the build passes."
4. After each phase, Claude Code ticks the checklist in `docs/upgrade-plan.md` and commits. This keeps the progress visible on both your Windows PC and your Mac.
5. Use plan mode (Shift+Tab) for each page. Claude shows the plan first, and you approve it before it changes files.

### Connect Claude to Cloudflare (optional)

With a connection, Claude can read your Worker, its build settings, deploy hooks, deployments and domains. Then it can do or check the Cloudflare steps in this guide. Cloudflare asks you which permissions to give. Give read access first. Add write access later, only when a step needs it.

There are 2 places to connect. Use Method 1 for the upgrade work.

**Method 1: Claude Code in VSCode (recommended, works on Windows and Mac)**

1. In the bandcov5 folder, make a file with the name `.mcp.json`. Put this text in it:

```json
{
  "mcpServers": {
    "cloudflare": {
      "type": "http",
      "url": "https://mcp.cloudflare.com/mcp"
    }
  }
}
```

2. Commit the file and push it. The file has no password or token, so it is safe in Git. Your other computer gets it with `git pull`.
3. Close and open VSCode again. Open the Claude Code panel. Claude Code asks if it can use the `cloudflare` server from this project. Select **Approve**.
4. In the Claude Code panel, type `/mcp` and press Enter. Select `cloudflare`, then **Authenticate**.
5. Your browser opens the Cloudflare sign-in page. Sign in. Select your account.
6. On the permissions page, select read permissions only (for example: Workers Scripts read, Workers Builds read, Zone read, DNS read). Select **Authorize**.
7. Go back to VSCode. `/mcp` must now show `cloudflare` as connected.
8. Test it. Type: "Use the Cloudflare server. List my Workers. Show the build settings, deploy hooks and custom domains of bandcov5. Do not change anything."
9. Do steps 4 to 8 one time on each computer. Each computer keeps its own sign-in.

**Method 2: this claude.ai project**

1. In claude.ai, go to **Settings > Connectors**.
2. Select **Add custom connector**. Name: `Cloudflare`. URL: `https://mcp.cloudflare.com/mcp`. Select **Add**.
3. Select **Connect**. Sign in to Cloudflare and select read permissions, as in Method 1.
4. Make sure that the connector is on for this project.
5. Tell me in this thread. I will check your Cloudflare settings against this guide.

The directory also has a "Cloudflare Developer Platform" connector. It can list Workers, KV and R2, but the custom connector above reaches the full Cloudflare API, including builds and domains.

**Safety rules**

- Do not paste a Cloudflare API token into a chat or into a file in Git. Sign-in (OAuth) does not need a token.
- Claude Code asks you before each tool call. Read each request before you approve it.
- To remove access, go to **Cloudflare dashboard > My Profile > API Tokens** (or **Connected apps**) and revoke the Claude entry. In Claude Code, `/mcp` also lets you clear the sign-in.

## Shop updates with a deploy hook

A static site shows a new Sanity product only after a new build. A deploy hook starts that build automatically when you publish in Sanity. Check if you have one:

1. In Cloudflare, go to **Workers & Pages > bandcov5 > Settings > Builds > Deploy Hooks**. If a hook is in the list, its "last triggered" date shows when it last ran.
2. In Sanity, go to **sanity.io/manage > your project > API > Webhooks**. Look for a webhook whose URL starts with https://api.cloudflare.com/client/v4/workers/builds/deploy_hooks/.

If both exist, it works. If not, make one:

1. In Cloudflare **Deploy Hooks**, enter the name `sanity-publish`, select the branch `master`, and select **Create**. Copy the URL.
2. In Sanity **Webhooks**, select **Create webhook**. Paste the URL. Dataset: `shop-dataset1`. Trigger on: create, update, delete. Method: POST. Save.
3. Publish a test change in Sanity. Check that Cloudflare starts a build.

The hook URL works as a password. Do not put it in Git or in a chat.

## Move from brightonandco.co.uk to bandco.uk

**Decisions (Harry, 5 December 2026):** Go live with the upgrade on 6 December 2026 first. The next project is the rebrand from "Brighton and Co" to "B&Co" together with this domain move, so that visitors see the new name and address at the same time, Google gets 1 change of address and the policies get 1 new version.
- All text, including the policies and the 6 blog posts, says "B&Co". Only Terms clause 1.2 gives the old name (Harry, 26 December 2026: the About page does not say "formerly Brighton and Co").
- The blog post URLs (`/blog/brighton-and-co-v5...`) stay the same. Only their text changes.
- `bandco.uk` is already in Harry's Cloudflare account.
- Each policy (Terms, Privacy, AI) gets a new version and `updated` date in `src/config/policies.config.ts`.
- Plan mode first: list every change for Harry's approval before files change.
- Rename the GitHub repo from `bandcov5` to `bandcov6` in this project (Harry, 6 December 2026). Do not split the new site into a new repo. After the rename, check the build connection in Workers & Pages > bandcov5 > Settings > Build, and reconnect it if necessary. Update `CLAUDE.md`, the README and the `package.json` name. Keep the Worker name `bandcov5` (a new name makes a new Worker). Before you rename the local folder, copy the Claude Code project memory to the new path.
- After the go-live merge, tag the release `v6.0.0` on `master`.
- Order (Harry, 25 December 2026): first 6.0.1 goes live. Then the name change starts on its own branch as 6.1.0, and goes live together with the domain move. Terms clause 1.2 keeps "Brighton and Co" as a definition.
- [x] Name changed on branch `rebrand/bandco` (25 December 2026, version 6.1.0). Terms 1.2.0, Privacy 1.3.0, AI 1.1.0.
- [x] Policy dates set to 31 December 2026. Address changed to `bandco.uk` in `astro.config.mjs`, `site.config.ts`, Terms clause 1.3 and the README. No `SITE_URL` build variable is necessary.
- [x] Domain moved (version 6.1.0, pull request #8, merged 31 December 2026; Cloudflare changed 1 January 2027). `bandco.uk` is a custom domain of the Worker. Redirect Rules: `www.bandco.uk` goes to `bandco.uk`; `brightonandco.co.uk`, `www`, `new` and `web` go to the same page on `bandco.uk` (301). The rule "bandco.uk to brightonandco.co.uk" is off. Never turn it on again, or visitors go round in a loop. The old domain is still connected to the Worker, which keeps its DNS records for the redirect. No mail record changed.
- [x] Tested: 29 pages on `bandco.uk`, 29 old addresses, all subdomains, 404, certificate, theme and button tests, hCaptcha, no Google request before a choice.
- [ ] Harry: Google Search Console (add `bandco.uk`, change of address, sitemap), Google Analytics stream address, Linktree and social profiles, 1 test message from `https://bandco.uk/contact`
- [ ] Later: rename the GitHub repo to `bandcov6`

Move the domain after the upgrade is live and stable, as a separate change. Then, if a problem occurs, you know which change caused it. The move takes about 1 hour of work. Search results can take some weeks to change to the new domain.

**Before you start**

1. Make sure that you own `bandco.uk` and that it is in your Cloudflare account. If it is at a different registrar, add it to Cloudflare and change its nameservers, or transfer it to Cloudflare Registrar.
2. Check if you use email on `brightonandco.co.uk`. If you do, keep its MX records. Do not delete that domain.

**Steps**

1. **Connect the new domain.** In **Workers & Pages > bandcov5 > Settings > Domains & Routes**, select **Add > Custom domain**. Add `bandco.uk`. Add `www.bandco.uk` too.
2. **Change the site URL.** Set the build variable `SITE_URL` to `https://bandco.uk`. Change the URL in `src/config/site.config.ts`. Search the code and policy pages for `brightonandco.co.uk` and change each one. Push. The build updates canonical links, sitemap, RSS, social images and schema.
3. **Redirect the old domain.** In the `brightonandco.co.uk` zone, go to **Rules > Redirect Rules**. Make a rule: all requests, dynamic redirect to `concat("https://bandco.uk", http.request.uri.path)`, status 301, keep the query string. The old domain needs a proxied DNS record (orange cloud) for the rule to run. Remove the old domain from the Worker custom domains.
4. **Test.** Open some old URLs, for example `https://brightonandco.co.uk/shop`. Each must go to the same page on `bandco.uk` with status 301.
5. **Google Search Console.** Add `bandco.uk` as a Domain property (verify with DNS in Cloudflare). In the old property, use **Settings > Change of address**. Submit the new sitemap.
6. **Google Analytics.** In **Admin > Data streams**, change the stream URL to `https://bandco.uk`. Keep the same measurement ID.
7. **Other services.** Bing Webmaster Tools (site move). Web3Forms: if you limited the form to a domain, add `bandco.uk`. Social profiles, README and the web manifest.
8. **Keep the redirect.** Keep `brightonandco.co.uk` and its redirect for at minimum 1 year. Keeping it permanently is better: old links keep working.

## Open questions

1. ~~Analytics option~~ Answered: GA4 only, opt-in (Option 2).
2. ~~Analytics variables~~ Answered: GA ID and consent are set; Tag Manager is not. Optional: change to strict mode now.
3. **Shop updates:** Check the deploy hook with the steps in "Shop updates with a deploy hook".
4. ~~Home page~~ Answered: keep the rotating text.
5. ~~Photography lightbox~~ Answered: keep the same behaviour, built more simply.
6. **New domain:** Do you already own `bandco.uk, and is it in your Cloudflare account? Do you use email on brightonandco.co.uk`?

**To test in Phase 2 (not yet tested):** the static build with no adapter and no `src/actions/`, the `wrangler.bandco.toml` deploy and preview commands, and the first preview build of `upgrade/velocity-2.6`.

## Sources

- [Velocity repository (2.6.2)](https://github.com/southwellmedia-dev/velocity) and its `velocity-manifest.json`
- [create-velocity-astro CLI](https://github.com/southwellmedia/create-velocity-astro)
- [Velocity v1 to v2 upgrade guide](https://docs.deployvelocity.com/upgrade-guides/v1-to-v2/)
- [Workers Builds configuration](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
- [Workers Builds: build branches](https://developers.cloudflare.com/workers/ci-cd/builds/build-branches/)
- [Workers preview URLs](https://developers.cloudflare.com/workers/versions-and-deployments/preview-urls/)
- [Cloudflare MCP servers](https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/)
- [ICO cookie exceptions under the DUAA (Womble Bond Dickinson)](https://www.womblebonddickinson.com/uk/insights/articles-and-briefings/new-exceptions-non-intrusive-cookies-icos-updated-guidance-has)
- [Updated ICO guidance on storage and access technologies (Didomi)](https://www.didomi.io/blog/updated-ico-guidance-cookies-similar-technologies)
