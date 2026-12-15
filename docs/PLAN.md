# Prana Yoga Studio Essen: build the redesign (Next.js + Payload)

## Context
The client's WordPress site is being replaced with a custom site. The design is a Claude Design canvas
(`https://claude.ai/code/artifact/eb6c0d98-8147-41aa-9e3e-b2cea6b5a6f3`, 35 artboards):
- a direction sheet and component boards;
- 17 responsive pages (desktop 1440 and phone 390 are the same page; container queries at 1180/960/700);
- about 76 image assets in the canvas asset store.

The design expects an admin panel for prices, dates, price blocks, course texts, schedules, reviews,
contact data, WhatsApp links, downloads and legal texts.

`D:\pranayoga-website` is empty, so this build sets up the conventions.

The design files (`project/*.dc.html`, `project/canvas.json`) and image assets are read from that canvas with the Artifact tool (`read` with `path`/`paths`; assets by `/_blob/<id>`). They're not stored in this repo.
The shared CSS for the whole site is in the `<helmet><style>` of each `.dc.html`. `project/Komponenten.dc.html` and `project/Main.dc.html` hold the spec.

## Decisions (agreed)
- **Stack:** Next.js (App Router) + Payload 3, PostgreSQL via `@payloadcms/db-postgres`, TypeScript strict, pnpm (`corepack enable pnpm`).
- **Styling:** global `tokens.css` + `base.css`, one CSS Module per component. Port the design's CSS 1:1 where possible.
- **Naming:** English for every code identifier: files, components, functions, variables, types, CSS classes and custom properties, Payload collection/global/field slugs, seed keys. German appears only in user-facing text: site copy, admin labels (`{ de, en }`) and public URL slugs. The mapping table is below.
- **Local DB:** PostgreSQL in Docker Compose (Docker 29 is installed).
- **Media storage:** the server's own disk, no extra service. See "Media & file storage".
- **Admin:** German and English UI (`i18n.supportedLanguages: { de, en }`, fallback `de`). Every custom label is `{ de, en }`. The public site is German only.
- **Roles:** one role through Phase 4: every admin user can do everything. Access checks go through helpers in `src/access/`. **From Phase 5 there are two roles:** `admin` (us, everything) and `editor` (the client: courses, price amounts, some Ausbildung fields, media). See "Access & permissions".
- **Drafts:** versions + drafts + Live Preview on content collections and globals.
- **Caching:** public pages are served from the server cache; publishing in the admin clears the affected pages immediately. See "Caching".
- **Empty admin fields:** the element is hidden or falls back gracefully, never a dashed box on the live site.
- **Open client items** (WhatsApp group link, the teacher's wa.me link, Instagram/Facebook URLs, legal texts, teacher-training texts): seeded with the design's placeholders as editable fields.
- **Seed:** a script loads all design copy and images into Payload.
- **URLs:** `trailingSlash: true` to match the WordPress URLs. The 301s (`/kurse/yin-yoga/` → `/kurse/tibetische-klangschalen/`, `/kurse/kinder-yoga/` → `/kurse/yoga-fuer-jugendliche/`) live in the admin-only Redirects collection (`@payloadcms/plugin-redirects`), seeded.
- **Fonts:** self-hosted with `next/font/google` (files downloaded at build and served from our domain; no request to Google at runtime). Fraunces needs the `SOFT`, `WONK` and `opsz` axes. Fallback: `next/font/local`.
- **No cookie banner** until something needs consent.
- **Map:** Google Maps embed on the Kontakt page, loaded only after a "Karte laden" click (two-click consent). Before that, no request goes to Google. The Datenschutz page needs a Google Maps paragraph; flag this to the client. See "Map".
- **Forms:** UI only for now (validation, error summary, success state, stubbed submit). From Phase 7 both forms are hidden behind feature flags (Anmeldeformular → EasyWeek; the contact form is off).
- **Motion:** all in phase 3.
- **Deployment:** first a temporary staging server on DigitalOcean for the client's review, then the OVH VPS for launch (decided 2026-11-14). See "Hosting".
- **Git:** read-only git only. No commits, branches or pushes until the user says so.
- **Testing:** full rules: TDD, 80% coverage, Vitest (unit, component, Payload integration against a test DB) and Playwright + `@axe-core/playwright`.

## Naming map (design term → code identifier)
| Design (German) | Code (English) |
|---|---|
| Leinen / Sand / Ton / Rosé | `--color-linen` / `--color-sand` / `--color-clay` / `--color-rose` |
| Moos / Moos hell / Logo-Grün | `--color-moss` / `--color-moss-light` / `--color-logo-green` |
| Tinte / Tinte 2 | `--color-ink` / `--color-ink-muted` |
| Terrakotta (+ dunkel) | `--color-terracotta` / `--color-terracotta-dark` |
| Startseite, Über uns, Kurse, Kontakt | `HomePage`, `AboutPage`, `CoursesPage`, `ContactPage` |
| Mitgliedschaft & Preise, Anmeldeformular | `PricingPage`, `SignupFormPage` |
| Yogaausbildung(en) | `TeacherTraining…` (`TeacherTrainingPill`, `TeacherTrainingTeaser`, global `teacher-training`) |
| Kurse-Dropdown | `CoursesDropdown` |
| Kurszeiten | `CourseSchedule`, field `schedule[]` |
| Für wen / Schritte / Wirkungen | `audience` / `steps[]` / `benefits[]` |
| Preisgruppe / Preis-Block | collection `price-groups`, `PriceGroup` / `PriceBlock` |
| Probestunde | `trial` (`isTrial`) |
| Kontoinhaber / Verwendungszweck | `accountHolder` / `paymentReference` |
| Bewertungen / Stimmen | collection `reviews`, `ReviewList` |
| Impressum / Datenschutz | global `legal-notice` / `privacy-policy` |
| Studio settings / Technik | global `business-settings` / `technical-settings` |
| Prana-Band, WhatsApp-Band | `PranaBand`, `WhatsAppBand` |
| Fehler 404 | `NotFoundPage` (`not-found.tsx`) |

## Routing: English folders, German public URLs (decided)
Route folders are English (`app/(site)/courses/[slug]/page.tsx` …).

**One source of truth:** `src/lib/routes.ts` defines each route once, with its internal path, its public German path and a typed href builder such as `routes.course(slug)`. Everything reads from it:
- the `rewrites()` and `redirects()` in `next.config`;
- every `<Link>` and breadcrumb;
- the sitemap;
- Payload Live Preview URLs.

| Public URL (German) | Internal route (English) |
|---|---|
| `/` | `/` (home) |
| `/kurse/`, `/kurse/:slug/` | `/courses/`, `/courses/:slug/` |
| `/mitgliedschaft-preise/` | `/pricing/` |
| `/anmeldeformular/` | `/signup/` |
| `/ueber-uns/` | `/about/` |
| `/yogaausbildungen/` | `/teacher-training/` |
| `/kontakt/` | `/contact/` |
| `/impressum/` | `/legal-notice/` |
| `/datenschutz/` | `/privacy-policy/` |

- **Rewrites:** each German URL is served internally from the English route.
- **Redirects:** each English URL 301s to its German twin, so Google never sees a page twice. `redirects()` only checks the incoming URL, never the rewritten one, so there's no loop. Verify this together with `trailingSlash: true` in E2E tests.
- **Untouched:** `/admin` and `/api` (Payload).
- **Course slugs:** content, not code; German and stored in Payload (`hatha-yoga`, `tibetische-klangschalen` …).

## Content strategy (client hasn't decided what to edit)
Pages never read Payload directly. They call a repository layer in `src/content/`, for example:
- `getBusinessSettings()`
- `getCourses()` / `getCourse(slug)`
- `getPriceGroups()`
- `getReviews()`
- `getTeacherTraining()`
- `getPageCopy('home')`

Each function returns a typed object.
- **In Payload now:** exactly what the design's admin notes name. Prices, dates, deadlines, durations, discounts; price groups and blocks; bank details; course texts; schedules; reviews; contact data; WhatsApp and social links; downloads; legal texts; the teacher-training entry.
- **In typed German copy modules for now** (`src/content/copy/home.ts` …): everything else, such as hero headlines, section intros and FAQ wording. They sit behind the same functions.
- **Later:** when the client decides, promoting a text to the admin means adding the field in Payload and changing one repository function. Components don't change. No page builder unless the client asks for one.
- **From Phase 6:** the likely-to-change page texts move into an admin-only `page-texts` global ("Seitentexte"). Its text fields default to the copy modules, and `getPageCopy()` merges the published global over the code copy field by field; an empty field means the code copy is used. Page photos in `COPY_MEDIA` stay in code.

## Access & permissions (two roles from Phase 5)
Through Phase 4 every admin user could do everything. From Phase 5 there are two roles, `admin` and `editor` (see "Phase 5"). Anonymous visitors can only read published content.
- **Helpers** in `src/access/`: `isLoggedIn` (editor or admin), `isAdmin`, `isAdminOrSelf` (users), `publishedOrLoggedIn` (anonymous reads get published docs only), `nobody`, plus `isAdminField`, `hideFromEditor` and `hiddenFromEditor` for the editor role. Every collection and global uses them instead of inline access logic.
- **Admin nav groups** (labels de/en): Inhalte/Content · Preise/Prices · Einstellungen/Settings · Technik/Technical. Technik holds `users`, `technical-settings` and `redirects`, with a description saying these are technical.
- **Course URL slugs:** made from the title on every save until the course is first published, then locked, also after unpublishing (`src/fields/slug.ts`). Admins can type their own slug until the first publish; it then stays, also when the title changes. After the first publish a different slug is refused with a field error. Editors don't see the field.
  - The admin autosaves a new course before its title is typed, so "set on create" alone left the slug empty and blocked publishing (fixed on 2026-11-12).
  - A title slug another course already uses gets `-2`, `-3` …, so a copy is `hatha-yoga-2` and keeps it while its title is unchanged. Before 2026-12-01 a copy started as `<slug>-copy`, but its next autosave took the original's slug from the unchanged title, so it could not be published. A typed slug that is taken is refused right away.
  - Changing a published slug goes through us: a script with `context: { allowSlugChange: true }` plus a 301 in Redirects.
- **Secrets** stay in env, never in the DB.

**Guardrails** (validation hooks):
- Required fields.
- Max lengths on headlines and teasers so the layout holds.
- Prices are numbers ≥ 0.
- WhatsApp links must start with `https://chat.whatsapp.com/` or `https://wa.me/`.
- IBAN checksum.
- At most one trial block across all published price groups. "Exactly one" can't be enforced: moving the trial to another group passes through zero or two. With none marked, the trial offer is hidden.
- Image minimum size per tier and required alt text.
- Media that's still in use can't be deleted.
- The last user can't be deleted.

**The `editor` role (decided 2026-11-30, built in Phase 5).** The client gets a cut-down admin; we keep everything.
- **Rule: whatever the editor can't change is not shown to her at all.** Nothing is greyed out or read-only. Pattern per field, applied with `adminOnly()` (`src/fields/adminOnly.ts`): `access.create`/`update: isAdminField` enforces it on the server, and `admin.condition: hideFromEditor` removes it from her form (Payload 3.93 passes `user` to `condition`). Exception: the course slug is only hidden, because its hook is the lock (see Phase 5 status). Read access stays as it is, so the public site and Live Preview still get every field. Payload keeps the stored value of a field the user may not update, so her saves never wipe hidden fields.
- **Editor can:**
  - **Kurse:** create, edit, publish and unpublish. No delete.
  - **Preise:** change amounts only (`blocks[].price`). A price group shows her only its lines, labelled by name and unit, each with just the amount field. No adding, removing or reordering lines; no creating or deleting groups. We add new price lines.
  - **Yogaausbildung:** `price`, `deposit`, `membershipDiscount`, the curriculum image and the flyer image. Everything else is hidden from her, including the start and end months.
  - **Seitentexte:** only her images: Kurszeiten (`courses.timesImage`, 2026-12-09), Yoga unterwegs (`about.travelImages`, 2026-12-09) and Teilnahmebedingungen (`pricing.termsImage`, 2026-12-02), so she can swap them herself. She sees only the Kurse, Über uns and Preise tabs, each with only its images. Every other tab is hidden and every other field is admin only. Old versions are restored by admins only, as on Yogaausbildung.
  - **Medien:** only through her image fields: choose an image, upload a new one, edit its alt text. No delete. The "Bilder" library itself is hidden from her (2026-12-09): she had changed images there and expected the page to follow.
  - **Her own account:** name and password, not her role.
  - She publishes directly.
- **Hidden from the editor:** Bilder (the library; her image fields still open it), Bewertungen, Downloads, Studio-Daten, Impressum, Datenschutz, Technik (users list, technical settings, redirects), and every Seitentexte field except her three images.

## Caching (decided)
Visitors always get pages from the server cache. A publish in the admin clears exactly the affected entries right away; the next request renders the fresh content and caches it again.
- **Cached content layer:** every function in `src/content/` is cached and tagged, with no time-based expiry; only the admin hooks clear entries. Use the tagged-cache API that the scaffolded Next version supports together with Payload (`'use cache'` + `cacheTag`, or `unstable_cache` with `tags`); confirm with docs-lookup at scaffold time.
- **Pages** render on the first request and are served from the cache after that. Course pages too: `generateStaticParams` returns an empty list, so the Docker build doesn't need the database. Pages never read cookies or headers, which would make them dynamic; `pnpm build` output must list every public route as static/ISR.
- **Tags:** one per collection or global (`business-settings`, `technical-settings`, `courses`, `price-groups`, `reviews`, `teacher-training`, `downloads`, `legal-notice`, `privacy-policy`, `redirects`, `media`), plus `course:<slug>` for a single course. The site layout reads `business-settings` and `courses` (header dropdown, footer), so changing either refreshes every page.
- **Invalidation:** one helper, `revalidateContent(tags)`, called from `afterChange` and `afterDelete` hooks on every collection and global.
  - It fires only when the public version changes: publish, unpublish, delete. Draft saves and autosaves leave the cache alone.
  - Changing a course slug clears both the old and the new `course:<slug>` tag.
  - Content functions that return images also carry the `media` tag, so replacing an image or editing its alt text refreshes the pages that show it.
  - Expiry is immediate, not stale-while-revalidate, so no visitor sees the old version after a publish (on Next 16: `revalidateTag(tag, { expire: 0 })`; confirm at scaffold).
  - The seed script and migrations pass `context.disableRevalidate`, since they run outside Next.
- **Drafts:** Live Preview and preview links use Draft Mode, which skips the cache. Editors see drafts; visitors never do.
- **Images:** media URLs carry the doc's `updatedAt` as a version (`?v=…`), so a replaced file never comes from a stale `next/image` or browser cache.
- **Dates:** if a page shows something that depends on today's date (for example, whether the early-bird deadline has passed), that entry also expires once a day.

## Media & file storage (decided)
Uploads live on the server's own disk, next to the app. No S3, no CDN, no extra service or cost.
- **Folders:** Payload's `upload.staticDir` points to `uploads/media/` (images) and `uploads/downloads/` (PDFs) at the project root. Git and the Docker build context ignore `uploads/`.
- **Production:** the app ships as a Docker image, so there's no repo checkout on the server. The same `uploads/` folder sits next to `docker-compose.yml` on the VPS (for example `/srv/pranayoga/uploads/`) and is bind-mounted into the app container, so redeploys and image rebuilds never touch it. Postgres keeps its data in a volume on the same disk.
- **Image sizes:** Payload generates the `feature`, `card` and `small` sizes with sharp on upload; `next/image` serves them as WebP and caches the results in `.next/cache/images`.
- **Serving:** files go out through Payload (`/api/media/file/…`) with `next/image` in front. If that ever gets busy, Caddy can serve the folder directly.
- **Limits:** JPEG, PNG and WebP for images, PDF for downloads; 15 MB per file. Space isn't a concern: the ~76 design images plus their sizes stay well under 1 GB of the VPS's 40 GB.
- **Backups:** see "Hosting".
- **Later:** if the site outgrows the disk, `@payloadcms/storage-s3` replaces local storage without code changes elsewhere.

## Map (decided)
Google Maps on the Kontakt page, behind a two-click consent.
- **`MapConsent`** (client): a still placeholder with the address and a "Karte laden" button. Only the click inserts the Google Maps iframe; before that, no request goes to Google. The choice isn't stored, so there's nothing for a cookie banner to cover.
- **Embed URL** comes from `technical-settings`.
- **Datenschutz:** needs a Google Maps paragraph. Flag this to the client, since the legal texts come from them.
- **Considered and dropped:** hosted OpenFreeMap (visitors' IP addresses still reach its servers, so it needs a Datenschutz paragraph too) and a self-hosted OpenStreetMap map (no paragraph, but more work).

## Phase 0: plan doc + command guard hook (before any other work) ✅ done

**Status:** done on 2026-11-11.
- The hook lives in `.claude/settings.json` and `.claude/hooks/guard-commands.mjs`. The rules are in `.claude/hooks/guard/`.
- Run the tests with `node --test ".claude/hooks/**/*.test.mjs"`. Node 24 doesn't take a folder here.
- The hook fails closed: if the script can't start or throws, the command is blocked.
First, write this plan to `docs/PLAN.md` in the repo; it's the living plan doc from then on.

Then set up the guard hook with the `update-config` skill.
- Project-level `.claude/settings.json`.
- A `PreToolUse` hook on `Bash|PowerShell` that runs `node .claude/hooks/guard-commands.mjs`.
  - The script reads the tool input JSON from stdin.
  - It exits 2 with a reason on stderr to block.
  - Its tests use `node --test` (no dependencies).

Blocked:
- **Git:** everything except an allowlist of read-only commands: `status log diff show blame ls-files ls-tree rev-parse describe shortlog grep cat-file`, plain or listing `branch`/`remote`/`tag`, and `config --get/--list`.
- **Destructive file operations:** recursive deletes (`rm -r`, `Remove-Item -Recurse`, `rmdir /s`, `del /s`) unless every target resolves inside the project and isn't the project root or `.git`. The same applies to `find … -delete` and `find … -exec rm`, checked against each search root. Also blocked: `format`, `diskpart`, `mkfs`, `dd of=`, `shred`, `Format-Volume`, `Clear-Disk`.
- **System:** `shutdown`, `reboot`, `Stop-`/`Restart-Computer`, `reg add/delete`, `setx`, `Set-ExecutionPolicy`, `net user`, `sc delete`, recursive `chmod`/`chown`/`icacls`/`takeown`.
- **Piped remote code:** `curl|wget … | sh/bash`, `iwr|irm … | iex`.
- **Outward-facing:** `npm/pnpm publish`, `docker push`, `gh` write subcommands, `ssh`/`scp`/`rsync` to remote hosts.
- **Data destruction:** `docker system/volume prune`, `docker volume rm`, `docker compose down -v` / `rm -v`, `dropdb`, SQL `DROP DATABASE/TABLE|TRUNCATE` via `psql`, and `payload migrate:fresh|reset|refresh|down`. The same checks run inside `docker (compose) exec|run`.

This is a guardrail against mistakes, not a security sandbox.

## Phase 1: foundation, shell, home page → review ✅ done

**Status:** built on 2026-11-12; signed off on 2026-11-14.
- **Versions:** Next 16.4.6, Payload 3.93.0, React 19.3.1. Content cache: `unstable_cache` with tags and no expiry; the hooks expire tags with `revalidateTag(tag, { expire: 0 })`.
- **Unpublish detection:** Payload passes the latest *version* as `previousDoc`, which is a draft after any draft save. So a `beforeChange` hook reads the stored main document first (`src/cache/hooks.ts`). Collections and globals wire the hooks through `collectionCacheHooks` / `globalCacheHooks`, so the two halves can't drift apart.
- **Hooks run before the DB commit**, but inside a route handler or server action Next only queues the tags and applies them after the handler returns. So no request can cache the old data in between.
- **Next's data cache** (`.next/cache/fetch-cache`) survives rebuilds, because entries are keyed by the loader's source text. `scripts/clear-data-cache.mjs` runs before `pnpm build` and at the end of the seed. A running server keeps entries in memory, so restart it after a re-seed.
- **Footer year:** the site layout re-renders once a day (`revalidate = 86400`); content reads stay cached.
- **Uploads:** `MEDIA_DIR` (a relative folder, default `uploads/media`; the tests use `uploads/test-media`). Payload renames an upload whose file name already exists on disk, so each environment needs its own folder.
- **Media URLs:** Payload's `withPayload` turns on trailing slashes, so upload URLs end in `/`. `localMediaPath` strips it; otherwise the image optimizer gets a 308.
- **Seed:** refuses `NODE_ENV=production` and any database not on this machine (override: `SEED_ALLOW_REMOTE_DB=true`). A re-run resets seeded content to the design copy and publishes it. `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` optionally create the admin.
- **Admin session cookie** is `Secure` whenever `NEXT_PUBLIC_SERVER_URL` is https.
- **Tests:** 242 unit and integration tests (coverage 96% statements, 91% branches) and 31 E2E tests (desktop at 1440, Pixel 7 at 390).
  - E2E always resets the test DB, seeds, builds and starts the server on :3100 (`reuseExistingServer: false`).
  - E2E waits with `tests/e2e/settle.ts` instead of `networkidle`: prefetches of pages that don't exist yet answer 404 and keep their body open, so the network never goes idle. Re-check after Phase 3.
- **Review:** two code-reviewer passes (front end, back end). Fixed: 1 HIGH (an unpublish after a draft save didn't clear the cache), 7 MEDIUM, 7 LOW. One MEDIUM (cache expiry inside the transaction) doesn't apply, see "Hooks run before the DB commit". The rest are listed below and under the later phases.
- **Open, needs the client:** WhatsApp group link, social links, prices (the trial heading shows "Probestunde" without a price), bank account holder and payment reference. `noindex` stays on until launch.
- **Notes:**
  - `next dev` writes `AGENTS.md` into the project root (Next 16.4); `agentRules: false` in `next.config` turns that off.
  - The command guard blocks `pnpm format`, because it reads "format" as the Windows drive command. Use `pnpm exec prettier --write .` or narrow the rule.
  - The last-admin guard counts, then deletes, so two admins deleted at the same instant could both pass.
  - Integration suites share state within a file, and the wipe leaves globals in place.

1. **Scaffold** with `create-payload-app` (blank, Postgres) at the version current at build time; check APIs with docs-lookup / Context7.
   - `docker-compose.yml` (postgres + a test DB).
   - `.gitignore` and `.dockerignore` exclude `uploads/` (see "Media & file storage").
   - `.env.example` (`DATABASE_URI`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `PREVIEW_SECRET`), validated at startup with zod.
   - ESLint/Prettier, Vitest, Playwright.
   - `src/lib/routes.ts`, plus the `next.config` rewrites/redirects generated from it (see "Routing").
2. **Design tokens and base CSS** (`src/styles/`):
   - English tokens per the naming map, plus error `#9B2C2C` and field border `#8A7D72`.
   - Type scale (desktop/mobile), easing variables, `.paper` grain, focus ring.
   - Container-query breakpoints 1180/960/700; reduced-motion defaults.
3. **Static brand assets:** logo SVGs (horizontal and stacked) and the grain tile go to `public/brand/`.
   - Source assets: `/_blob/378a…` (horizontal), `/_blob/d267…` (stacked), `/_blob/d9a5…` (grain).
   - Download with the Artifact tool (`read` with `path` = asset id; the list continues past the first 50).
4. **Icons** (`src/components/icons/`):
   - The 6 course icons (48 grid, 1.75 stroke, from `Main.dc.html` §05): `HathaIcon`, `BackIcon`, `SingingBowlIcon`, `TeensIcon`, `WheelIcon`, `SportBalanceIcon`.
   - UI icons: arrow, WhatsApp, phone, mail, menu, close, chevron, Instagram, Facebook, certificate, zoom.
5. **UI primitives** (`src/components/ui/`):
   - Buttons: `WhatsAppButton` (terracotta, WhatsApp only), `Button` (variants dark/outline/light), `Chip`, `TextLink`, `SocialButton`.
   - Small parts: `Tag`, `Eyebrow`, `IconDisc`, `Card`.
   - Images: `TreatedImage` (the 3-layer photo recipe with hover zoom) and `ContainedImage`.
   - Admin values: `AdminValue` (renders nothing when empty), `Section` (+ paper variant).
6. **Shell** (`src/components/layout/`):
   - `ContactBar` (phone, email, address, socials) and sticky `SiteHeader` (nav, `CoursesDropdown` with hover/focus and a 0.2 s close delay, `TeacherTrainingPill`, `WhatsAppButton`).
   - Full-screen `MobileMenu` (courses listed inline) and `MobileActionBar` (Termin / Anrufen / E-Mail; switches to the personal chat on the teacher-training page).
   - `SiteFooter` and `Breadcrumbs`.
7. **Payload schema** (`src/collections`, `src/globals`, `src/access/`, following "Access & permissions"):
   - `users` (auth, last-user guard; no role field yet).
   - `media` in `uploads/media/` (alt text required; sizes `feature` 600×760, `card` 440×660, `small` 330, each at 1.5×).
   - `courses`: slug, icon, tagline, badge, cardTeaser, hero, audience, steps[], benefits[], schedule[] (optional weekday/start/end), faqs[], order, SEO.
   - `price-groups`: kicker, title, description, order, blocks[]. Each block has name, badge none/popular/promo, highlighted, price, unit, inclusions[], action signup/whatsapp, `isTrial`, `showInSignupForm`.
   - `reviews`.
   - `business-settings` global (editor).
   - `technical-settings` global (site URL, default SEO/OG image, `noindex` switch, feature flags for the loader and a future cookie banner, Google Maps embed URL) and `redirects` via `@payloadcms/plugin-redirects` (seeded with the WordPress 301s).
   - All with drafts, versions and Live Preview, plus the cache hooks from "Caching".
   - The cached repository functions in `src/content/` (see "Content strategy" and "Caching").
8. **Seed** (`seed/manifest.json` + `seed/seed.ts`):
   - The manifest maps each blob id to an English file name, German alt text (taken from the design's `<img alt>`) and the pages that use it.
   - The script uploads the images and creates courses, price groups, reviews and settings from the design copy.
9. **Home page:** hero, course grid, "Neu im Studio", `TeacherCard` with seals, `PranaBand`, `ReviewList` (stacked), trial offer + `WhatsAppBand`, footer.
10. **Tests:**
    - Unit: repository mappers, `AdminValue`, price/date formatting, access rules.
    - Integration, against the test DB: access rules via the Local API with `overrideAccess: false` (anonymous reads only published docs and can't write; a logged-in user can do everything), the guardrail validations, and the cache hooks (which change clears which tags; draft saves clear nothing).
    - E2E: nav, dropdown via keyboard, mobile menu at 390, axe on the home page, visual check at 1440 and 390 against the boards.
    - E2E caching: publish a change, and the next page load shows it; a repeat load is a cache hit.
    - E2E privacy: no page requests a third-party host (the Kontakt map is covered in phase 3).
    - E2E routing: each German URL returns 200; each English URL 301s to the German one; links use the German URLs.
    - Unit: `routes.ts` href builders and the generated rewrite/redirect tables.
11. Review with the code-reviewer agent and fix CRITICAL/HIGH issues.

## Phase 2: courses overview + course template ×6 → review ✅ done

**Status:** built on 2026-11-12; signed off on 2026-11-14.
- **Routes:** `/kurse/` is static (re-rendered daily like every page). `/kurse/[slug]/` has `generateStaticParams` returning `[]`, so each course renders on its first visit and then stays cached until a publish. Unknown slugs get a 404.
- **`teacher-training` global:**
  - Fields: `startMonth` (month picker), `price`, and `teaser` {`heading`, `text`, `facts` (up to 3 value/label rows), `priceNote`}.
  - Drafts with autosave; the `teacher-training` tag. The teaser shows the price as its last fact and uses "Gesamtpreis" when the note is empty (confirmed on 2026-11-12).
  - Seeded from the design copy. Start month and price stay empty ("[Monat Jahr]" and "[Preis]" in the design).
  - Preview opens `/kurse/` until the page exists in phase 3.
- **Price on a course page:** a price block has an optional `course` relationship. The first linked block that has a price shows in that course's hero ("Yoga für Jugendliche: 45 € · Alle Preise"). The seed links the Jugend-Yoga block, but its price is still empty, so nothing shows yet.
- **"Weitere Kurse":** automatic, with no admin field. It shows the three courses nearest in admin order (the earlier one wins a tie), listed in admin order. This matches the design on 5 of 6 pages. Jugendliche shows Rücken, Klangschalen and Rad Yoga instead of the design's Hatha, Rücken and Klangschalen. Confirmed on 2026-11-12.
- **Template variants:**
  - Hero frame by photo orientation: 3:2, or 2:3 for portrait photos.
  - Audience with or without a photo.
  - Steps with or without photos.
  - Benefits as photo cards plus a ticked list, with an optional side photo.
  - The schedule sits inside the trial panel. With no trial offer it gets its own panel (not in the design), and it is hidden while empty. Confirmed on 2026-11-12.
- **From the Phase 1 review, done:** `getCourse` checks the slug against `getCourses()` before it touches the per-slug cache entry.
- **404s in the route cache — decided A (2026-11-12); restart follow-up decided (a), built in the hosting phase:**
  - Next caches the 404 render of every unknown `/kurse/<slug>/`. With default settings it is written to `.next/server/route-cache` (about 100 KB per slug), so random URLs grow the disk. The entry is tagged `courses`, so a later publish of that slug clears it.
  - `next.config.ts` now sets `experimental.isrFlushToDisk: false`. Route and data cache live only in the 50 MB in-memory LRU. Verified: a repeat unknown slug is a memory `HIT` and nothing is written to disk. The 64 E2E tests still pass, including publish-then-reload.
  - Side effects:
    - `scripts/clear-data-cache.mjs` becomes a harmless no-op, because data-cache files on disk are no longer read.
    - Verified side effect: after a server restart, pages prerendered at build (`/`, `/kurse/`) serve their build-time HTML as a cache hit until the daily re-render. Edits published after the last deploy disappear from those pages until then. Next keeps its cleared-tags list only in memory, and with A the newer render was never on disk. Course pages are not affected; they render fresh after a restart.
  - Follow-up, decided (a) on 2026-11-12: a secured route handler that marks every cached page stale, called by the container start script before the warm-up. It is built in the hosting phase (see "Hosting").
- **Fixed after the gate (2026-11-12): new courses could not be published.** The slug was only generated on create, but the admin's first autosave creates an untitled draft. Now the slug follows the title until the first publish; see "Course URL slugs". Duplicating a course gives the copy `<slug>-copy`, and the slug then follows the new title. Covered by integration tests (autosave flow, untitled drafts, lock after unpublish, duplicate, script rename) and two admin-UI E2E tests (new course; duplicate, rename, publish, then the URL answers 200).
- **Tests:**
  - 318 unit and integration tests (after the slug fix; 312 at the gate) (coverage 97% statements, 92% branches).
  - 66 E2E tests (64 at the gate, plus 2 admin-UI tests). They cover every course rendering with breadcrumbs, canonical and related courses; FAQ toggling by mouse and keyboard; the schedule hidden when empty and shown after a publish; 404 on repeat visits; and a course-page cache hit. axe runs on the overview and all six courses, plus screenshots at 1440 and 390.
- **Review:** one code-reviewer pass found 0 CRITICAL and 0 HIGH issues.
  - Fixed: M1 (assert the course-page cache tags, plus a comment), M2 (course grids are now `ul`/`li`), M3 (duplicate "Kurszeiten" label in the no-trial panel).
  - M4 is confirmed; see the open item above.
  - L2 (draft-mode auth runs once per content read during admin preview) could be memoised with React `cache()`. It only affects preview. L5 is already covered.
- **Notes:**
  - Heading accents no longer auto-hyphenate inside a name ("Es-sen-Borbeck").
  - After schema changes the dev DB needs a push (`pnpm dev` once) before `pnpm build`, which prerenders `/` against it.
  - The dev DB has the new schema but not the new seed data. `pnpm seed` fills the teaser and the Jugend-Yoga link, but it resets admin edits.

- `CoursesPage`: hero, photo cards, "Was benötige ich?", `TeacherTrainingTeaser`, trial offer.
- `CoursePage` (`[slug]`): one template with hero, audience, steps, benefits, optional `CourseSchedule`, `TeacherCard`, `TeacherTrainingTeaser`, `FaqList` (`details`/`summary`), related courses.
- Add the `teacher-training` global, which the teaser needs (price, start month, facts).
- Breadcrumbs, `generateStaticParams`, metadata.
- Tests for each piece (E2E: every course renders, FAQ toggles, schedule hidden when empty).
- **From the Phase 1 review:** `getCourse` caches `null` for any well-formed unknown slug under `course:<slug>`, with no expiry. Before the course route goes live, check the slug against `getCourses()` first, so random URLs can't grow the cache.

## Phase 3: remaining pages, forms, motion → review ✅ done

**Status:** built on 2026-11-13; signed off on 2026-11-14. The user committed it ("phase 3 complete").
- **Pages:** Über uns, Yogaausbildungen, Mitgliedschaft & Preise, Anmeldeformular, Kontakt, Impressum, Datenschutz and the 404 page are all static, re-rendered daily and cleared on publish. `error.tsx` and `global-error.tsx` use the 404 layout with a reload link.
- **New content types:**
  - `downloads` collection: PDF only. A tag says where a file is used (e.g. the contract on the pricing page), and each tag may be used once.
  - `legal-notice` and `privacy-policy` globals: Lexical, with drafts and an "updated on" date.
  - `teacher-training` gains weekends, topics, requirements, certification and a flyer.
  - The schema is pushed to the dev DB. The new seed data is not, because `pnpm seed` resets admin edits.
- **Decisions made while building:**
  - **Forms send nothing (as decided).** The signup and contact forms validate on submit and show an `ErrorSummary` that takes focus. The signup form also checks the IBAN checksum. Without JavaScript the send button stays disabled with a `noscript` note.
  - **No plan, no form.** If no price block is marked for the signup form, the page shows a note and the WhatsApp group instead of a form nobody could send.
  - **Bank fields.** Choosing "Überweisung" hides the bank fields, and their errors leave the summary.
  - **Legal placeholders.** A block that still contains a `[placeholder]` is hidden, and the page says the text is being prepared. The seed fills both pages with placeholders, so both show that note today.
  - **Redirects:**
    - Old addresses answer 308, because Next's `permanentRedirect` uses 308. Search engines treat it like a 301.
    - The admin refuses a redirect to its own address and one that would close a loop (A → B → A).
    - A stored self-redirect is ignored at read time and answers 404.
    - Publishing a redirect clears the cached 404 of that address.
  - **Known Next quirk.** On the first render of an old course address (the cache miss), Next sends the `Location` header twice with the same value. Cached hits send it once. Browsers accept identical copies; the E2E test checks every copy.
  - **404 title.** The 404 routes throw `notFound()` from `generateMetadata` too. Otherwise the client swapped "Seite nicht gefunden" for the default title after hydration.
  - **Sitemap and robots.** The sitemap is empty while `noindex` is on. robots.txt then blocks everything; with it off, it allows `/`, blocks `/admin/`, `/api/` and `/next/`, and names the sitemap.
  - **Intro loader.** It is built but off: `featureFlags.introLoader` is seeded false. The E2E test switches it on, checks that it runs once per session, and switches it off again.
  - **Motion.** All motion is off under `prefers-reduced-motion`. E2E runs with reduced motion, except the motion spec.
  - **Certificate buttons.** Their accessible name starts with the visible "Vergrößern" (axe `label-content-name-mismatch`).
- **Fixed on the way:**
  - Phase 3's stylesheets changed the CSS Module load order, so the header CTA stopped hiding at ≤700 px and covered the menu button. It is now scoped to `.actions` (higher specificity).
  - The Kontakt details list put icons straight into `dl`, which is invalid. The icon now sits inside the `dt`.
- **Tests:**
  - 437 unit and integration tests (coverage 97.5% statements, 91.7% branches).
  - 163 E2E tests, all passing. They cover:
    - every new page answering 200 with its heading and canonical, and no visible placeholders
    - forms: all errors at once, summary links, IBAN checksum, the transfer switch, success focus, and the no-JS state
    - the lightbox: wrap-around, focus trap, Escape returns focus
    - the map: no Google request before "Karte laden"
    - 404s, old-URL redirects, and a redirect replacing a cached 404
    - sitemap and robots with `noindex` on and off
    - motion, including reduced motion and the intro flag
    - the no-JS mobile menu
    - axe on every page, with errors shown and the lightbox open
    - screenshots at 1440 and 390
- **Review:** one code-reviewer pass found 0 CRITICAL and 0 HIGH issues.
  - Fixed:
    - the summary keeps hidden bank fields
    - the signup form has no plans to offer
    - redirect loops
    - `safeHref` accepted backslash and control characters in paths
    - the IBAN copy button did not reset after a failed copy
    - the sitemap was filled under `noindex`
    - a dead class on legal sections
  - Left as is: the intro loader stays behind its flag. One low note was justified as built.
- **Open client items (before launch):**
  - Google Maps embed URL (Kontakt shows only the route link until it is set)
  - Impressum and Datenschutz texts
  - teacher-training dates, prices, texts and certification, plus the flyer PDF
  - the contract PDF (the pricing page hides the download until one is uploaded)
  - the WhatsApp group invite link
  - sending the forms by email (needs the email adapter)

**Decided before the start (2026-11-12):**
- **Forms stay UI only in Phase 3.** Anmeldeformular and Kontakt validate and show a success state but send nothing. Sending (email through a Payload email adapter, which "forgot password" needs too) is a before-launch item.
- **Mobile menu without JavaScript:** until hydration, the menu button is a plain link to an anchor at the footer navigation, which already lists every page. After hydration it opens the dialog as today.
- **Error pages:** `error.tsx` and `global-error.tsx` reuse the 404 layout (`Fehler-404.dc.html`) with their own German copy, "Etwas ist schiefgelaufen", and a reload link. The design has no separate board for them.
- **`AboutPage`:** gallery and certificate `Lightbox` (keyboard, focus trap, counter).
- **`TeacherTrainingPage`:** "Fragen per WhatsApp" opens the personal chat; `MobileActionBar` switches.
- **`PricingPage`:** price groups; signup steps; `downloads` collection (contract); bank details with `IbanCopyButton`.
- **`SignupFormPage`** (UI only):
  - Fieldsets 1–3; the plan select is fed by blocks with `showInSignupForm`.
  - Payment radio cards that toggle the IBAN fields; consent checkbox.
  - Validation on submit; an `ErrorSummary` that takes focus and links to each field; success state; IBAN checksum validation.
- **`ContactPage`:** UI-only form; `MapConsent` with the Google Maps embed loaded after a click (see "Map"). E2E: no request to Google before the click, the iframe after it.
- **Legal pages and 404:** `legal-notice` and `privacy-policy` as rich-text (Lexical) globals; `NotFoundPage`.
- **Sitemap and robots.**
- **Error pages (from the Phase 1 review):** `global-error.tsx` and `error.tsx` with German copy and a reload link, in the 404 layout (see "Decided before the start"). Today a database outage shows Next's default 500 page.
- **Mobile menu without JavaScript (from the Phase 1 review):** the menu button needs hydration. Until then it links to the footer navigation (see "Decided before the start").
- **Motion:**
  - `ScrollReveal`: fade over 0.7 s, rise 28 px over 1 s, 80 ms stagger, plays once.
  - First-visit `IntroLoader` (≤1.2 s) and 240 ms page crossfade (View Transitions).
  - Prana breath ring (8 s cycle).
  - Everything off under `prefers-reduced-motion`.
- Tests and code review.

## Phase 4: staging on the DigitalOcean droplet → review ✅ done

**Status:** built on 2026-11-14; deployed and signed off on 2026-11-15. The user ran `docs/DEPLOY.md` (steps 1–8) and merged to `master`, which deployed.
- **Live:** `https://pranayoga.pickmajob.cc`, behind the shared login, with the first load restored and the client's admin account created. Memory after warm-up: app 207 MB, database 35 MB.
- **Changed during the rollout:**
  - The address moved to `pranayoga.pickmajob.cc`, because the client's DNS can't be reached (see "Address" under "Staging on DigitalOcean first").
  - CI: `package-manager-cache: false` on `actions/setup-node@v5`. Its automatic pnpm cache ran before Corepack had installed pnpm, and both jobs failed.
- **Not checked yet on the droplet:** uploads, Live Preview, and the first nightly backup (`ls ~/app/backups`).
- **What's built:**
  - Standalone build plus a `Dockerfile` that only packages it.
  - The startup scripts in `docker/`: start, refresh and warm-up, the forwarder, the health check.
  - `/next/health/` and `/next/refresh/`, and the first migration in `src/migrations/`.
  - On the server: `deploy/compose.yml`, `deploy.sh`, `backup.sh`, `restore.sh` and the nginx block.
  - `scripts/first-load-export.mjs` and the CI workflow `.github/workflows/deploy.yml`.
  - The runbook `docs/DEPLOY.md`.
- **Decisions made while building:**
  - **One process at start-up.** `docker/start.mjs` loads Next's `server.js` in-process; a separate child process cost about 55 MB.
  - **The public port opens only after the refresh.**
    - Next listens on `127.0.0.1:3001` inside the container. A plain TCP forwarder opens the published port 3000 once `/next/refresh/` has succeeded, and the warm-up then runs.
    - So no visitor ever sees the pages CI prerendered from its empty database. Nobody outside the container can reach the refresh route before the start-up refresh.
    - While the port is closed, nginx answers 503 with "Die Vorschau wird gerade aktualisiert".
  - **Healthy means:** refresh and warm-up done, and `/next/health/` answers 200 (it runs a database query).
    - `deploy.sh` waits up to 420 s, but gives up at once if the app exits or restarts. Then it rolls back to the `:previous` image.
    - It keeps two local tags, `pranayoga-app:current` and `:previous`; each image's revision comes from its OCI label.
  - **Migrations.**
    - The first migration is `20261114_135648_initial`. The image runs pending migrations on start (`PAYLOAD_MIGRATE_ON_START=true`, set only in the Dockerfile). Dev and tests keep pushing the schema.
    - `PAYLOAD_DB_PUSH=false` turns the push off for the first-load export.
    - CI fails when the schema changed without a migration (`migrate:create --skip-empty` plus `git status`).
  - **Standalone tracing.**
    - `staticDir` uses `path.resolve(getMediaDir())` without an explicit `process.cwd()`. With it, Turbopack copied the whole project into the standalone folder (196 MB, `.env` included); now it's 50 MB.
    - sharp's libvips needs `outputFileTracingIncludes`, or every upload fails on Linux.
  - **CI:**
    - It builds against a Postgres that only the migrations have built, so the build also proves the migrations are complete.
    - It smoke-tests the image on an empty database and pushes only on `master`.
    - The deploy job hands its own token to the droplet on stdin. Checkouts don't keep the token in `.git/config`.
    - Shell scripts pass shellcheck.
  - **Uploads:**
    - The container's `node` user owns `uploads/`. Every start, and every backup, re-applies the ownership and makes the files readable, so `pranayoga` can archive them from the host.
    - Other users can't reach them, because `~/app` is 700.
  - **One lock** for deploy, rollback, restore and backup. A deploy waits up to 10 minutes for a running restore; the nightly backup waits up to an hour. `restore.sh` asks for confirmation before it takes the lock.
  - **`restore.sh` safety:**
    - It backs up the current state first and restores into a separate database.
    - It refuses dumps without migration records, and dumps from a schema-push database (batch −1 row).
    - Only then does it swap the databases.
  - **First load:**
    - `pnpm first-load:export` builds a fresh database from the migrations, seeds it, and writes the folder `restore.sh` reads.
    - A dev dump won't do, because dev pushes the schema.
  - **nginx block:**
    - Shared login over the whole site, and `X-Robots-Tag: noindex, nofollow` on every answer.
    - `/next/refresh` answers 404 from outside.
    - 16 MB uploads.
    - The login header is stripped before the app.
  - **Firewall (runbook step 6):**
    - Only nginx (`www-data`) and root may connect to port 3100.
    - `pranayoga` may not query DigitalOcean's metadata service.
    - Tested with UFW in an Ubuntu 24.04 container.
  - **Memory:** measured locally after warm-up: app about 163 MiB, database about 61 MiB. Limits are 512 MB and 192 MB; the Node heap is capped at 320 MB.
- **Verified locally:**
  - The Linux build (CI simulation in `node:24.22.3-trixie-slim`): drift check, migrate, build, libvips included.
  - The image with `deploy/compose.yml`:
    - First start on an empty database: migration, refresh, warm-up.
    - The public port refused until the refresh, then 200, then healthy.
    - Six courses after a restore.
  - Scripts:
    - `restore.sh` end to end, and its refusals (no answer, no migrations, dev row).
    - `backup.sh`.
    - `wait_healthy` failing within a second on a crashing start.
    - `deploy.sh` input validation, `status`, rollback.
  - The lock, in Ubuntu: wait, give up, nested run.
  - The nginx block in nginx 1.28: 401 without the login, 503 with the note, 404 on `/next/refresh/`, noindex everywhere.
  - Commands checked:
    - the generated basic-auth password;
    - the secret fill-in without exposing secrets in process lists;
    - the smoke test's escaping of the login;
    - the PowerShell password prompt.
- **Not verified yet (needs the droplet or GitHub):**
  - rootless Docker itself: the AppArmor profile, memory delegation, ownership of `uploads/` through subuids;
  - certbot;
  - the real GitHub Actions run;
  - the forced-command SSH key;
  - UFW on the droplet;
  - Live Preview and uploads behind the shared login;
  - memory under load.
- **Review:** a code-reviewer and a security-reviewer pass found 0 CRITICAL issues.
  - Fixed:
    - Build-time pages were served until the refresh. The public port now opens after it.
    - A crash-looping start waited the full 420 s.
    - `restore.sh` held the lock while it waited for confirmation.
    - Backups weren't serialized with restores.
    - `uploads/` could become unreadable for backups.
    - A refresh route that threw on a bad env answered with a bare 500 instead of the route's own JSON error.
    - Failed images weren't pruned after a rollback.
    - Generated secrets appeared in process lists.
    - The seed password landed in PowerShell history.
    - The checkout token was readable by dependency scripts.
    - The smoke test broke on quotes or backslashes in the shared password.
    - Added the firewall rules, `no-new-privileges` on the app, and the shellcheck step in CI.
    - Smaller fixes: a wrong concurrency comment, the CRLF check, and the unused `# syntax=` line.
  - Left as is:
    - An image is pushed to GHCR before E2E finishes. Deploys still wait for every check.
    - Actions are pinned to tags, not SHAs. They are first-party only.
    - `/next/health/` has no rate limit; it's behind the shared login here, and Caddy limits it on OVH.
    - Older SHAs aren't refused on redeploy; that only happens when a run is re-run by hand.
- **Tests:**
  - 490 unit and integration tests pass (coverage 97.6% statements, 91.6% branches). New tests cover the refresh handler, rate limiter, health handler, warm-up list, startup sequence, forwarder and env flags.
  - 163 E2E tests passed before the review fixes; none of those fixes touch the pages.
  - Lint, typecheck, Prettier and shellcheck are clean.
- **Answered by the user (2026-11-14):**
  - The domain `pranayogastudio.de` is right.
  - UFW allows SSH port 2222 from anywhere, so GitHub's runners connect directly; no tailnet.
  - The user protects `master` in GitHub (`docs/DEPLOY.md`, step 5).

**All decisions made (2026-11-14):** rootless Docker for `pranayoga`, behind the droplet's nginx, at `pranayoga.pickmajob.cc` (changed 2026-11-15 from `vorschau.pranayogastudio.de`). See "Staging on DigitalOcean first".

The setup decisions are under "Hosting" → "Staging on DigitalOcean first". The user runs every step on the droplet and in GitHub: the command guard blocks `ssh`, `scp` and `docker push` here, and git stays read-only. `docs/DEPLOY.md` (step 10) is the runbook for those steps.

1. **Production build:** `output: 'standalone'` in `next.config.ts`. A Dockerfile packages the build made in CI: Node 24, a non-root user, sharp. Add a health route (`/next/health`) that answers 200 once the database responds.
2. **Migrations:** create the first Payload migration in `src/migrations/` and run it when the app starts (Payload's `prodMigrations`; confirm with docs-lookup). Dev keeps the schema push. From now on, every schema change ships with `pnpm payload migrate:create`.
3. **Build in CI against a throwaway Postgres** that only the migrations have built (no push). `pnpm build` prerenders pages from the database, so this also proves the migrations are complete.
4. **Startup refresh and warm-up** (decided in Phase 2):
   - A secured route handler marks every cached page stale: a secret from env, constant-time compare, POST only, rate-limited.
   - The container's start script calls it, then a warm-up requests every public page.
   - The warm-up builds its own URL list from the routes and the published courses, because the sitemap stays empty under `noindex`.
   - Both call `localhost` inside the container, so the shared login doesn't block them.
5. **Staging compose file:**
   - App plus Postgres. Postgres sits on an internal network only, and the app listens on `127.0.0.1:<free port>`.
   - No Caddy here, because the droplet's nginx is the proxy. The OVH phase adds Caddy in a second compose file.
   - Memory limits on both containers, and Postgres tuned small (`shared_buffers`, `max_connections`).
   - `uploads/` is bind-mounted.
   - Restart policies, and log rotation so logs can't fill the 25 GB disk.
6. **Proxy:** a server block in the droplet's nginx with:
   - the shared login (basic auth);
   - `X-Robots-Tag: noindex`;
   - `client_max_body_size 16m`;
   - HTTPS through certbot for `pranayoga.pickmajob.cc`.

   Run `nginx -t` before every reload, because the other sites share this nginx.
7. **Deploy script on the droplet** (`deploy.sh`):
   - Pulls the new image, restarts the app and waits for the health route.
   - Keeps the previous image for rollback and prunes older ones.
   - The SSH key GitHub uses can run only this script (`restrict,command=` in `authorized_keys`).
8. **GitHub Actions** (`.github/workflows/deploy.yml`), on push to `master`:
   - Lint, typecheck, unit + integration tests, and E2E against a Postgres service.
   - Then the build, the image pushed to GHCR, the deploy over SSH and a smoke test through the shared login.
   - One deploy at a time. The image is pulled with the job's own token, so the droplet stores no long-lived GitHub token.
9. **Data:**
   - Export and import scripts: a `pg_dump` plus an `uploads/` archive. They do the first load (a fresh local seed → staging) and later the move (staging → OVH).
   - After the first load the seed never runs on staging (its guard already refuses non-local databases).
   - Nightly backups on the droplet, keeping 7. The runbook has the command to download the latest one to the user's PC.
10. **Runbook** `docs/DEPLOY.md`:
    - one-time droplet setup: a snapshot first, rootless Docker for `pranayoga`, the nginx block;
    - GitHub secrets, first load and deploy;
    - rollback, backup download and restore;
    - the OVH move.
11. **Tests and review:**
    - Unit tests for the refresh route (secret, method, rate limit) and the warm-up URL list.
    - A CI run on a branch before the first real deploy.
    - Then code-reviewer and security-reviewer passes.
    - Verify on the droplet: admin login, Live Preview and uploads behind the shared login; memory under load (`docker stats`).

## Client feedback round 1 (decided 2026-11-30): Phases 5–8
The client sent her first feedback round: two annotated PDFs plus source images in `feedback-dont-commit/`. That folder is never committed. `feedback-dont-commit/editable-parts` is ignored for now.

Working rule, replacing the earlier price rule: easy changes are done; hard ones are raised with the user first.

**Agreed decisions:**
- **Roles:** see "Access & permissions".
- **Neu im Studio:** driven by courses. Each course gets "Auf der Startseite ankündigen" plus an announcement line, and the editor manages it.
- **Psychologisches Yoga:**
  - 35 € everywhere; her course text's 30 € is changed to match.
  - The hero uses an existing photo until she sends one.
  - Folie 4 goes into a new optional free-text section in the course template.
- **Card text:** one per course. Where she sent several, the overview version is used.
- **EasyWeek:** `https://yoga-essen.easyweek.de/`, only on the "Online anmelden" buttons on Preise. Elsewhere her EasyWeek sentences appear without a link.
- **WhatsApp:**
  - Every WhatsApp button opens her **personal chat** (`personalChatUrl`, today `https://wa.me/491755830372`). We swap it in Studio-Daten when she sends her link.
  - Every "Gruppe" mention disappears, and the group-link field is removed.
- **Hidden forms:**
  - The Anmeldeformular is hidden: footer link removed, out of the sitemap, and `/anmeldeformular/` redirects to `/preise/` with a temporary 307.
  - The contact form on Kontakt is hidden; the page itself stays.
  - Both forms sit behind feature flags in Technik, so we can bring them back without a deploy.
- **10er-Karte:** valid for 14 weeks, in both the price list and the Teilnahmebedingungen.
- **Vertrag:** stays a download; the file is swapped for her new `Prana Yoga Vertrag.pdf`.
- **Teilnahmebedingungen:** a text section at the bottom of Preise, just above the footer, as admin-editable rich text.
- **Curriculum image ("Yoga Teacher Ausbildung 200"):**
  - Goes on the right side of the green "Ihr Zeitinvestment" band, replacing the weekends list and "Die genauen Termine…".
  - Zoomable, and the editor can swap it.
  - The `weekends` field is removed.
- **New flyer ("Yoga Teacher Training 200"):**
  - Replaces the current one, and the editor can swap it (the image field in the Yogaausbildung global).
  - The separate flyer PDF in Downloads is retired, so "Flyer öffnen" opens the full-size image.
- **Home teacher card:** her "Über mich" paragraphs plus her quote. "Philosophie" stays on Über uns only.
- **Home Ausbildung teaser:**
  - lead: "Prana Yoga – die einzigartige Hatha-Yogaschule … RYS®"
  - teacher line: "Liudmyla Schiemann (E-RYT 500)"
  - the "Zweisprachig" fact uses her short sentence
- **Wording:** her wording is used exactly as sent, with two fixes: the Rücken lead ends "…und Rückenschmerzen vorbeugen" (her text was cut off), and the Psych price is 35 €.
- **Staging content:** entered with an idempotent update script, tested locally first; the seed is updated to match.

**Where her texts go.** Exact wording is copied verbatim from `Prana Yoga 1.pdf` and `Prana Yoga 2 pages.pdf`. `pdftoppm` isn't installed, so render the pages with PyMuPDF in a scratchpad venv. Anything not listed stays as it is.
- **Site-wide:**
  - The WhatsApp button label is "Schreib uns auf WhatsApp".
  - Every "WhatsApp-Gruppe" sentence becomes her EasyWeek sentence.
  - The medical note is "Bei gesundheitlichen Bedenken halten Sie bitte vorab ärztliche Rücksprache."
- **Home:**
  - H1: the full quote "Ein gesunder Geist in einem gesunden Körper und wo das alles zusammenpasst, wohnt auch die Seele gern."
  - Lead: "Yoga-Kurse für jedes Alter und jedes Erfahrungsslevel."
  - Course intro: "Der Kurs ist für alle geeignet – unabhängig von Alter, Beruf oder Erfahrungsslevel."
  - Course grid: Jugendliche is gone (unpublished) and Psychologisches Yoga appears.
  - Neu im Studio: one announcement, "Bald startet ein neuer Gruppenkurs: Psychologisches Yoga – Erwecke deine Lebensenergie."
  - Prana band: her new text, and Über uns uses the same text.
  - Teacher card: her "Über mich" paragraphs plus her quote, and a 4th seal (RYS 200).
- **Kurse overview** (card text = the overview version; "Für wen" per card):
  - Hatha: "Für alle geeignet"
  - Rücken: "Generation 50+"
  - Klangschalen: "Für alle geeignet"
  - Psychologisches Yoga: "Erwachsene", badge "Demnächst"
- **Hatha:**
  - Für wen: new.
  - 01 Atmung: new text.
  - 02: "Posen" becomes "Asanas", with a new text.
  - 03 Meditation: unchanged.
  - The 4 benefits are rewritten; the extra benefit rows below them stay.
- **Psychologisches Yoga:**
  - Intro: its opening sentences become the hero lead (up to the 320-character limit). The rest opens "Weitere Infos", ahead of Folie 4 (decided 2026-12-01).
  - Folie 2 → Für wen.
  - Folie 3 (3 principles) → the steps.
  - Folie 4 ("Was dich erwartet", the invitation, duration, "Jetzt zum Kurs anmelden!") → "Weitere Infos".
  - Duration about 90–100 min, once a week.
- **Rücken:**
  - Hero lead: her text, completed with "…und Rückenschmerzen vorbeugen".
  - Für wen: new.
  - Steps heading "Für einen gesunden Rücken und mehr Beweglichkeit" with 4 items.
  - "Wirkung von Rücken-Yoga" with 4 items.
- **Klangschalen:**
  - Hero lead: her "Klang und Frequenzen" paragraph.
  - Für wen plus quote; the note.
  - 3 steps: Achtsamkeit, Tiefenentspannung, Klang und Frequenzen.
  - 4 Wirkung items.
  - FAQ: 4 answers updated and 1 new question.
- **Rad Yoga:**
  - The eyebrow "Kurs · Neu" loses "Neu".
  - 4 steps; 04 becomes "Entspannung".
  - "Wirkung von Wheel Yoga" with 4 items: Kraft, Flexibilität, Balance, Körperhaltung.
  - The Neu badges are removed from Rad Yoga and Sport Balance.
- **Yoga Sport Balance:**
  - "Für:" becomes "Alle, die eine sportliche Herausforderung suchen."
  - The booking sentence follows the EasyWeek change.
  - New Ausdauertraining text.
  - New "Flexibilität und Fokus" text.
- **Über uns:**
  - The "Weg zum Yoga" body becomes her 5 paragraphs plus "Prana Yoga – wo Energien zusammenfließen."; the heading, the Ausbildung line and the facts column stay.
  - Philosophy quote: "Wo die Lebensenergie frei durch den Körper fließt, befreit sich die Seele von ihrem Leid."
  - Qualifikationen: +4 certificates.
- **Yogaausbildung:**
  - Hero: "200-Stunden-Yogalehrerausbildung bei Prana Yoga", with her new lead.
  - New block "Professionelle Yogalehrerausbildung", with the tagline "Liebe, was du tust…" and the "Unsere Akkreditierungen" gallery.
  - The bilingual text gets her small wording change.
  - "Was Sie lernen" becomes "Was du lernst", with 6 topics.
  - Costs: 2,500 € including materials; 1,000 € at signup; the rest within 5 months; instalments by agreement; Yoga 3×/Woche for 160 €.
  - 4th requirement: at least 3 classes a week.
  - Zertifizierung: "Nach erfolgreichem Abschluss erhältst du…", plus the Musterzertifikat.
- **Preise:**
  - Lead: "Investieren Sie heute in Ihre Gesundheit…".
  - Prices as listed in Phase 8; "3× pro Woche" becomes "Ohne Limit".
  - The Psych group: "Exklusives Kurskonzept".
- **Kontakt:**
  - Lead: "Am schnellsten erreichst du uns über WhatsApp. Telefon und E-Mail sind genauso willkommen."

**Her files** (`feedback-dont-commit/`):

| File | What it is |
|---|---|
| `WhatsApp Image 2026-11-29 at 06.56.25.jpeg` | Musterzertifikat |
| `… (1).jpeg` | Curriculum "Yoga Teacher Ausbildung 200" (9 blocks), for the green band |
| `… (2).jpeg` | New flyer "Yoga Teacher Training 200" |
| `certificate.jpeg` | Yoga Alliance info card (E-RYT 500, YACEP, E-RYT 200) |
| `certificate-2.jpeg` | Ukrainian Yoga Alliance registration |
| `Prana Yoga Studio Essen - RYS 200 Certificate.pdf` | YA RYS 200 registration |
| `Liudmyla certificate.pdf` | Namaste Yoga India 300 h (check when rendering) |
| `RYS200.png` | RYS 200 seal |
| `Prana Yoga Vertrag.pdf` | New contract |

The QR code for the accreditation gallery is cropped from her PDF.

**Estimate:** about 4–5 days for Phases 5–8. The largest parts are Phases 6 and 7.

## Phase 5: roles (admin / editor), ~1 day

**Status:** built on 2026-11-30; waiting for review. Not committed (branch suggestion: `feat/editor-role`).
- **Changed from the plan while building:**
  - **Course slug:** hidden from the editor with `hideFromEditor`, but not locked with field access. Payload checks field access *after* `beforeValidate` hooks and puts the stored value back, which would throw away the slug the hook makes from the title (a new course would keep an empty slug). The slug hook already is the lock: it fixes the slug at the first publish (since 2026-12-01 it takes a typed slug before that and refuses one after; see "Course URL slugs").
  - **Restoring versions:** admin only on Preisgruppen and Yogaausbildung (`src/access/restore.ts`, a `beforeOperation` hook). Restoring a global version skips field access and hooks, so it would bypass every lock. She still sees the version history; "Wiederherstellen" answers with a German message.
  - **`curriculumImage`** doesn't exist yet. Phase 7 adds it to Yogaausbildung without `adminOnly`, so the editor sees it.
  - **Hidden collections and globals:** `readVersions` is admin only too. Redirects `read` became admin only; the site and the validators read them with `overrideAccess`.
  - **Kurse list:** the default columns no longer include the slug (admins can add it back with the column picker).
  - **Price groups:** besides the array controls, the admin CSS also hides the note about the trial lesson above the lines for the editor.
  - **Types:** fields with field access are optional in `payload-types.ts` (e.g. `teaser`, `blocks`); two call sites got `?.`.
- **Labels:** role options "Administration" / "Redaktion". The Medien collection's admin label is "Bilder".
- **Dev database:** the schema push gives existing rows the default `editor`, so the one existing dev account was set to `admin` by hand (same as the migration does on servers).
- **Tests:** `tests/unit/cms/roles.test.ts`, `tests/unit/components/admin.test.tsx`, `tests/int/roles.int.test.ts`, `tests/e2e/editor.spec.ts`. Vitest 547 + new int cases green (coverage 97.8 % statements, 92 % branches); Playwright 167 passed; the CI migration drift check finds nothing.
- **Known limits (from the code review, accepted):**
  - **Admin drafts:** her publish takes the whole latest draft live. If we leave an unpublished draft on a price group or on Yogaausbildung, her next price change publishes it too. Admins publish or discard their drafts there right away.
  - **Last admin:** the guards count admins per document, so one bulk request that demotes or deletes several admins at once could leave none. Only admins can send it; don't bulk-edit admin accounts.
  - **Slug on create:** through the REST API (not the admin, where the slug is hidden) she could send her own slug for a new course. It's still slugified and unique and lives under `/kurse/`, so it can't shadow another page.

- **Access helpers:** `src/access/index.ts` gets `isAdmin`, `isAdminField` and `hideFromEditor`, all built on `hasUser`. `isLoggedIn` stays as "editor or admin". Collections and globals keep using only these helpers.
- **Hide-and-lock pattern** (see "Access & permissions") on: Courses `slug`, Users `role`, and the PriceGroups and TeacherTraining fields below.
- **`src/collections/Users.ts`:**
  - **Role field:** `role` select (`admin` | `editor`), required, default `editor`. Only admins can update it.
  - **Access:**
    - read and update: admins see everyone; an editor sees only herself.
    - create and delete: admin only.
    - The collection is hidden from editors in the nav; she uses the Account view.
  - **Hooks:**
    - The first user is always `admin` (create-first-user).
    - Extend `preventDeletingLastUser` so the last admin can't be deleted or demoted.
- **Courses:** delete becomes admin only; everything else stays `isLoggedIn`.
- **Media:** delete becomes admin only.
- **PriceGroups:**
  - create and delete: admin only.
  - update: logged in.
  - Every field except `blocks` and `blocks[].price` uses the hide-and-lock pattern.
  - A custom `RowLabel` shows each line's name and unit ("1× pro Woche · pro Monat").
  - New hook `enforceEditorPriceOnly` (beforeChange, in its own file beside `trialRule.ts`). For non-admins it rejects any change to:
    - row count, ids or order
    - any non-price value

    The rejection is a German `ValidationError`: "Sie können nur die Preise ändern…".
  - **UI:**
    - Payload passes an array's read-only flag down to its children (`@payloadcms/ui` 3.93), so `blocks` stays updatable.
    - A small admin provider sets `data-role` on `<html>`.
    - Admin CSS hides the add, remove, duplicate, row-menu and drag controls in price groups for `editor`.
    - Default list columns are title and status.
- **Hidden from editors** (`admin.hidden` plus admin-only create, update and delete): Reviews, Downloads, Redirects (plugin override), BusinessSettings, LegalNotice, PrivacyPolicy, TechnicalSettings, and the new PageTexts.
  - Public reads stay as they are, because the site reads them anonymously.
- **TeacherTraining global:**
  - update: logged in.
  - Every field except `price`, `deposit`, `membershipDiscount`, `curriculumImage` and `flyer.image` uses the hide-and-lock pattern.
- **Migration:** `pnpm payload migrate:create` adds `users.role`. It also sets **every existing user to `admin`**, so we don't lock ourselves out; the client is switched to `editor` in Phase 8.
- **Tests:**
  - int, Local API with `overrideAccess: false` per role:
    - an editor/admin matrix for every collection and global
    - price-only hook cases
    - an editor save keeps hidden values, including required ones
    - last-admin guard
  - E2E as editor:
    - the nav shows only Kurse, Preisgruppen, Medien and Yogaausbildung
    - no read-only field appears
    - she can change a price but can't add a row
    - she gets 403 on hidden collections

## Phase 6: page texts into the admin, ~1–1.5 days

**Status:** built on 2026-12-01; waiting for review. Not committed (branch suggestion: `feat/page-texts`).
- **Changed from the plan while building:**
  - **Components:** they now get their texts as props instead of importing the copy modules (TeacherCard, SealList, CourseHero, SignupWays, AboutStory, PhilosophyQuote, BilingualBlock, TrainingDates). That's how the merged copy reaches them; the markup is the same.
  - **Merge rules:** a text that is empty, only spaces or still has a `[…]` placeholder shows the code copy. An accent heading (text plus italic part) and the philosophy quote count as one unit: once the text is set, an empty accent means "no italic part". An empty paragraph or fact list shows the code's list.
  - **Seals:** each row is image + `title` (required, e.g. "E-RYT 500") + `issuer` (optional, "Yoga Alliance"). Seals and certificates moved out of the code (`mediaRefs.ts`) into the global; the seed fills them.
  - **Kursseiten:** two hints, `bookingHint` (hero) and `trialHint` (trial panel and schedule), shared by all course pages.
  - **Über uns Prana band:** now shows the Startseite Prana text (one field for both, as planned). Before, the two texts differed slightly.
  - **New texts that start empty:** the story's closing line and the professional block's tagline show nothing until filled in.
  - **Yogaausbildung professional block, accreditations, sample certificate and the Preise terms:** admin fields and content-layer data only; Phase 7 renders them. The sample certificate field is `certificateImage` (not `sampleCertificate`), because the longer name made a Postgres foreign-key name over the 63-character limit. The accreditation array has `dbName: page_texts_accreditations` for the same reason.
  - **Certificate alt text:** optional; falls back to the image's own alt text.
  - **Defaults are stored on first save** (Payload's `defaultValue`): once the global is saved, later changes to the code copy don't show for fields with a stored value. Texts change in the admin from now on; a re-seed resets them.
- **Access:** update and version history admin only, hidden from the editor; visitors read only the published version.
- **Dev database:** schema pushed by starting `pnpm dev` once. The global is unpublished there, so pages show the code copy and **no seals or certificates** until someone fills and publishes Seitentexte.
- **Staging rollout (important):** after the Phase 6 migration the global is empty on staging, so the seals (Startseite teacher card, Über uns) and the six certificates (Über uns) disappear until Seitentexte is published with them. Either deploy Phase 6 together with Phase 8's content step, or add the 3 seals and 6 certificates in the admin right after the deploy.
- **Tests:**
  - `tests/unit/content/page-texts.test.ts`: cleaning the global, and the merge with nothing, some and everything set.
  - `tests/unit/cms/page-texts-config.test.ts`: every default fits its field, array defaults are fresh copies, no image defaults, admin-only access.
  - `tests/int/page-texts.int.test.ts`: publishing clears the `page-texts` tag and the next read shows the new text (also on Über uns for the shared Prana text); a draft clears nothing and shows only in preview; an emptied field falls back; seals and certificates resolve and their images can't be deleted; the editor gets 403.
  - Component tests take the new props, plus the closing line, a quote without accent and an empty seal list. `page-texts` added to the editor checks in `roles.int.test.ts` and `editor.spec.ts`.
  - Results: Vitest 576 green (coverage 97.9 % statements, 92.1 % branches); Playwright 167 passed; lint, typecheck and Prettier clean; `pnpm build` green with every page still static/ISR; the CI migration drift check finds nothing.
- **Code review (accepted):** the professional block, accreditations, sample certificate and terms can be filled in but don't show yet. Phase 7 renders them, and both phases go live together in Phase 8.

- **New global `page-texts`** (label "Seitentexte"):
  - Admin-only, drafts, its own cache tag.
  - One tab per page:
    - **Startseite:**
      - hero heading and accent
      - hero lead
      - course intro
      - Prana band text (shared with Über uns)
      - Neu im Studio eyebrow and heading
      - teacher card: experience, bio paragraphs, quote, and seals as an array of image plus label
    - **Kurse:** hero lead and the course-times note.
    - **Kursseiten:** booking hint and medical note (shared by all courses).
    - **Über uns:**
      - hero lead
      - story: heading, paragraphs, closing line, training line, facts
      - philosophy quote and accent
      - certificates: array of image, caption and alt text
    - **Yogaausbildung:**
      - hero heading and lead
      - the "Professionelle Yogalehrerausbildung" block: heading, tagline, accreditation gallery
      - bilingual text
      - dates text
      - sample certificate image
    - **Preise:**
      - hero lead
      - signup-ways texts
      - Teilnahmebedingungen as Lexical rich text
    - **Kontakt:** lead.
- **Defaults:**
  - Text fields take their `defaultValue` from `src/content/copy/*.ts`, so the admin shows the current text.
  - `getPageCopy()` in `src/content/copy.ts` merges the published global over the code copy, field by field.
  - Components don't change.
- **Images:** image arrays have no code default; when one is empty, its section is hidden.
- **Publish:** clears the `page-texts` tag (reuse `globalCacheHooks`).
- **Migration and tests:**
  - migration via `migrate:create`
  - unit tests for the merge (empty, partial and full override)
  - int test that publishing refreshes the page

## Phase 7: site changes from the feedback, ~1–1.5 days

**Status:** built on 2026-12-01; waiting for review. Not committed (branch suggestion: `feat/feedback-site`).
- **Changed from the plan while building:**
  - **Professional block:** sits after the facts row (hero, facts, then the block), so the facts stay right under the hero.
  - **Hero lead:** the maximum is now 320 characters. The Psych intro (579 characters) doesn't fit, so part of it moves into "Weitere Infos" in Phase 8 (see the Psych decisions above).
  - **Neu im Studio heading:** still "Zwei neue Kurse – mehr Kraft, mehr Balance." (Seitentexte). It has to change in Phase 8, when only the Psych course is announced.
  - **Downloads:** the flyer option stays (labelled "nicht mehr verwendet") until Phase 8's content script deletes the entry; removing it now would break the existing row.
  - **Signup page:** rendered per request (`dynamic = 'force-dynamic'`), so it's no longer static/ISR. From the cache, Next 16.4.6 sent the 307's `Location` header twice on the first visit after a publish: it appends the stored headers to the ones the fresh render set. Only the page redirects; the metadata just sets `noindex` while the form is off.
  - **Screenshot fixes:** in Neu im Studio on phones the photo took its width from the card's height and covered the text, so it now fills its column. The home quote no longer hyphenates ("ei-nem").
  - **Mobile bar:** "Schreib uns auf WhatsApp" wraps onto two lines at 390 px; it fits the button, so it stays.
  - **Lightbox:** with a single image (Ausbildungsplan, Musterzertifikat) there's no counter and no live region; "Schließen" stays on the right.
  - **Course slugs (bug found while testing):** a copy could not be published. Fixed, and admins can now type the slug until the first publish; see "Course URL slugs".
- **Migration** (`20261201_142138_feedback_site`): generated in three passes and merged by hand, because drizzle-kit asks interactively whether a dropped table or column was renamed. Checked by running all migrations on an empty database: its schema matches the pushed one (only the order of two `users` columns differs, which dates back to Phase 5). The drift check finds nothing.
- **Dev and test databases:** the old weekend tables and the group-link column had to go before the schema push. Payload's push asks the same rename question and hangs without a terminal (all integration suites timed out in setup).
- **Stored page texts (important for Phase 8):** stored values beat the code copy (Phase 6, "Defaults are stored on first save"). Wherever Seitentexte was saved, the old wording stays until it's overwritten: home heading, the WhatsApp-Gruppe hints, the medical note, the contact lead and the Preise online text. The same goes for the course FAQ answer "…in unserer WhatsApp-Gruppe" and the Datenschutz placeholder heading. Phase 8's content script must overwrite them on staging.
  - **Dev database, updated on 2026-12-01** with a one-off script through Payload. Only fields that still held the old default were replaced, and each was saved as a new published version: the eight Seitentexte fields, the FAQ answer in all six courses, and "[4. WhatsApp]". No "Gruppe" or group link is left. Still empty on dev until Phase 8: the EasyWeek link (so the "Online anmelden" buttons are hidden) and the course announcements (so Neu im Studio is hidden).
- **Not seeded, so hidden:** Teilnahmebedingungen, accreditations and the Musterzertifikat. Their sections appear once filled in.
- **Tests:**
  - Unit: the announcement selection, "Weitere Infos", the single wide Neu im Studio card, curriculum image present and missing, the professional block, the sample certificate, the flyer as an image, every price action left out while its link is missing, the three signup ways, the wide Kontakt details, the footer signup link, sitemap hidden paths, the slug follow rule.
  - Integration: the new BusinessSettings guards (`personalChatUrl`, `easyWeekUrl`), the curriculum image upload, and for slugs: two copies get `-2` and `-3`, a copy with an unchanged title publishes, a typed slug stays, a taken or a published slug is refused.
  - E2E: forms switched off as seeded (307, no footer link, wide Kontakt) and switched on (both forms with axe and their errors); the curriculum lightbox with axe and focus return; the flyer image; EasyWeek links only on Preise, in a new tab; Neu im Studio; every page sends WhatsApp to the personal chat and has no "WhatsApp-Gruppe" and no group link; the sitemap without `/anmeldeformular/`; the admin slug of a copy, typed by hand and published.
  - Results: Vitest 590 green (468 unit, 122 integration); Playwright 184 passed; lint, typecheck and Prettier clean; `pnpm build` green, every page static/ISR except `/signup` (see above); the migration drift check finds nothing.

**Site-wide**
- **Personal chat:**
  - Every `groupUrl` prop becomes `whatsAppUrl`, fed by `personalChatUrl`. This touches the pages under `src/app/(site)/` plus `WhatsAppBand`, `TrialOffer`, `PriceCard`, `ContactDetails` and `SiteFooter`.
  - `personalChatUrl` becomes required.
  - `groupUrl` is removed (migration).
  - The footer group link becomes a "WhatsApp" chat link.
- **Copy:**
  - The button label is "Schreib uns auf WhatsApp".
  - Every "WhatsApp-Gruppe" sentence is replaced with her EasyWeek wording in `shared.ts`, `course.ts`, `courses.ts`, `contact.ts`, the meta descriptions and the Courses admin hint.
- **EasyWeek field:** new BusinessSettings `booking.easyWeekUrl` (https validator), seeded with the EasyWeek URL.
- **Medical note:** "Bei gesundheitlichen Bedenken halten Sie bitte vorab ärztliche Rücksprache."

**Home**
- The hero H1 is her full quote; its size is reduced via `clamp`. Check screenshots at 1440 and 390 px.
- **Neu im Studio:**
  - Courses get a `homeAnnouncement` group: `show` checkbox and `text` (max 140).
  - The home page lists published courses that have it switched on, ordered by `order`. Each card uses the course's card image, badge and announcement text and links to the course.
  - With one course, it renders a single wide card.
  - `newInStudio.items`, their `COPY_MEDIA` entries and `resolveNewCourses` are replaced.
- **Teacher card:** a 4th seal (RYS 200). Seals now come from Seitentexte.

**Course template**
- An optional section "Weitere Infos": heading plus paragraphs. It renders after Wirkung and only when filled.
- Raise the hero-lead maximum length if the Klangschalen text needs it.

**Yogaausbildung** (`src/components/teacherTraining/TrainingSections.tsx`)
- **`TrainingDates`:**
  - The right column shows `curriculumImage`, zoomable via the existing certificate lightbox.
  - With no image, the "Die genauen Termine…" line shows.
  - The weekends list, its copy and the `weekends` field are removed. The signup "Starten" text falls back to the version without a date.
- **New "Professionelle Yogalehrerausbildung" block** under the hero: heading, tagline and the "Unsere Akkreditierungen" gallery, reusing the Über uns certificate grid and lightbox.
- **Zertifizierung box:** gains the zoomable Musterzertifikat.
- **Flyer:** "Flyer öffnen" uses the full-size flyer image; the flyer PDF download goes.

**Preise**
- **"Online anmelden" buttons:**
  - The price card button for the `signup` action and the SignupWays button open the EasyWeek URL in a new tab, with the accessible name "… (öffnet EasyWeek)".
  - The `signup` value is kept, so no enum migration is needed; its admin label becomes "Online anmelden (EasyWeek)".
  - The "Im Anmeldeformular wählbar" checkbox is hidden.
  - The SignupWays online text becomes "Kurs auswählen und Ihren Platz direkt online bei EasyWeek buchen."
- The Teilnahmebedingungen section renders last, above the footer, with the existing Lexical renderer.

**Forms**
- New TechnicalSettings flags `signupForm` and `contactForm`, both default false.
- **Signup off:** `/anmeldeformular/` uses `redirect()` to `/preise/` (307), and the footer link and sitemap entry go.
- **Contact form off:** the Kontakt details span the full width.

**Tests:** update the affected unit and E2E tests (forms, sitemap, footer, pricing). New tests cover:
- the announcement selection
- curriculum image present and missing
- the EasyWeek links
- the 307
- no page containing "Gruppe"
- axe on every changed page

## Phase 8: content + staging rollout, ~1 day

**Status:** built on 2026-12-01 and run against local dev (a second run changes nothing); waiting for review. The staging rollout is the user's (`docs/DEPLOY.md`, "Content update, round 1"). Not committed (branch suggestion: `feat/content-round-1`).
- **Changed from the plan while building:**
  - **Her wording verbatim**, with one fix: Psychologisches Yoga costs 35 €. The Rücken lead was first completed with "…vorbeugen"; on 2026-12-02 it went back to her exact text (see the additions).
  - **Script:** `pnpm content:round-1 [--url …] [--dry-run]`, in `scripts/content/`. It builds its data with the seed builders, so seed and site can't drift. It keeps course photos, alt texts set in the admin, course times and the training months; everything else it touches goes back to the round-1 wording (the dry run lists each change). The login sends `Origin`, because Payload only accepts the cookie from a known origin.
  - **Schema:** step text max 260 characters (the second Psych principle has 227); teaser fact label max 100 (the bilingual sentence). Migration `content_round_1` also carries the new Seitentexte defaults.
  - **Psychologisches Yoga:** order 4 (after Klangschalen), icon `teens`, badge "Demnächst", no trial FAQ, an empty benefits list for now, the rest of her intro under "Weitere Infos". It uses existing photos until she sends her own.
  - **Jugendliche:** draft; `/kurse/yoga-fuer-jugendliche/` redirects to `/kurse/` (so `/kurse/kinder-yoga/` takes two hops).
  - **Deposit:** no deadline any more, so the costs read "1.000 € bei Anmeldung".
  - **Layout:** the four seals now fit one row (grid minimum 130 px); "Yogalehrerausbildung" breaks only at a soft hyphen before "ausbildung".
  - **Teaser text:** one paragraph per line.
  - **Teilnahmebedingungen as an image (user, 2026-12-01):** Preise shows her flyer (`seed/images/pricing-terms.jpg`, from `teilnahmebedingungen.png`) instead of the text. New Seitentexte field "Teilnahmebedingungen (Bild)". The text stays in the page, visually hidden, for screen readers and search engines, and shows again if the image is removed. The text version has the nine terms, the incense note and the closing line; booking, address and bank details are elsewhere on the page.
  - **Contract PDF:** `seed/downloads/prana-yoga-vertrag.pdf` (from her files). It is compared by file size.
- **Text in code:** her texts go into the copy modules, which are also the Seitentexte defaults:
  - Home: hero, lead, course intro, Prana, teacher card
  - Über uns: Weg zum Yoga (5 paragraphs plus closing line), philosophy quote
  - Ausbildung: hero, bilingual text, "Was du lernst"
  - Preise and Kontakt leads
  - the EasyWeek and WhatsApp wording
- **Text in the database:** `seed/data/*.ts` and a new script `scripts/content/round-1.mts` hold the same values.
  - **Courses:**
    - **Hatha:** Für wen; 01 and 02 ("Asanas"); 4 benefits.
    - **Rücken:** lead, Für wen, steps heading plus 4 items, "Wirkung von Rücken-Yoga" plus 4 items.
    - **Klangschalen:** lead, Für wen plus quote, 3 steps, 4 benefits, FAQ (4 updated plus 1 new).
    - **Rad Yoga:** "Neu" removed; 4 steps with "Entspannung"; "Wirkung von Wheel Yoga" plus 4 items.
    - **Sport Balance:** "Neu" removed plus her 4 fixes.
    - **Card texts:** overview version.
    - **Psychologisches Yoga:** new course with badge "Demnächst", Für wen "Erwachsene", texts from Folien 1–4 and an announcement on the home page.
    - **Jugendliche:** unpublished.
  - **Prices:**
    - Probestunde 20 € with "außer Psychologisches Yoga"
    - 1× 85 €, 2× 145 €
    - "Ohne Limit" 165 €
    - 10er-Karte 200 €, 14 weeks (12 from 2026-12-02, see the additions below)
    - Einzelstunde 85 €, 5er-Karte 400 €
    - The Jugend group becomes "Neuer Gruppenkurs: Psychologisches Yoga", 35 €, linked to the course.
  - **TeacherTraining:**
    - 2,500 €; 1,000 € deposit; the rest within 5 months; 160 € membership
    - 6 topics, 4th requirement, certification text
    - teaser snippets
    - curriculum image and new flyer image
  - **Downloads:** swap the Vertrag PDF and delete the `teacher-training-flyer` entry.
  - **BusinessSettings:** `personalChatUrl`, `easyWeekUrl`.
  - **Seitentexte image arrays:**
    - seals (+RYS 200)
    - Über uns certificates (+ YA card, YA RYS 200 registration, Ukrainian YA registration, Namaste 300 h)
    - accreditations (YA card, RYS seal, YA certificate, Ukrainian certificate, QR code)
    - Musterzertifikat
    - Teilnahmebedingungen image (Preise)
- **Images:**
  - Prepared outside the repo: PDF pages to JPEG, plus a crop for the QR code.
  - Stored in `seed/images/` like the existing photos.
  - Whether to commit the derived certificate images is the user's call at commit time.
- **Update script (REST over HTTPS):**
  - Logs in as admin with a Payload cookie; the nginx basic auth goes in the `Authorization` header.
  - Idempotent: matches by slug, tag or filename.
  - `--dry-run` prints the planned changes.
  - Finally switches the client's account to `editor`. Her email comes from an env var and is never hard-coded.
- **Rollout** (the user runs the git, deploy and droplet steps per `docs/DEPLOY.md`):
  1. Run the script against local dev.
  2. Deploy (migrations run on start).
  3. Download a fresh staging backup.
  4. Run the script with `--dry-run` against staging, then for real.
  5. Run the warm-up.
  6. Check every page as a visitor, and the admin as editor and as admin.
- **Manual checks on local and staging:**
  - **As editor:**
    - only Kurse, Preisgruppen, Medien, Yogaausbildung, Seitentexte (Preise tab, Teilnahmebedingungen image only) and her account
    - no greyed-out field anywhere
    - price change → publish → site updates
    - adding a price row is impossible
    - deleting a course is impossible; unpublishing works
    - the curriculum image and flyer can be swapped, and "Flyer öffnen" opens the new image
  - **As admin:** everything works, including a Seitentexte edit going live after publish.
  - **Pages:**
    - no "Gruppe" anywhere
    - "Online anmelden" opens EasyWeek
    - `/anmeldeformular/` returns 307 to `/preise/`
    - Kontakt has no form
    - the curriculum image is in the green band
    - Neu im Studio shows Psychologisches Yoga
    - Preise ends with the Teilnahmebedingungen flyer, not the text

### Additions from the user's test on local dev (decided 2026-12-02)

**Status:** built on 2026-12-02 and run against local dev (5 changes; a second run changes nothing); not committed. The changes go into round 1 itself: the seed data and the copy modules change, and `content:round-1` brings them to a site. Round 1 has not run on staging yet, so staging gets everything in one run. The notes are in `feedback-dont-commit/last-changes.md`.

1. **Rücken Yoga** (notes 1 and 6):
   - The card (start page, Kurse, "more courses" on course pages) says "Den Rücken stärken, Verspannungen lösen und Rückenschmerzen vorbeugen."
   - The course page's lead is exactly "Den Rücken stärken, Verspannungen lösen und Rückenschmerzen", with no "vorbeugen" and no period (user, after the build). This undoes round 1's completed version.
2. **Psychologisches Yoga card** (note 2): the card text becomes "Erwecke deine Lebensenergie." The Neu im Studio announcement already says the same.
3. **Home, Ihre Lehrerin** (note 3):
   - Under her name come two subheadings (h3), each followed by its text:
     - "Über mich": the current three paragraphs, unchanged.
     - "Meine Philosophie": her new text in two paragraphs. The first runs to "…Begegnung mit sich selbst.", the second starts with "Aus dieser Überzeugung…".
   - The headings live in code (`teacherCopy`). The Philosophie text is a new Seitentexte field, `teacherPhilosophy`, a paragraph list like `teacherBio`.
   - The "Über 20 Jahre Praxiserfahrung." line goes away. So does its Seitentexte field `teacherExperience`, with its copy, mapper and type.
   - The quote, the seals and "Mehr über Liudmyla" stay. The compact card on the course pages is unchanged.
   - Migration: adds the philosophy array and drops `home_teacher_experience` (page_texts and its versions). After it, push the schema to the dev DB before `pnpm build`.
     - **While building:** the dev push stops at a y/N data-loss prompt, which a background `pnpm dev` can't answer. So the two columns were dropped by hand on dev; they held only the default "Über 20 Jahre Praxiserfahrung.". Staging runs the migration, so it never sees the prompt.
4. **Yogaausbildungen, Zertifizierung** (note 4): the text starts with "Unsere Ausbildungen sind zertifiziert. Nach erfolgreichem Abschluss erhältst du ein Zertifikat." The current text follows unchanged; her wording repeats "Nach erfolgreichem Abschluss erhältst du", as sent. The field's max goes from 300 to 500 characters. That's a validation change only, so no migration.
5. **Psychologisches Yoga, hero** (note 5):
   - The Prana paragraph ("In der Yogatradition bezeichnet Prana…") leaves "Weitere Infos". It becomes a second paragraph of the lead, after "…mit innerer Anspannung umzugehen.".
   - The course lead becomes one paragraph per line. The admin hint says so, and the max goes from 320 to 650. `PageHero` renders each line as its own `<p>` in the lead style, on every page that uses it.
   - The course page's meta description falls back to the lead's first paragraph only.
   - "Weitere Infos" then starts with "Der Kurs findet in der Gruppe statt…".
6. **10er-Karte, 12 weeks** (note 7):
   - The price card says "12 Wochen gültig"; Teilnahmebedingungen item 3 says "Die 10er-Karte ist 12 Wochen gültig."
   - Preise keeps her flyer image (Seitentexte → "Teilnahmebedingungen (Bild)"), although it still prints 14 weeks. Her editor account can swap it too; see "Access & permissions". The validity is her concern (user, 2026-12-02). The text version, visually hidden behind the image, says 12.
     - **While building:** the terms were switched to text for a while, on a misread of the user's answer. The user corrected it the same day, so the flyer is back.
   - The contract PDF's validity period ("bis 13 Wochen") is the client's concern; we leave it (user, 2026-12-02).
- **Tests:** update the seed and copy tests and the page-texts mapper tests. Add tests for:
  - the multi-line lead
  - the teacher card's headings
  - the terms image and Meine Philosophie in the round-1 patch
  
  Update the E2E checks for Preise (flyer, hidden text with 12 weeks) and the home teacher card.
- **Run:** `pnpm content:round-1 --dry-run` against local dev should list exactly these changes. Run it for real, then dry-run once more, which should end with `Would change: 0`. Then `pnpm test`, `pnpm e2e` and `pnpm build`.
- **Manual checks** (they replace the last Pages item above):
  - The Rücken and Psych cards show the new texts on Start and Kurse.
  - The Rücken course page's lead reads "…und Rückenschmerzen" (no "vorbeugen").
  - Ihre Lehrerin shows Über mich and Meine Philosophie, with no experience line.
  - The Psych hero has two paragraphs; Weitere Infos starts with "Der Kurs findet…".
  - Zertifizierung starts with "Unsere Ausbildungen sind zertifiziert."
  - Preise shows "12 Wochen" on the 10er-Karte and still ends with her flyer.
  - As editor: Seitentexte shows only the Preise tab with "Teilnahmebedingungen (Bild)". A new image, once published, shows on Preise.

## Client's last changes (decided 2026-12-09), ~3–4 h

**Status:** built on 2026-12-09 on branch `feat/client-last-changes` (from `master`) and run against local dev: 5 changes, and a second run changes nothing. Not committed. All four are easy. The image is `feedback-dont-commit/schedule.jpg`.
- **Changed from the plan while building:**
  - **Migration:** `20261209_140219_courses_times_image`.
  - **Row CSS:** the shared row puts the rest of the group gap under each line of groups, and a negative margin removes it after the last line. So wrapped groups (2 + 1 on tablets) and stacked groups (phones) sit exactly as far apart as separate groups.
  - **Lightbox:** the schedule opens in the existing `CertificateGallery` lightbox. Its new `showCaption={false}` drops the caption under the thumbnail. The note's heading names the button ("Vergrößern: Kurszeiten und freie Plätze") and the lightbox, so no new text appears.
  - **Note layout:** two columns only above 960 px. Below that, the column beside the image is too narrow for the WhatsApp button (its icon collapsed at 900 px), so the note stacks: text, then image (max 480 px), then button.
  - **WhatsApp button on phones:** at 390 px the button already ran about 30 px past the note before this change. On phones the note's side padding is now 20 px, and the button's label may wrap inside the pill while its icons keep their size.
  - **Footer:** the bottom row aligns on the text baseline. The plain "Made by" text sat 4 px above the padded links; the copyright line did too, before this change.
  - **Credit link:** its accessible name is "Intelligent Project (öffnet intelligent-project.com)", like every other link that leaves the site. Only "Made by" carries `lang="en"`.
  - **Alt text hint:** the "Kurszeiten (Bild)" description asks her to list the times in the image's alt text. The small thumbnail has an empty alt, as in every lightbox gallery, so the schedule reaches screen readers through the enlarged image.

1. **Preise: three single cards in one row, above Regelmäßig üben** (~1 h)
   - **New order:**
     1. Probestunde, 10er-Karte and Psychologisches Yoga share one row of three.
     2. Regelmäßig üben follows.
     3. The Yogaausbildung teaser follows.
     4. Privatstunden comes last, on its own below the teaser.
   - **Data:** reorder the groups in `seed/data/prices.ts`:
     - Probestunde 1
     - 10er-Karte 2
     - Psychologisches Yoga 3
     - Regelmäßig üben 4
     - Privatstunden 5
     
     `content:round-1` takes its order from the seed, so it carries the change. Group order is admin only; the editor can't change it.
   - **Layout rule (code):** consecutive groups with exactly one card share one row; any other group gets its own row.
     - A pure helper that splits the groups into rows, with unit tests.
     - Each group in a shared row keeps its kicker, title and description above its card.
     - The columns use `subgrid`, so the three cards start and end on the same lines even when a description wraps.
     - Phones stack the three columns in the same order.
     - If the admin later adds a second card to one of these groups, that group simply drops out of the shared row.
   - **Teaser:** it now sits after the first two rows (`ROWS_BEFORE_TEASER = 2`), not after the first two groups.
   - **Elsewhere:** nothing else depends on the group order. The trial is found by its flag, course prices by their link, and the signup form is off.
2. **Footer: RYS-200** (minutes)
   - `sharedCopy.footer.copyright` becomes "© {year} Prana Yoga Studio Essen · Yoga Alliance RYS-200 · E-RYT 200 · E-RYT 500 · YACEP".
   - The client's spelling "RYS-200" is used here only; the rest of the site keeps "RYS 200".
3. **Kurse: schedule image in "Kurszeiten und freie Plätze"** (~2 h). No text changes.
   - **Field:** a new Seitentexte field `courses.timesImage`, labelled "Kurszeiten (Bild)" / "Course times (image)", tier `feature` (her 1080 × 1080 file passes the 600 px minimum).
     - Hint: "Im Hinweis „Kurszeiten und freie Plätze“ auf der Seite Kurse. Leer = kein Bild."
     - It joins `EDITOR_FIELDS`. The editor then sees two Seitentexte tabs: Preise (Teilnahmebedingungen image) and Kurse (this image only).
   - **Migration** `courses_times_image`: `courses_times_image_id` on `page_texts` and `version_courses_times_image_id` on `_page_texts_v`, each with a foreign key to media (on delete set null) and an index, the same as `pricing_terms_image_id`. Afterwards, push the schema to the dev DB before `pnpm build`.
   - **Mapper and types:** `courses.timesImage: ImageData | null` through `toImage(…, 'feature')`.
   - **`CourseTimesNote`:** takes an optional `image`. Without one, it looks exactly as it does today.
     - **Desktop:** heading, text and WhatsApp button on the left; the image on the right (about 360 px, card radius).
     - **Phones:** heading, then text, then image, then button: the schedule sits between "where to find the times" and the booking action.
     - A click opens it larger (`ContainedImage` zoom), because the schedule is small text.
   - **Alt text:** from the media item. The field is required on upload, so she writes one when she swaps the image. The seed's alt text lists the schedule:
     > "Kursübersicht: Mo 17:20 Hatha Yoga, 19:00 Rücken Yoga · Di 17:00 Hatha Yoga · Mi 17:00 Yoga mit dem Rad · Do 18:00 Hatha Yoga · Sa 10:00 Prana Yoga 100"
   - **Seed:** her file goes to `seed/images/courses-schedule.jpg` (committed, like `pricing-terms.jpg`), and `seed/steps/pageTexts.ts` sets the field. `content:round-1` uploads it and sets it, like the Teilnahmebedingungen image.
   - The image appears only on `/kurse/`, not on the course pages.
4. **Footer: "Made by Intelligent Project"** (minutes)
   - It goes in the bottom row, right-hand group, after Impressum and Datenschutzerklärung.
   - Only "Intelligent Project" is a link, to `https://intelligent-project.com/`, opening in a new tab with `rel="noopener"`.
   - The wording is English, as sent, with `lang="en"` on the span so screen readers pronounce it right.
   - The text and URL live in `sharedCopy.footer`.

- **Tests:**
  - **Unit:** the row helper; the copyright line; the footer credit and link; the `timesImage` mapper; `CourseTimesNote` with and without an image; editor access (Kurse tab shows only `timesImage`).
  - **Seed tests:** the new image and the new group order.
  - **E2E:**
    - Preise: the three cards share a row (same top on desktop) and come before Regelmäßig üben; the teaser follows Regelmäßig üben.
    - Kurse: the note shows the schedule image.
    - The footer shows RYS-200 and the credit link.
- **Run:**
  1. Migration.
  2. Schema push on dev.
  3. `pnpm content:round-1 --dry-run` against local dev. It should list 3 order changes (10er-Karte, Psychologisches Yoga, Regelmäßig üben), the image upload and the `timesImage` change.
  4. The real run, then a dry run once more, which should end with `Would change: 0`.
  5. `pnpm test`, `pnpm e2e`, `pnpm lint`, `pnpm build`.
- **Staging:** the code deploys as usual, and the migration runs on start. Two data changes remain: the group order and the image.
  - If round 1 has **not** run on staging yet, it brings both.
  - If it **has** run and the client already edits there, a rerun would overwrite her changes. Instead, do both by hand in the admin (about 3 minutes):
    - Preisgruppen → Reihenfolge: Probestunde 1, 10er-Karte 2, Psychologisches Yoga 3, Regelmäßig üben 4, Privatstunden 5.
    - Seitentexte → Kurse → Kurszeiten (Bild): upload `courses-schedule.jpg` with the alt text above.
- **Manual checks:**
  - **Preise, desktop:** the row of three (Probestunde, 10er-Karte, Psychologisches Yoga) is aligned, then Regelmäßig üben, then the teaser, then Privatstunden.
  - **Preise, phone:** the same order, stacked.
  - **Kurse:** the note shows the schedule. Clicking it opens it larger. On a phone the image sits between the text and the button. Removing the image brings back today's note.
  - **Footer:** "… Yoga Alliance RYS-200 · E-RYT 200 …"; "Made by Intelligent Project" with only the name linked, opening in a new tab.
  - **As editor:** Seitentexte shows the Preise tab (Teilnahmebedingungen image) and the Kurse tab (Kurszeiten image only). A new image, once published, shows on Kurse.

## Bilder hidden from the editor, "Yoga unterwegs" in the admin (decided 2026-12-09), ~2–3 h

**Status:** built 2026-12-09 on `feat/client-last-changes`, not committed. Local dev has the photos (via `content:round-1`). Staging steps are in `docs/DEPLOY.md` ("Client's last changes").

**Changed from the plan while building:**
- **The field is written out in the tab**, not through `imageList`: its rows start expanded, so she sees the four thumbnails at once.
- **`minRows`/`maxRows` 4 still allow an empty list.** Payload skips `minRows` on an empty optional array. So Seitentexte can be published on staging before the photos are uploaded; the gallery stays hidden until then.
- **The balance photo has a focal point at 70 % height.** A centred 4:5 crop cut off the standing foot. The other three crop well from the centre.
- **A new mapper helper, `toImages`,** drops rows whose image is missing or not populated. `TravelGallery` now only takes images, and an empty list hides it.

**Why:** the client changed images in the "Bilder" library to update "Yoga unterwegs" on Über uns. Those photos are fixed in code (`COPY_MEDIA`), so nothing changed on the page and she was confused. The library on its own makes no sense for her.

1. **"Bilder" hidden from the editor** (~30 min)
   - **Config:** `Media` gets `admin.hidden: hiddenFromEditor`, like Bewertungen and Downloads. For her this removes the menu entry, the dashboard card and the `/admin/collections/media` pages. Admins keep everything.
   - **Image fields keep working.** Payload's pickers inside an image field (choose an existing image, upload a new one, edit the alt text) override the hidden flag (`overrideEntityVisibility`, on by default in `ListDrawer` and `DocumentDrawer`). So access stays as it is: she may still create and update media, never delete.
   - **Her image fields stay as before:** every course photo, the Ausbildungsplan and Flyer images, Kurszeiten (Bild), Teilnahmebedingungen (Bild), and the new Yoga unterwegs photos.
2. **"Yoga unterwegs" photos in Seitentexte → Über uns** (~2 h)
   - **Field:** `about.travelImages`, labelled "Yoga unterwegs (Bilder)" / "Yoga unterwegs (images)".
     - An array of exactly 4 rows (`minRows`/`maxRows` 4). Each row is one required image, tier `card`, like today's photos.
     - Hint: four photos side by side under "Mein Weg zum Yoga", in the list's order. Swap a photo by replacing it in its row. The image's alt text describes the photo.
     - It sits at the top level of the tab and joins `EDITOR_FIELDS`. So she sees three Seitentexte tabs (Kurse, Über uns, Preise), each with only its image field.
   - **Migration** `about_travel_images`: the array tables for `page_texts` and `_page_texts_v`. If a generated name passes 63 characters, the field gets a short `dbName`, as the other image lists do.
   - **Mapper, types and page:**
     - `about.travelImages: ImageData[]` goes through `toImage(…, 'card')`, and the Über uns copy's `gallery.images` comes from it.
     - The `gallery*` entries leave `COPY_MEDIA`. Delete protection then comes from the field itself, because `mediaUsage` reads every upload field.
     - `TravelGallery` is unchanged: 4:5 portrait crops, and the heading "Yoga unterwegs" stays.
     - An empty list hides the gallery, as with the other image lists.
   - **Her new photos** (`feedback-dont-commit/uberuns-photos/`), left to right, as the user decided:

     | # | File | Shows | Seed file |
     |---|---|---|---|
     | 1 | `Facetune_…jpg` | sitting on the mat in the grass, arm behind her head | `about-grass-arm-behind-head.jpg` |
     | 2 | `Foto 08.03.21…jpg` | balance pose in the studio, in front of the big windows | `about-studio-balance-window.jpg` |
     | 3 | `2.jpg` | her back, in tall grass | `about-grass-over-shoulder.jpg` |
     | 4 | `IMG_7600.jpg` | stretch with a raised leg, in the studio | `about-studio-raised-leg.jpg` |

     - **Processing:** each photo is resized to 1600 px on the long side, saved as JPEG at about quality 85, and stripped of EXIF (camera and location data). It is turned upright from its EXIF orientation first.
     - **Alt texts:** in German, describing each photo. They go in `seed/manifest.json`.
   - **Seed:** the old four (`about-beach-handstand.jpg`, `about-cliff-standing-balance.jpg`, `about-beach-side-plank.jpg`, `about-beach-arm-balance.jpg`) leave `seed/images/` and the manifest. The new four are added, and `pageTextsData` fills `about.travelImages`. `content:round-1` picks them up like the Kurszeiten image.
   - **Staging:** the old four stay in the library, unused and no longer protected. An admin can delete them later.

- **Tests:**
  - **Unit:**
    - Media is hidden for the editor, not for an admin.
    - `editorPaths` adds `about.travelImages`.
    - Her tabs are Kurse, Über uns and Preise, each with only its image.
    - The `travelImages` mapper and overlay.
    - The Über uns copy no longer lists code photos.
    - Seed data and the round-1 patch set the four new photos in order.
  - **E2E, editor:**
    - No "Bilder" in her menu, and `/admin/collections/media/` is not found for her.
    - The Über uns tab shows only "Yoga unterwegs (Bilder)".
    - From "Kurszeiten (Bild)" the picker still opens and lists images.
  - **E2E, Über uns:** four photos in the new order, with their alt texts, all loaded.
- **Run:** migration, schema push on dev, then the content script against local dev. Its dry run should list 4 uploads and `about.travelImages`; then the real run, and a dry run with `Would change: 0`. Then `pnpm test`, `pnpm e2e` and `pnpm build`.
- **Staging:** deploy; the migration runs on start. Then either round 1, if it hasn't run there, or by hand: Seitentexte → Über uns → Yoga unterwegs (Bilder), upload the four photos in order with their alt texts, then publish. Until then the gallery is hidden. `docs/DEPLOY.md` gets these steps.
- **Docs:** "Access & permissions" changes in two places:
  - **Medien:** only through image fields, no library page.
  - **Seitentexte:** her fields are Kurszeiten, Yoga unterwegs and Teilnahmebedingungen.
- **Manual checks:**
  - **As editor:**
    - no "Bilder" in the menu or on the dashboard
    - a course photo can still be swapped (choose existing, or upload new with an alt text)
    - Über uns shows only the four photo rows, and a swapped photo appears on Über uns after publish
  - **As admin:** "Bilder" as before.
  - **Über uns:** the four new photos in order, sensibly cropped at 4:5 on desktop and phone.

## Verification
- `docker compose up -d db`, then `pnpm seed`, then `pnpm dev`.
- Open `/` and `/admin`. Log in; switch the admin language between de and en; save a draft and preview it (the public page doesn't change), then publish it (the public page shows it on the next load).
- `pnpm test --coverage` (≥80%) and `pnpm e2e` (Playwright, Chromium + mobile viewport, axe with no serious violations).
- Compare Playwright screenshots at 1440 and 390 side by side with the matching artboards.
- `pnpm build` succeeds (prod build) and lists every public route as static/ISR.
- No page contacts a third-party host; the only exception is Google Maps on Kontakt, after the "Karte laden" click.
- `node --test ".claude/hooks/**/*.test.mjs"` passes; a blocked command such as `git commit` is refused by the hook.

## Hosting (decided; a later phase)
Stay on OVH. The client keeps her Web Hosting plan for the domain and email, and buys a VPS-1 (2 vCores, 4 GB, 40 GB NVMe) when we reach the hosting phase. That server runs Docker Compose (app + Postgres + Caddy), with images built in CI. Uploads are bind-mounted from the server's disk, and Postgres uses a volume on the same disk (see "Media & file storage"). Nightly backups (`pg_dump` plus `uploads/`) go to the client's existing OVH Web Hosting space, so no new service is needed. After each deploy, a warm-up script requests every public page to fill the cache. Because the page cache lives only in memory (`isrFlushToDisk: false`, Phase 2), every container start first calls a secured "revalidate everything" route handler (a secret from env, constant-time compare, POST only, rate-limited). Then the warm-up runs. Without that step, pages prerendered at build would serve build-time HTML after an unplanned restart. Phase 4 builds all of this for the staging droplet first; the OVH move is a later phase. Keep the code host-agnostic: env-based config, so the same image runs on both servers.

### Staging on DigitalOcean first (decided 2026-11-14)
Until the client buys the OVH VPS, the site runs on a DigitalOcean server. It's temporary: the client clicks through the site there and gives feedback while we finish the open items.
- **Launch:** when everything is done, the site moves to the OVH VPS described above and goes live there. Then the DigitalOcean server is shut down.
- **Same setup on both:** the same Docker image and compose file run on both servers; only env, secrets and DNS differ. So the move is a copy, and staging rehearses the OVH deploy.
- **Hidden from search engines:** staging keeps `noindex` on, so robots.txt blocks everything and the sitemap stays empty.
- **Server:** the user's existing droplet (1 vCPU, 1 GB RAM, 25 GB disk, Ubuntu 24.04, x86_64). It already runs other sites and a small game server. Our site gets its own Linux user, `pranayoga`, and no other user can read or change its files (decided 2026-11-14).
- **What's already on the droplet** (surveyed 2026-11-14):
  - nginx owns 80/443 with three sites enabled; ours becomes a fourth server block.
    - Its catch-all on port 80 (`server_name _`) sends plain-IP requests to another site, so ours answers only by name.
    - No site sets `client_max_body_size` (nginx's default is 1 MB). Ours sets 16 MB for the 15 MB upload limit.
  - certbot 2.9 (nginx plugin) manages the other sites' Let's Encrypt certificates.
  - Our app listens on `127.0.0.1` only. Ports 3000, 3001, 8000 and 9001 are taken.
  - PostgreSQL 16.15 runs on the host (`127.0.0.1:5432`), while dev and tests use 18. Docker isn't installed.
  - SSH listens on port 2222. UFW is on, and Tailscale is installed.
  - Memory: 301 MB available; 890 MB of the 2 GB swap is already in use. Disk: 14 GB free.
- **Runtime: Docker, the same setup as on OVH (decided 2026-11-14).**
  - `pranayoga` runs its own rootless Docker, so its containers and files stay apart from the other users. The system-wide Docker service stays off.
  - The stack is the app plus its own Postgres 18 container, as in dev and on OVH. The host's Postgres 16 isn't used.
  - Memory is tight: about 400–580 MB extra, with 301 MB available. The user accepts this because the droplet's other services sit idle: a dev-only staging site, an unused game server and an unused pick-ma-job. The kernel can swap them out.
  - Both containers get memory limits, and Postgres is tuned small. Building on the droplet is out of the question; CI builds the image.
  - If the site turns out too slow, the fallback is resizing to 2 GB, which the user prefers to avoid.
- **Address: `pranayoga.pickmajob.cc` (changed 2026-11-15; first decided as `vorschau.pranayogastudio.de` on 2026-11-14).**
  - Why the change: `pranayogastudio.de` uses Cloudflare's nameservers (`roan` and `tricia.ns.cloudflare.com`). Only the client or a former developer can reach that Cloudflare account, and getting a record added there would take too long. So certbot for `vorschau` failed with NXDOMAIN. Records in the OVH DNS zone have no effect while those nameservers are set.
  - It's an A record `pranayoga` in the user's own Cloudflare zone `pickmajob.cc`, set to "DNS only" and pointing to the droplet. The live WordPress site and the client's email stay untouched.
  - HTTPS comes through certbot, as for the droplet's other sites.
  - Staging keeps this name until launch; no switch to `vorschau` is planned. The image reads the address at runtime, so a switch would need only a new nginx block, a certificate, `SERVER_URL` in `.env` and a restart (`docs/DEPLOY.md`, "Changing the address").
  - The record and the nginx block are removed at launch.
  - **Launch needs DNS control back.** The registrar is the client's OVH account, where the user has full access, and the nameservers are set there. Before changing them, copy every existing record into the new zone (the website, and MX, SPF and DKIM for email), and check whether DNSSEC is on.
  - Considered and dropped:
    - sslip.io: it isn't on the Public Suffix List (checked 2026-11-14). Let's Encrypt counts every sslip.io name as one domain, with one shared limit of 50 new certificates a week, so our certificate could be refused.
    - The bare IP over plain HTTP: passwords would travel unencrypted, browsers would mark the login pages "Not secure", and copy-to-clipboard wouldn't work.
- **Access:** the whole site sits behind one shared login (basic auth). The admin also keeps its own Payload login.
- **Data:** the client's edits on staging are final and move to OVH. So staging is the source of truth: the seed runs there only once, for the first load. The move is a final dump plus `uploads/`.
- **Backups:** no paid DigitalOcean backups (decided 2026-11-14).
  - A nightly job on the droplet keeps 7 days of database dumps plus `uploads/`.
  - The user downloads the latest copy to their PC after each round of client edits and before the OVH move.
  - Before the one-time setup, the user takes a droplet snapshot and deletes it once the setup works. Snapshots are billed per GB while kept.
- **Deploys:** GitHub Actions on every push to `master`.
- **Email:** none on staging. The forms stay UI only until the client decides about the contact form. "Forgot password" doesn't work, so we set admin passwords directly.
- **Who does what:** the user runs the droplet and GitHub steps; the code and the runbook come from Phase 4.

From the Phase 1 review, before launch:
- Add a Payload email adapter. Without one, "forgot password" has nowhere to send the link. The same adapter sends the Anmeldeformular and Kontakt submissions, which are UI only until then (decided 2026-11-12).
- `GET /api/media` lists every media doc, including images used only in drafts. The file route needs public read; filter only the list endpoint if that matters.

## OVH launch (decided 2026-12-15)
The site moves from the staging droplet to the client's OVH VPS-1 and goes live at `https://pranayogastudio.de`. Runbook: `docs/DEPLOY-OVH.md`. The user runs every step; the client only stops editing for the move.

- **Server:** the VPS runs only this site. VPS-1 (2 vCores, 4 GB of memory, 40 GB of disk, from the panel 2026-12-15) with Ubuntu 26.04, installed from the client's OVH account with the user's SSH key. The layout is the same as on staging: user `pranayoga`, rootless Docker, and `~/app` with the compose file, the scripts and `.env`. The limits below use 1.5 GB of the 4 GB, so they stay as they are.
  - Ubuntu 26.04 instead of staging's 24.04 (it's what the VPS has; LTS until 2031). Docker supports it, and its rootless package ships the AppArmor profile. 26.04 ships Rust versions of the core tools (uutils coreutils 0.10) and `sudo`. In an `ubuntu:26.04` container, `backup.sh`'s commands (date stamps, keeping the newest 7, `sha256sum`, `du`) and `adduser --comment` worked (2026-12-15). The rehearsal's restore runs `backup.sh` on the VPS itself.
- **Proxy: Caddy on the host, from Caddy's own apt repository** (changed from "Caddy in a second compose file"). Rootless Docker can't bind ports 80/443 without lowering `net.ipv4.ip_unprivileged_port_start`, and its port forwarder hides visitors' IP addresses. Caddy fetches and renews the certificates itself.
  - No access log, so no visitor IPs are stored and the Datenschutz page needs nothing new.
  - **Corrected at launch (2026-12-15):** Caddy's own warnings still carried the request with `remote_ip`, `client_ip` and `X-Forwarded-For`. The first live hour logged one: "aborting with incomplete response", a visitor leaving mid-page. `Caddyfile.live` now has a global `log default` with a `filter` format that deletes those three fields. Tested in `caddy:2` by reproducing that warning: the fields are there without the filter and gone with it. Without a filter, a down upstream (handled by `handle_errors`) and plain HTTP on the TLS port log nothing.
  - **Open at launch:** the Impressum and Datenschutz pages still show the placeholder "Dieser Text wird gerade überarbeitet" (an open client item since Phase 3). The old WordPress privacy URL `/datenschutzerklaerung/` answers 404 on the new site and needs a redirect to `/datenschutz/` (admin → Technik → redirects).
  - `/next/refresh` and `/next/health` answer 404 from outside. The container calls both on its own loopback. Blocking `/next/health/` replaces the rate limit planned for it in Phase 4.
- **Address:** `https://pranayogastudio.de`, the same as the WordPress site today. `www` has no record today; it gets one and redirects to the bare domain.
- **No test address; the real name from the start (changed 2026-12-15).** The user doesn't want `pickmajob` anywhere on the production VPS, so `ovh.pickmajob.cc` is dropped. The VPS has `SERVER_URL=https://pranayogastudio.de` from the first deploy, and launch day changes only Caddy and DNS. A rehearsal restores a staging backup before launch day.
  - Before launch, public DNS still leads to WordPress, so Let's Encrypt can't reach the VPS. Caddy uses `tls internal` (`Caddyfile.prelaunch`) until launch, and the user's PC reaches the VPS through its hosts file, clicking past the certificate warning. The app's HSTS header doesn't block that, because browsers ignore HSTS from a connection with certificate errors. Phones can't be pointed there, so the phone layout is checked in the browser's device toolbar until launch.
  - Rejected: the VPS's own OVH name (`vps-….vps.ovh.net`). `vps.ovh.net` isn't on the public suffix list (checked 2026-12-15), so every OVH customer shares Let's Encrypt's per-domain limit for `ovh.net`. A subdomain of `pranayogastudio.de` needs the nameserver switch first, and that switch is the launch.
  - The CI smoke test connects to `DEPLOY_HOST` directly (`curl --resolve`), so it tests the VPS whatever DNS says. The `production` variable `PRELAUNCH=true` lets it accept Caddy's own certificate; launch day deletes it.
  - Between the first deploy and the rehearsal restore, the empty database would let anyone create the first admin. So the restore follows the first deploy at once; it replaces the database and `uploads/` entirely.
- **DNS** (public lookup, 2026-12-15):
  - Nameservers: Cloudflare's `roan` and `tricia` (TTL 1 day). The bare domain's A/AAAA records are proxied by Cloudflare.
  - Nothing else: no `www`, no MX, no TXT, no DS (DNSSEC is off), none of the usual subdomains. So the switch can't break email or another service.
  - Launch prepares the OVH zone first (A `@` → VPS, A `www` → VPS, OVH's MX and SPF), then switches the nameservers in the OVH account to OVH's own. For up to a day some visitors still reach WordPress through Cloudflare, which keeps working until then.
  - The OVH zone already exists (screenshot, 2026-12-15), with 24 records and NS `dns106`/`ns106.ovh.net`. The A records on `@` and `www` point to `138.201.119.250`, a Hetzner server (PTR `…clients.your-server.de`), probably the old WordPress origin. The AAAA records on `@` and `www` point to `2001:41d0:301:1::31` (OVH). There are OVH redirect/welcome TXT markers (`1|www…`, `3|welcome`), and a full OVH email set (MX, SPF, DKIM, autodiscover). Step 10 changes the two A records to the VPS, deletes the two AAAA records and the two markers, and keeps the other 18.
- **Email:** `info@pranayogastudio.de` (the site's contact address) receives nothing today: the domain has no MX record. At launch it becomes an OVH redirect to the client's Gmail, if her Web Hosting includes email at no extra cost. Otherwise it's skipped (user, 2026-12-15). Her Gmail address isn't written in the repo.
- **WordPress (corrected 2026-12-15): the live site isn't on her OVH Web Hosting.**
  - It's WordPress 6.7.5 with Elementor Pro and the Astra theme, served as site 43 of a WordPress multisite (`/wp-content/uploads/sites/43/`). The server sits behind Cloudflare, and nobody here can reach it; it probably belongs to the former developer.
  - Her OVH Web Hosting holds only a nearly empty WordPress from August 2026: sample pages, default themes, no images. The user already has a copy of it (files plus database, 2026-10-29).
  - Without access to the live server, its backup is a static copy of the public pages and images, made before the switch.
  - After the switch the old server gets no visitors; whoever pays for it can cancel it.
  - The Web Hosting plan stays because the email redirect belongs to it.
- **Data:** staging is final (user, 2026-12-15). The client stops editing from the final backup until the site is live. The move is the final staging backup, restored with `restore.sh`.
  - The VPS gets new secrets. Users have no API keys, so a new `PAYLOAD_SECRET` only logs everyone out.
- **Backups:** nightly local backups (7 kept), as on staging. No off-server copy (dropped by the user, 2026-12-15); the user downloads one now and then.
- **Email adapter:** not at launch (user, 2026-12-15). "Forgot password" stays off, and passwords are set by hand.
- **Staging:** shut down after launch (user, 2026-12-15). The stack stops the day after launch and is deleted about two weeks later, together with its DNS record, nginx block and GitHub environment.
- **Deploys:** `master` deploys to OVH (GitHub environment `production`). Once the workflow changes, staging gets no more deploys.

### Repo changes (done 2026-12-15, committed as `b56ab91` straight to `master`)
1. No `env.example` in git (user, 2026-12-15). The user writes `.env` by hand on the server: `docs/DEPLOY-OVH.md`, step 5, lists the seven settings and generates the four keys with `openssl rand -hex 32`. `deploy.sh` and `compose.yml` point to that step instead of the missing `deploy/env.example`.
2. `deploy/caddy/`:
   - `pranayoga.caddy`, shared: 16 MB body limit, 404 for `/next/refresh` and `/next/health`, proxy to `127.0.0.1:3100`, and a short "wird gerade aktualisiert" page on 502/503/504.
   - `Caddyfile.prelaunch` (replaced `Caddyfile.test` with `ovh.pickmajob.cc`, 2026-12-15, not committed yet): `pranayogastudio.de` and `www` with `tls internal`.
   - `Caddyfile.live`: `pranayogastudio.de`, plus `www` redirecting to it.
3. `deploy/compose.yml`: limits for a server of its own. App 1 GB (heap 640 MB). Database 512 MB with `shared_buffers=128MB`, `effective_cache_size=384MB`, `work_mem=4MB` and `maintenance_work_mem=64MB`. Comments say "server" instead of "droplet".
4. `.github/workflows/deploy.yml`:
   - The deploy job uses environment `production`, `vars.SITE_URL` and concurrency group `deploy-production`. The workflow is named "CI and deploy".
   - The smoke test has no shared login: the pages answer 200, and `/next/refresh/` and `/next/health/` answer 404 from outside. Since 2026-12-15 (not committed yet) it connects to `DEPLOY_HOST` with `--resolve` and accepts Caddy's own certificate while `PRELAUNCH` is `true`. A throwaway Caddy with `Caddyfile.prelaunch` and a stub app passed it, failed it without `PRELAUNCH` (certificate), and showed the 503 note, the `www` and `http` redirects and the internal certificate.
5. Comments in `Dockerfile` and `src/lib/securityHeaders.ts`. A note at the top of `docs/DEPLOY.md` pointing to `docs/DEPLOY-OVH.md`. `docker/start.mjs` keeps its note about the 1 GB droplet, which explains why the container runs one process.
- **Checks (2026-12-15):**
  - `caddy validate` passes for both Caddyfiles (Caddy 2.11.9, in the `caddy:2` image).
  - A throwaway Caddy in front of a stub app: with the app down, every page answers 503 with the note. `/next/refresh` and `/next/health` answer 404. `/next/preview/` passes, and a 17 MB upload gets 413.
  - `docker compose config` parses the new limits.
  - Prettier and ESLint are clean.
  - The push to `master` ran the whole pipeline. Its Deploy job can't succeed until `production` has its secrets (`docs/DEPLOY-OVH.md`, step 8); the first real deploy is a manual "Run workflow" there.
