# PM Portfolio v1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy Gulshan's PM portfolio: a whiteboard homepage, browser-style case-study pages, a file-based content system, and a Supabase-backed RICE playground and contact form.

**Architecture:** Next.js App Router (TypeScript) site. Content is MDX files in `content/` read at build time by a small typed loader; pages derive from it. Supabase (anon key only, RLS on) stores RICE scenarios, contact messages and page events through two API routes plus one RPC. Pure logic (content loader, RICE maths, contact validation, drag-vs-click) is unit-tested with Vitest; UI is verified with real-browser screenshots.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, `@supabase/supabase-js`, `gray-matter`, `next-mdx-remote`, `zod`, Vitest (dev only), Playwright Chromium (already installed) for screenshots.

**Spec:** `docs/superpowers/specs/2026-12-06-pm-portfolio-design.md`

## Global Constraints

- Next.js App Router, TypeScript; deploy on Vercel from GitHub `main`; GitHub account `gulshan2702`.
- Supabase project `pm-portfolio` (id `dbpmthhkmjtmhylpdtsm`, ap-south-1), free plan; browser uses the publishable key only; RLS on for every table.
- No auth, no CMS screen, no dark mode, no comments, no newsletter, no AI chat in v1.
- Secrets only as environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`); never read or print `.env*` files; `.env*` and `.superpowers/` are git-ignored; commit `.env.example`.
- Board `#F3F4F8`, dot grid `#C5CADB`, ink `#171A2B`, blue `#3B5BFF`, stickies `#FFE45C` / `#FFB3DA` / `#B9F0D4`, cursors `#8A3FFC` / `#00A36C`, browser chrome `#DDE1EA` / `#C9CFDD`.
- Fonts: Bricolage Grotesque (display, 800) and Figtree (body) via `next/font`. Sentence case; no all-caps labels; body line length under 75 characters.
- Quality floor: responsive from 375px, visible keyboard focus, 4.5:1 contrast, `prefers-reduced-motion` respected, 44px touch targets, alt text on images.
- Numbers only from the resume or from Gulshan; client names anonymised; no phone number or account email on the site; seed content is `published: false` until Gulshan supplies the real story.
- Never send or post anything on Gulshan's behalf. Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.

## Review Focus

- Contact form given empty, over-long, HTML-containing or honeypot-filled input: invalid input is rejected with a field-level message; a filled honeypot returns success but stores nothing. (Task 5)
- Playground opened with a malformed or unknown `?s=` id: shows an empty state saying the scenario wasn't found, not a crash. (Task 6)
- RICE with effort 0, blank fields, negative numbers, or zero ideas: score is 0, never `NaN` or `Infinity`; ranking stays stable. (Task 6)
- Content file with missing required frontmatter, a duplicate slug, or `published: false` in production: build fails naming the file, or the piece is excluded. (Task 2)
- Homepage with zero or more than six featured pieces: shows an empty-board message, or caps at six plus a "See all work" frame. (Task 4)
- Touch scrolling on mobile must not be hijacked by dragging. (Task 4)

## File Structure

```
package.json  tsconfig.json  next.config.ts  vitest.config.ts  .gitignore  .env.example
content/*.mdx                         seed pieces (published: false)
supabase/migrations/0001_init.sql
src/app/layout.tsx globals.css        fonts, tokens, header/footer
src/app/page.tsx                      whiteboard home
src/app/work/page.tsx  work/[slug]/page.tsx
src/app/notes/page.tsx notes/[slug]/page.tsx
src/app/playground/page.tsx  about/page.tsx  contact/page.tsx  sitemap.ts
src/app/api/contact/route.ts  api/event/route.ts
src/lib/content.ts  rice.ts  contact.ts  events.ts  drag.ts  site.ts  supabase.ts
src/components/ SiteHeader SiteFooter Board Frame Sticky Cursor BrowserWindow
                Note MetricsStrip FilterBar RiceTool ContactForm PageViewBeacon
tests/ content.test.ts rice.test.ts contact.test.ts events.test.ts drag.test.ts
tests/fixtures/content/ good.mdx dup-a.mdx dup-b.mdx missing-title.mdx draft.mdx
```

---

### Task 1: Scaffold, tokens, shell

**Files:** Create all root config files, `src/app/layout.tsx`, `src/app/globals.css`, `src/components/SiteHeader.tsx`, `SiteFooter.tsx`, `src/lib/site.ts`, `.gitignore`, `.env.example`.

**Interfaces:**
- Produces: `site` in `src/lib/site.ts`: `{ name: string; role: string; links: { linkedin: string; github: string; email: string; resume: string }; stickies: { id: string; text: string; color: 'yellow'|'pink'|'green'; x: number; y: number; rotate: number }[]; nav: { label: string; href: string }[] }`. Placeholders for LinkedIn, email and resume are clearly marked `TODO` until Gulshan supplies them. GitHub is `https://github.com/gulshan2702`.
- Produces: CSS custom properties for every colour in Global Constraints; `.sr-only` and visible `:focus-visible` ring styles.

- [ ] **Step 1:** Install only the packages Gulshan approved (plus Vitest, see handoff): run `npm create next-app` non-interactively into the project root (TypeScript, App Router, Tailwind, `src/` dir, no ESLint prompts needed), then `npm i @supabase/supabase-js gray-matter next-mdx-remote zod` and `npm i -D vitest`. Run `git init -b main`.
- [ ] **Step 2:** Write `.gitignore` (adds `.env*` except `.env.example`, `.superpowers/`, `.next/`, `node_modules/`) and `.env.example` listing the two variable names with empty values.
- [ ] **Step 3:** Implement tokens, fonts, `SiteHeader` (nav from `site.nav`, LinkedIn and GitHub icon links with accessible names) and `SiteFooter` in `layout.tsx`.
- [ ] **Step 4:** Verify: `npm run build` exits 0; `npm run dev`, screenshot `/` at 1440px and 375px with `playwright-cli` and confirm header, fonts and focus ring.
- [ ] **Step 5:** Commit `chore: scaffold Next.js app, tokens and shell`.

---

### Task 2: Content system and browser-style piece page

**Files:** Create `src/lib/content.ts`, `src/components/BrowserWindow.tsx`, `Note.tsx`, `MetricsStrip.tsx`, `src/app/work/[slug]/page.tsx`, `content/fulfilment-35.mdx`, `tests/content.test.ts`, `tests/fixtures/content/*`, `vitest.config.ts`.

**Interfaces:**
- Produces in `content.ts`:
  - `type ContentType = 'case-study'|'teardown'|'ux'|'note'`
  - `interface Metric { label: string; value: string }`
  - `interface ContentMeta { title: string; slug: string; type: ContentType; summary: string; date: string; tags: string[]; featured: boolean; published: boolean; metrics: Metric[]; cover?: string }`
  - `interface ContentItem extends ContentMeta { body: string }`
  - `parseContentFile(raw: string, filename: string): ContentItem` (throws an `Error` whose message contains `filename` and the missing field)
  - `loadAll(dir?: string, opts?: { includeDrafts?: boolean }): ContentItem[]` (default dir `content/`; drafts included only when `includeDrafts` is true, which defaults to `process.env.NODE_ENV !== 'production'`; sorted by `date` descending; throws on duplicate `slug` naming both files)
  - `getRelated(items: ContentItem[], current: ContentItem, max?: number): ContentItem[]` (default max 4; most shared tags first, then newest; excludes `current`)
- Produces: `<BrowserWindow tabs={{label,href,active?}[]} path={string}>`; `<Note>` (yellow margin note, inline callout under 768px); `<MetricsStrip metrics={Metric[]}/>`.

- [ ] **Step 1:** Write failing tests in `tests/content.test.ts`: `parseContentFile throws naming the file and "title" when title is missing`; `loadAll throws when two files share a slug and the message names both`; `loadAll excludes published:false when includeDrafts is false and includes it when true`; `loadAll sorts newest first`; `getRelated ranks by shared tags and excludes the current item`.
- [ ] **Step 2:** `npx vitest run tests/content.test.ts` → FAIL (module not found).
- [ ] **Step 3:** Implement `content.ts` with `gray-matter`; every required field is validated; `tags` default to `[]`.
- [ ] **Step 4:** `npx vitest run tests/content.test.ts` → all PASS.
- [ ] **Step 5:** Build `/work/[slug]` (static params from `loadAll`, 404 for unknown slug, MDX via `next-mdx-remote/rsc` with `Note` and `MetricsStrip` registered, tab strip from `getRelated`, address bar showing `/work/<slug>`, "Also open" panel, metadata and OG tags). Write `content/fulfilment-35.mdx` as a draft containing only resume facts (10+ accounts, India and APAC, fulfilment +35%, retention +15%) and the PM section headings with clearly marked `TODO` prompts for Gulshan's real story.
- [ ] **Step 6:** Verify in dev (drafts visible): screenshot `/work/fulfilment-35` at 1440, 768 and 375px; confirm tabs are real links and the margin notes collapse inline on mobile. Verify `NODE_ENV=production npm run build` does not generate the draft page.
- [ ] **Step 7:** Commit `feat: content system and browser-style piece page`.

---

### Task 3: Work index and filters

**Files:** Create `src/app/work/page.tsx`, `src/components/FilterBar.tsx`; modify `src/lib/content.ts`; extend `tests/content.test.ts`.

**Interfaces:**
- Consumes: `ContentItem`, `loadAll`.
- Produces: `filterContent(items: ContentItem[], f: { type?: ContentType; tag?: string }): ContentItem[]` and `allTags(items: ContentItem[]): string[]` (sorted, unique).

- [ ] **Step 1:** Failing tests: `filterContent by type returns only that type`; `filterContent by tag returns only items with that tag`; `filterContent with both applies both`; `allTags returns sorted unique tags`; `filterContent on an empty list returns []`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Build `/work` (type chips and skill-tag chips driven by `searchParams`, a result count that is announced to screen readers, an empty state that says "Nothing here yet" and links back to all work).
- [ ] **Step 6:** Screenshot at 375 and 1440; keyboard-tab through the chips. **Step 7:** Commit `feat: work index with filters`.

---

### Task 4: Whiteboard home

**Files:** Create `src/components/Board.tsx`, `Frame.tsx`, `Sticky.tsx`, `Cursor.tsx`, `src/lib/drag.ts`, `tests/drag.test.ts`; modify `src/app/page.tsx`, `src/lib/content.ts` (add `getFeatured`), `tests/content.test.ts`.

**Interfaces:**
- Consumes: `site.stickies`, `loadAll`.
- Produces: `getFeatured(items: ContentItem[], max?: number): ContentItem[]` (default 6; only `featured: true`; newest first); `isClick(dx: number, dy: number, threshold?: number): boolean` (default 5; true when `Math.hypot(dx,dy) < threshold`); `<Board frames={ContentItem[]} />`.

- [ ] **Step 1:** Failing tests: `getFeatured caps at max`; `getFeatured returns [] when nothing is featured`; `isClick is true for a 2px move and false for a 12px move`; `isClick is true for zero movement`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement `getFeatured` and `isClick`. **Step 4:** Run → PASS.
- [ ] **Step 5:** Build the board per the spec: dotted board, "Gulshan's PM board" chip, headline "Hi, I'm Gulshan. Pick anything up.", one context line, `Frame`s from `getFeatured` plus a final "See all work" frame, `Sticky` notes from `site.stickies`, two decorative `Cursor`s and the "What would you cut first?" bubble linking to `/playground`. Empty state when there are no featured pieces: a frame saying what is coming and linking to the playground.
- [ ] **Step 6:** Dragging on `(pointer: fine)` devices only, using pointer events; use `isClick` so a click still navigates; touch devices never start a drag, so vertical scroll works. Under 768px the board renders as a vertical stack. One settle-in animation on load; all motion removed under `prefers-reduced-motion`.
- [ ] **Step 7:** Verify with `playwright-cli`: 1440px screenshot matches the approved mock; drag a sticky and confirm it moves; click a frame and confirm navigation; 375px shows the stack; with reduced motion set, nothing animates. Temporarily mark seed pieces `featured: true` to check the cap and the "See all work" frame, then revert.
- [ ] **Step 8:** Commit `feat: whiteboard home`.

---

### Task 5: Supabase schema, contact and events

**Files:** Create `supabase/migrations/0001_init.sql`, `src/lib/supabase.ts`, `src/lib/contact.ts`, `src/lib/events.ts`, `src/app/api/contact/route.ts`, `src/app/api/event/route.ts`, `src/components/ContactForm.tsx`, `PageViewBeacon.tsx`, `src/app/contact/page.tsx`, `tests/contact.test.ts`, `tests/events.test.ts`.

**Interfaces:**
- Produces: `contactSchema` (zod): `name` 1–80, `email` valid and at most 120, `message` 10–2000 characters, `website` honeypot that must be empty or absent.
- Produces: `submitContact(raw: unknown, insert: (row: { name: string; email: string; message: string }) => Promise<void>): Promise<{ status: 200 | 400 | 500; fieldErrors?: Record<string, string> }>` (honeypot filled → `{status:200}` with `insert` never called; insert throws → `{status:500}`).
- Produces: `eventSchema`: `path` starts with `/` and is at most 200 characters; `event` is one of `view`, `open_case_study`, `rice_save`, `contact_submit`. `parseEvent(raw: unknown): { path: string; event: string } | null`.
- Produces: `getSupabase(): SupabaseClient` reading the two env vars; throws a clear error naming the missing variable.

- [ ] **Step 1:** Failing tests: `submitContact rejects empty name with fieldErrors.name`; `rejects a 2001-character message`; `rejects an invalid email`; `accepts HTML in message but stores it unchanged (rendering escapes it)`; `honeypot filled returns 200 and never calls insert`; `insert failure returns 500`; `parseEvent returns null for path "evil" and for an unknown event name`; `parseEvent accepts "/work/x" with "view"`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement `contact.ts` and `events.ts`. **Step 4:** Run → PASS.
- [ ] **Step 5:** Write `0001_init.sql`: tables `rice_scenarios(id uuid pk default gen_random_uuid(), items jsonb not null check (jsonb_typeof(items)='array' and jsonb_array_length(items) <= 8), created_at timestamptz default now())`, `contact_messages(id, name, email, message, created_at)` with length checks, `page_events(id, path, event, created_at)` with length checks; RLS enabled on all three; anon `insert` policies only; a `security definer` function `get_rice_scenario(p_id uuid) returns jsonb` granted to `anon` as the only read path for scenarios. Apply with the Supabase MCP `apply_migration`, then run `get_advisors` (security and performance) and fix every finding.
- [ ] **Step 6:** Implement the two routes using `submitContact` and `parseEvent` (no personal data in events), `ContactForm` (visible labels, errors beside fields, hidden honeypot, a success message that names what happens next) and `PageViewBeacon`.
- [ ] **Step 7:** Verify against the real project: submit a valid message, confirm the row exists via `execute_sql`; confirm an anonymous `select` on `contact_messages` returns no rows; post an event and confirm it is stored. Set the two env vars locally from the Supabase MCP `get_project_url` and `get_publishable_keys` without printing the key.
- [ ] **Step 8:** Commit `feat: Supabase schema, contact form and page events`.

---

### Task 6: RICE playground

**Files:** Create `src/lib/rice.ts`, `src/components/RiceTool.tsx`, `src/app/playground/page.tsx`, `tests/rice.test.ts`.

**Interfaces:**
- Produces: `interface RiceItem { id: string; name: string; reach: number; impact: number; confidence: number; effort: number }` (reach: people per quarter, at least 0; impact: one of 0.25, 0.5, 1, 2, 3; confidence: 0–100; effort: person-months, above 0); `MAX_ITEMS = 8`; `riceScore(i: RiceItem): number` (`reach * impact * (confidence/100) / effort`; returns 0 when `effort <= 0`, or any field is not finite or negative); `rankItems(items: RiceItem[]): (RiceItem & { score: number; rank: number })[]` (descending score, ties keep input order, rank starts at 1).

- [ ] **Step 1:** Failing tests: `riceScore(1000, 2, 80, 4) is 400`; `effort 0 gives 0, not Infinity`; `NaN reach gives 0`; `negative impact gives 0`; `rankItems keeps input order on ties`; `rankItems([]) is []`; `rankItems assigns ranks 1..n`.
- [ ] **Step 2:** Run → FAIL. **Step 3:** Implement. **Step 4:** Run → PASS.
- [ ] **Step 5:** Build `RiceTool`: add, edit and remove up to `MAX_ITEMS` ideas, live re-ranking, labelled inputs, a short explainer of when RICE helps and when it misleads, and "Save and share", which inserts a row through the Supabase client and shows a copyable `/playground?s=<uuid>` link plus a `rice_save` event. On load with `?s=`, call RPC `get_rice_scenario`; for a malformed uuid, an unknown id or a network error, show "That scenario wasn't found. Start a new one below." and keep the tool usable.
- [ ] **Step 6:** Verify: save a scenario, reload from its link and see the same ranking; open `?s=not-a-uuid` and `?s=00000000-0000-0000-0000-000000000000` and confirm the empty state; set effort to 0 and confirm no `NaN` is shown; screenshot at 375 and 1440.
- [ ] **Step 7:** Commit `feat: RICE playground with shareable scenarios`.

---

### Task 7: About, notes, metadata, seed drafts

**Files:** Create `src/app/about/page.tsx`, `src/app/notes/page.tsx`, `src/app/notes/[slug]/page.tsx`, `src/app/sitemap.ts`, `content/voc-to-rice.mdx`, `content/teardown-draft.mdx`, `content/ux-draft.mdx`, `content/first-note.mdx`; modify `layout.tsx` for default metadata.

**Interfaces:** Consumes `loadAll`, `filterContent`, `site.links`.

- [ ] **Step 1:** Build About (story from the resume: engineer, then product ops, then PM; photo slot with alt text; resume download; LinkedIn and GitHub links; no phone number). Build `/notes` and `/notes/[slug]` by reusing the content system with `type: 'note'`.
- [ ] **Step 2:** `sitemap.ts` lists only published pieces plus the static routes. Add `metadata` and Open Graph defaults, and per-piece metadata from frontmatter.
- [ ] **Step 3:** Write the four remaining seed files as `published: false` drafts: facts only from the resume, structure ready, `TODO` prompts for Gulshan.
- [ ] **Step 4:** Verify `NODE_ENV=production npm run build` succeeds, and `/sitemap.xml` lists no drafts. Screenshot About at 375 and 1440.
- [ ] **Step 5:** Commit `feat: about, notes, sitemap and seed drafts`.

---

### Task 8: Quality pass

**Files:** Modify as findings require.

- [ ] **Step 1:** Screenshots of Home, `/work`, a piece, `/playground`, `/about`, `/contact` at 375, 768 and 1440px; fix overflow and clipping.
- [ ] **Step 2:** Keyboard-only walk-through of Home, a piece and the playground; every control reachable, focus visible, no traps.
- [ ] **Step 3:** Contrast and alt-text check; reduced-motion check; fix findings.
- [ ] **Step 4:** Lighthouse performance and accessibility at or above 90 on Home and a piece, desktop and mobile. This needs the `lighthouse` package or a Chrome path; ask Gulshan before installing it.
- [ ] **Step 5:** `npx vitest run` all green and `NODE_ENV=production npm run build` exits 0. Commit `chore: quality pass`.

---

### Task 9: GitHub and Vercel

**Files:** none (repo and project settings).

- [ ] **Step 1:** Confirm with Gulshan whether the repo is public or private, then `gh repo create gulshan2702/pm-portfolio --source=. --push`. Confirm `.env*` and `.superpowers/` are absent from the pushed tree.
- [ ] **Step 2:** `vercel link`, add the two env vars to Production and Preview with `vercel env add` (values not printed), connect the GitHub repo, and `vercel deploy --prod`.
- [ ] **Step 3:** Verify the live URL: all routes return 200, a contact message and a saved scenario land in Supabase, every link resolves, and the drafts are absent. Report the URL.
