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
- **Vercel** — hosting, deploy with `npx vercel --prod`

## Architecture

```
Browser → Next.js App Router → Firebase (Auth + Firestore)
                              → Static PDFs from /public/materials/
```

There is NO backend server. All data operations happen client-side via Firebase SDK. The Next.js app is purely a frontend SPA deployed as static pages on Vercel.

### Key Directories

```
src/app/           → Pages (each folder = route)
src/components/    → Navbar, Footer, PDFViewer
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
```bash
npx vercel --prod
```

## Gotchas

- **All pages are client components** — every page.tsx starts with `"use client"`. No server components or server actions.
- **X-Frame-Options** — `/materials/*` has NO X-Frame-Options header (configured in `next.config.ts`). This is intentional so PDFs render in iframes. Don't change this.
- **URL encoding** — Firestore `fileUrl` values for files with spaces need manual URL encoding (`%20`). The `urls.ts` helpers handle decoding for display.
- **Firebase lazy init** — `src/lib/firebase.ts` uses `getFirebaseDb()` / `getFirebaseAuth()` functions that initialize on first call. Don't import `db` or `auth` directly.
- **Admin check** — Admin status comes from two sources: (1) `NEXT_PUBLIC_ADMIN_EMAILS` env var for client-side UI, (2) `admins` Firestore collection for security rules.
- **Theme** — Uses CSS custom properties (`var(--bg-primary)`, `var(--accent)`, etc.) defined in `globals.css`. Don't use hardcoded colors.
- **No backend** — There is no API route, no server action, no middleware. Everything is client → Firestore direct.

## Do NOT

- Hardcode API keys, emails, or Firebase config anywhere in source
- Add X-Frame-Options headers to the `/materials/*` path
- Use server components or server actions (the app is fully client-side)
- Change Firestore security rules without deploying them separately
- Commit `.env.local` or any `.env*` file
