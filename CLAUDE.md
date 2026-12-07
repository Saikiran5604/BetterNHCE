# CLAUDE.md — Agent Guide for BetterNHCE

Read this before making any changes to this codebase.

## What This Is

BetterNHCE is a community content hub for MTech CSE students at New Horizon College of Engineering (NHCE), Bangalore. Students browse notes, slides, question papers, and question banks organized by semester and subject. They can upload content, chat anonymously, and curate important questions.

**Live:** https://better-nhce.vercel.app

## Tech Stack

- **Next.js 16** — App Router, TypeScript, all pages are client components (`"use client"`)
- **Tailwind CSS 4** — styling via CSS custom properties (see `globals.css` for theme vars)
- **Firebase Auth** — Google sign-in only
- **Cloud Firestore** — all data storage (no SQL, no backend server)
- **Vercel** — hosting, auto-deploys from GitHub (push to `main` → production, PR branch → preview)

## Architecture

```
Browser → Next.js App Router → Firebase (Auth + Firestore)
                              → Static PDFs from /public/materials/
```

There is NO backend server. All data operations happen client-side via Firebase SDK. The Next.js app is purely a frontend SPA deployed as static pages on Vercel.

### Key Directories

```
src/app/           → Pages (each folder = route)
src/components/    → Navbar, Footer, ContentViewer
src/context/       → AuthContext (Firebase Auth), ThemeContext (dark/light)
src/lib/           → Shared utilities
public/materials/  → Static PDF files served directly
```

### Critical Files

| File | Role | When to Edit |
|------|------|-------------|
| `src/lib/data.ts` | Subjects, semesters, content types, syllabus links | When curriculum changes |
| `src/lib/admin.ts` | Admin email check via `NEXT_PUBLIC_ADMIN_EMAILS` env var | Never hardcode emails here |
| `src/lib/firebase.ts` | Firebase initialization (lazy singleton pattern) | Rarely — only if adding Firebase services |
| `src/lib/urls.ts` | URL handling for local PDFs, Drive links, embed URLs | When adding new file type support |
| `src/app/content/page.tsx` | Main content browser + inline PDF viewer | Most complex page — be careful |
| `firestore.rules` | Firestore security rules | Deploy separately: `firebase deploy --only firestore:rules` |
| `next.config.ts` | Headers — `/materials/*` has NO X-Frame-Options so PDFs render in iframes | Don't add X-Frame-Options to materials path |

## Firestore Collections

| Collection | Purpose |
|------------|---------|
| `content` | Resources (notes, slides, QPs). Key fields: `title`, `subject`, `subjectCode`, `semester`, `type`, `fileUrl`, `status` ("pending"/"approved"), `uploaderId` |
| `admins` | Admin users. Doc ID = Firebase UID |
| `contributors` | Per-user upload counts |
| `bookmarks` | Per-user bookmarked content IDs. Doc ID = Firebase UID |
| `chat` | Anonymous chat messages |
| `questions` | Important exam questions |

### Content Approval Flow

```
User uploads → status: "pending" (Firestore rule enforces this)
Admin approves → status: "approved" (only admins can change status)
Content page → queries where status == "approved"
```

Firestore rules enforce: only signed-in users can create with `status: "pending"` and `uploaderId == auth.uid`. Only admins can update status.

## Environment Variables

All in `.env.local` (gitignored, never commit):

```
NEXT_PUBLIC_FIREBASE_API_KEY
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
NEXT_PUBLIC_ADMIN_EMAILS          ← comma-separated admin Gmail addresses
```

These same vars must be set in Vercel project settings for production.

## Common Tasks

### Add a new subject
Edit `src/lib/data.ts` → `SUBJECTS` array. Add with correct `code`, `name`, `semester`, `credits`.

### Add static PDF content
1. Place PDFs in `public/materials/<subject-folder>/`
2. Create Firestore docs pointing to `/materials/<subject-folder>/filename.pdf`
3. URL-encode spaces/special chars in `fileUrl` field (e.g., `%20` for space)

### Add a new page/route
Create `src/app/<route>/page.tsx` with `"use client"` directive. Add to `NAV_LINKS` in `src/components/Navbar.tsx` and footer links in `src/components/Footer.tsx`.

### Modify Firestore rules
Edit `firestore.rules`, then deploy: `firebase deploy --only firestore:rules`

### Deploy
Vercel is connected to GitHub and auto-deploys:
- **PR opened/updated** → Vercel creates a **Preview** deployment (unique URL posted on the PR)
- **PR merged to `main`** → Vercel auto-deploys to **Production** at `https://better-nhce.vercel.app`

Manual deploy (only if auto-deploy is down):
```bash
npx vercel --prod
```

### Revert a Bad Deploy
**Option A — Revert the merge commit (recommended):**
```bash
git revert -m 1 <merge-commit-hash>
git push origin main
# Vercel auto-deploys the reverted state
```
Or use GitHub's "Revert" button on the merged PR page, then merge the revert PR.

**Option B — Instant Vercel rollback:**
Vercel Dashboard → Deployments → find last good deploy → "..." → "Promote to Production"

## Gotchas

- **All pages are client components** — every page.tsx starts with `"use client"`. No server components or server actions.
- **X-Frame-Options** — `/materials/*` has NO X-Frame-Options header (configured in `next.config.ts`). This is intentional so PDFs render in iframes. Don't change this.
- **URL encoding** — Firestore `fileUrl` values for files with spaces need manual URL encoding (`%20`). The `urls.ts` helpers handle decoding for display.
- **Firebase lazy init** — `src/lib/firebase.ts` uses `getFirebaseDb()` / `getFirebaseAuth()` functions that initialize on first call. Don't import `db` or `auth` directly.
- **Admin check** — Admin status comes from two sources: (1) `NEXT_PUBLIC_ADMIN_EMAILS` env var for client-side UI, (2) `admins` Firestore collection for security rules.
- **Theme** — Uses CSS custom properties (`var(--bg-primary)`, `var(--accent)`, etc.) defined in `globals.css`. Don't use hardcoded colors.
- **No backend** — There is no API route, no server action, no middleware. Everything is client → Firestore direct.

## Contributing — Branch & PR Workflow

**Never push directly to `main`.** All changes go through a pull request.

### Steps

1. Create a feature branch from `main`:
   ```bash
   git checkout main && git pull
   git checkout -b feat/your-feature-name
   ```
2. Make your changes, commit with clear messages
3. Push your branch and open a PR:
   ```bash
   git push -u origin feat/your-feature-name
   gh pr create --title "feat: description" --body "What changed and why"
   ```
4. Vercel posts a **Preview URL** on the PR — reviewer tests the changes there
5. Reviewer approves and merges → Vercel **auto-deploys to production**

### Branch Naming

| Prefix | Use |
|--------|-----|
| `feat/` | New feature or page |
| `fix/` | Bug fix |
| `chore/` | Cleanup, deps, config |
| `content/` | Adding/updating static PDFs or Firestore content |

## Before Creating a PR — Agent Checklist

If you are an AI agent or developer preparing a PR, verify ALL of these before opening it:

### Build & Lint
- [ ] `npx next build` passes with zero errors — never open a PR with a broken build
- [ ] No TypeScript errors (`error TS*` in build output)
- [ ] No unused imports or variables (build will warn)

### Security
- [ ] No API keys, secrets, tokens, or real email addresses in any file
- [ ] `.env.local` is NOT staged (`git status` — it must stay gitignored)
- [ ] No hardcoded Firebase config — all values come from `process.env.NEXT_PUBLIC_*`
- [ ] Firestore rules changes have been reviewed for security (no open writes)

### Functionality
- [ ] New pages have `"use client"` directive at the top
- [ ] New pages are added to `NAV_LINKS` in `Navbar.tsx` and links in `Footer.tsx` (if user-facing)
- [ ] All colors use CSS variables (`var(--bg-primary)`, etc.) — no hardcoded hex/rgb
- [ ] PDF files in `public/materials/` have correct `fileUrl` with proper URL encoding in Firestore docs
- [ ] Content viewer still works — don't add X-Frame-Options to `/materials/*`

### Firestore
- [ ] If you changed `firestore.rules`, note it in the PR — rules deploy separately from the app
- [ ] New collections or fields are documented in this file's "Firestore Collections" section
- [ ] Content docs follow the schema: `title`, `subject`, `subjectCode`, `semester`, `type`, `fileUrl`, `status`, `uploaderId`

### PR Description
- [ ] Title follows conventional format: `feat:`, `fix:`, `chore:`, `content:`
- [ ] Body explains WHAT changed and WHY
- [ ] If adding content: list which subjects/files were added
- [ ] If changing Firestore rules: include the rule diff in the PR body

### What NOT to Include in a PR
- `.env.local` or any `.env*` file
- `node_modules/`, `.next/`, build artifacts
- Temporary seed/migration pages (remove before PR)
- Changes to `package-lock.json` without corresponding `package.json` changes

## Do NOT

- Push directly to `main` — always use a feature branch and PR
- Hardcode API keys, emails, or Firebase config anywhere in source
- Add X-Frame-Options headers to the `/materials/*` path
- Use server components or server actions (the app is fully client-side)
- Change Firestore security rules without deploying them separately
- Commit `.env.local` or any `.env*` file
- Merge your own PR without reviewer approval
