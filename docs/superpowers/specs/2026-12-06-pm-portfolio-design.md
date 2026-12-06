# PM Portfolio: v1 Design

Date: 2026-12-06. Owner: Gulshan Kumar. Status: awaiting approval.

## Intent and why

Gulshan is a technical consultant in product operations at a B2B interview-technology SaaS (₹1–2 Cr owned across 40+ client accounts, +35% fulfilment, +15% retention, NPS +20) with an engineering background, moving into product management (APM, Product Analyst, Product Ops). Their resume has strong metrics but no recent shippable PM artefact. This site is that artefact.

A recruiter or hiring manager lands on a link from a resume or LinkedIn. They should come away believing three things: Gulshan makes sound product decisions, can show the evidence, and builds things end to end. The next action is to open a case study or get in touch. The site should also be worth visiting for people who don't know Gulshan, because it pairs "what I did" with "what is true across PM".

The site is a product in its own right: it will keep growing, and Gulshan will keep adding case studies, teardowns, UI/UX pieces and notes.

## Goals

- A memorable, design-led first impression that people enjoy (the whiteboard).
- A reading experience for case studies that feels serious and structured.
- Content that scales: adding a case study means adding one file. Lists, filters, tags, the homepage board and related-links update themselves.
- Real end-to-end proof of building: a live RICE prioritiser and a contact form backed by Supabase, deployed on Vercel from GitHub.
- Fast, accessible, and good on a phone (recruiters open links on mobile).

## Non-goals (v1)

Authentication, a web-based CMS or admin screen, comments, a newsletter, an AI chat, multi-language, dark mode, a custom domain. These go on the site's own public roadmap.

## Anti-goals (a failure even if it technically works)

- Looks like a template or a generic developer portfolio.
- Reads as a toy: playful visuals that make a hiring manager doubt seniority.
- Invented numbers, invented client names, or case studies that say nothing about a real decision.
- Needs code changes to add a new case study.
- Secrets in the repository.

## Constraints

- Built in a couple of hours, so v1 scope is deliberately small (below).
- Free tiers only: Vercel Hobby, Supabase free plan (project `pm-portfolio`, ap-south-1).
- Next.js (App Router, TypeScript) on Vercel; GitHub account `gulshan2702`.
- No auth. Secrets only as environment variables; never read or print `.env` files.
- Numbers come only from the resume or from Gulshan. Client names are anonymised unless Gulshan has permission.
- Never send or post anything on Gulshan's behalf. Everything is a draft until they publish it.

## Approaches considered

**Design direction (decided by Gulshan).** Rounds of previews covered 11 directions. Gulshan chose the **whiteboard** for the homepage and asked for a mix with the **browser** concept. Rejected: metro map (strong but harder to scan), pop/brutalist (risk of reading as junior), blueprint (best kept for a possible About section later), the three safe layouts (too plain).

**Where content lives (Claude's call, assumed agreed; please confirm).**
- A. Markdown files in the repo: fast, free, versioned, no admin.
- B. Supabase as the CMS: publish without redeploying, but slower to build and a clunky editor.
- C. Hybrid (chosen): content in MDX files; Supabase for the interactive parts (RICE scenarios, contact messages, light analytics).

Trade-off in one line: authors (Gulshan) write in an editor and push, which is natural for an engineer and costs nothing; readers get fast static pages.

**Framework (Claude's call).** Next.js, which is still React. Static pages and proper link previews matter when a recruiter shares a case study on LinkedIn.

## The design

### Information architecture

- `/` Home: the whiteboard.
- `/work` all case studies, teardowns and UI/UX pieces, filterable by type and by skill tag.
- `/work/[slug]` a single piece (the browser-style reading layout).
- `/notes` and `/notes/[slug]` blog posts.
- `/playground` the RICE prioritiser (shareable scenarios).
- `/about` the story (engineer, then product ops, then PM), photo, resume download, LinkedIn and GitHub.
- `/contact` a form stored in Supabase, plus direct links.

Header nav: Work, Notes, Playground, About, Contact, with LinkedIn and GitHub icons.

### Home: the whiteboard

A dotted board. Top-left chip "Gulshan's PM board"; headline "Hi, I'm Gulshan. Pick anything up."; one line of context.

- **Frames** (white cards with a small blue label) are real content: the featured case studies, a teardown, the playground. They are generated from content files marked `featured: true` (max 6 on the board; a final "See all work" frame links to `/work`).
- **Sticky notes** (yellow, pink, green) carry short statements ("40+ accounts, one owner", "Open to APM and Product Analyst roles", "NPS up 20 points"). They come from one config file, not from code.
- **Cursors** labelled "Gulshan" and "You" drift slowly (decorative, off under reduced motion). A speech bubble asks "What would you cut first?" and links to the playground.
- **Dragging:** stickies and frames can be dragged on desktop with pointer events (positions are not saved). Dragging never blocks opening a frame; a click opens it.
- **Mobile (under 768px):** the board becomes a vertical stack in the same visual language; no dragging.
- One orchestrated moment: on first load the frames and stickies settle onto the board once. No scattered hover effects.

### Case study pages: the browser mix

The piece sits in a browser-window frame: a tab strip showing the current piece plus the 3–4 most related pieces (real links by shared tags), an address bar that shows the real path, and a body in the PM structure:

context, problem, role, discovery, decision and trade-offs, result (with numbers), what I'd do differently.

- Yellow margin notes (`<Note>` in MDX) mark each decision and trade-off.
- An "Also open" panel lists related work.
- A metrics strip comes from the frontmatter, so numbers are consistent.
- On mobile the window chrome collapses to a simple header and the margin notes become inline callouts.

### The playground (RICE)

A visitor adds up to 8 ideas and scores Reach, Impact, Confidence and Effort. The list re-ranks live. "Save and share" stores the scenario in Supabase and gives a link (`/playground?s=<uuid>`). A short explainer states when RICE helps and when it misleads. The page also records no personal data.

### Content system

One folder, `content/`, of MDX files with frontmatter:

```
title, slug, type (case-study | teardown | ux | note), summary, date,
tags (skills: discovery, prioritisation, metrics, stakeholders, ux, ...),
featured (bool), published (bool), metrics [{label, value}], cover (optional)
```

Adding a piece = add a file, set `published: true`, push. Lists, filters, tag pages, related links, the sitemap and the homepage frames all derive from the files. Drafts (`published: false`) never appear in production.

### Data (Supabase, no auth)

Tables with row-level security on and anonymous access limited to what each needs:

- `rice_scenarios(id uuid pk, items jsonb, created_at)`: anon insert and select by id.
- `contact_messages(id, name, email, message, created_at)`: anon insert only; nobody can read through the public API. Includes a honeypot field and server-side length limits.
- `page_events(id, path, event, created_at)`: anon insert only. No IP, no user identifiers. Used to see which pieces get read.

The public (publishable) key is the only key in the browser. After the migration I run the Supabase security advisor and fix anything it flags.

### Visual system

- **Board:** `#F3F4F8` with a dot grid `#C5CADB`. **Ink:** `#171A2B`. **Accent blue:** `#3B5BFF`. **Stickies:** yellow `#FFE45C`, pink `#FFB3DA`, mint `#B9F0D4`. **Cursor purple:** `#8A3FFC`, **cursor green:** `#00A36C`. **Browser chrome:** `#DDE1EA` / `#C9CFDD`.
- **Type:** Bricolage Grotesque (display, weight 800, tight tracking) and Figtree (body). Body line length under 75 characters.
- Sentence case everywhere; no all-caps labels; real, specific copy.
- Quality floor: responsive from 375px, visible keyboard focus, 4.5:1 contrast, reduced-motion respected, 44px touch targets, images with alt text.

### v1 scope and seed content

Build: the shell and design system, Home (whiteboard), `/work` and `/work/[slug]` (browser layout), `/notes`, `/playground`, `/about`, `/contact`, analytics events, deploy.

Seed content (written as drafts from resume facts; Gulshan supplies the real story before anything is published):
1. Case study: fulfilment +35% across 10+ accounts.
2. Case study: voice of customer to a RICE backlog (time to resolution -40%, NPS +20).
3. Teardown: one product Gulshan chooses.
4. UI/UX piece: one before/after redesign Gulshan chooses.
5. One note.

Anything Gulshan doesn't fill in stays unpublished; the site still launches with the board, the playground and the about page.

### Verification before it counts as done

- Lighthouse performance and accessibility at or above 90 on Home and one case study, desktop and mobile.
- Checked at 375, 768 and 1440 widths in a real browser, with screenshots.
- Keyboard-only walk-through of Home, a case study and the playground.
- A saved RICE scenario reloads from its link; a contact message lands in Supabase; neither is readable by the anonymous key where it shouldn't be.
- Production deploy on Vercel from the GitHub `main` branch; all links resolve.

### Build order

1. Scaffold, tokens, fonts, layout shell. 2. Content system and the browser-style piece page with one real file. 3. Whiteboard home. 4. Supabase schema, playground, contact, analytics. 5. About, notes index, polish and checks. 6. GitHub repo, Vercel deploy, final verification.

## Left to the builder

Component structure, the exact MDX libraries, animation timing, the drag implementation, tag colours, empty and error states (written to say what happened and what to do next).

## Decisions and who made them

- Whiteboard homepage, mixed with the browser reading layout: **Gulshan**.
- Multiple, ever-growing case studies; blog; teardowns; UI/UX section; a playground; design-led: **Gulshan**.
- Next.js on Vercel, Supabase, GitHub: **Gulshan** (stack), Claude (Next.js specifically).
- Hybrid content (MDX plus Supabase): **Claude's call**, awaiting confirmation.
- Light mode only for v1, no phone number on the public site, no account email shown: **Claude's calls**.
- RICE as the single playground tool: **Claude's call**.

## Open items (need Gulshan)

- Which email to show publicly (the resume lists one; the accounts use another).
- LinkedIn URL, GitHub profile URL to display, and a photo.
- The real story and details for each seed piece, and which teardown and UI/UX topics.
- Permission to name any client; otherwise anonymised.
- Packages to install (needs approval): `next`, `react`, `typescript`, `tailwindcss`, `@supabase/supabase-js`, `gray-matter`, `next-mdx-remote`, and `zod` for form validation.
