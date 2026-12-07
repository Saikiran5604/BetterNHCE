# BetterNHCE

A community-driven content hub for **MTech CSE** students at **New Horizon College of Engineering** (NHCE), Bangalore.

Browse notes, slides, question papers, question banks, and more — organized by semester and subject. Upload your own materials to help fellow students.

**Live:** [better-nhce.vercel.app](https://better-nhce.vercel.app)

## Features

- **No sign-up required** to browse and view content
- **Built-in PDF viewer** — read documents inline in the browser
- **Community uploads** — sign in with Google to contribute
- **Organized by semester** — filter by semester, subject, and content type
- **Bookmarks** — save content for quick access
- **Workspace** — add multiple files and switch between them
- **Anonymous chat** — real-time chat visible to all, identity hidden
- **Important questions** — community-curated question bank grouped by subject
- **Official syllabus links** — direct access to NHCE syllabus PDFs (2021–2026)
- **Contributor leaderboard** — recognition for top contributors
- **Admin panel** — approve/reject uploads, manage content
- **Dark/Light theme** — toggle via navbar

## Tech Stack

- **Next.js 16** — App Router, React Server Components, TypeScript
- **Tailwind CSS 4** — utility-first styling with CSS variables for theming
- **Firebase Auth** — Google sign-in
- **Cloud Firestore** — content metadata, chat, questions, bookmarks, contributors, admin roles
- **Vercel** — hosting and deployment

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         BROWSER                                 │
│                                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────────┐   │
│  │  Content  │  │   Chat   │  │Questions │  │  Contribute   │   │
│  │  Browser  │  │  (Live)  │  │  Board   │  │  (Upload)     │   │
│  │ + Viewer  │  │          │  │          │  │               │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └───────┬───────┘   │
│       │              │             │                │           │
│  ┌────┴──────────────┴─────────────┴────────────────┴────────┐  │
│  │              React Context Providers                      │  │
│  │         AuthContext (Google Sign-in)                       │  │
│  │         ThemeContext (Dark / Light)                        │  │
│  └──────────────────────┬────────────────────────────────────┘  │
└─────────────────────────┼───────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────────┐
│                     NEXT.JS 16 (App Router)                     │
│                                                                 │
│  ┌─────────────┐  ┌──────────────┐  ┌────────────────────────┐  │
│  │   Pages     │  │  Components  │  │       Lib              │  │
│  │  /content   │  │  Navbar      │  │  firebase.ts (init)    │  │
│  │  /chat      │  │  Footer      │  │  admin.ts (email chk)  │  │
│  │  /questions │  │  PDFViewer   │  │  data.ts (subjects)    │  │
│  │  /admin     │  │              │  │  urls.ts (embed URLs)  │  │
│  │  /contribute│  │              │  │  useBookmarks.ts       │  │
│  └─────────────┘  └──────────────┘  └────────────────────────┘  │
│                                                                 │
│  Static Assets: public/materials/{aa,cp,mct,rmip}/*.pdf         │
└──────────────────────────┬──────────────────────────────────────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
┌──────────────────┐ ┌──────────┐ ┌──────────────┐
│  Firebase Auth   │ │Firestore │ │   Vercel     │
│  (Google OAuth)  │ │          │ │  (Hosting)   │
│                  │ │ content  │ │              │
│  Sign-in flow:   │ │ admins   │ │  Builds &    │
│  User → Google   │ │ chat     │ │  deploys     │
│  → Firebase →    │ │ questions│ │  from git    │
│  Auth token      │ │ bookmarks│ │  or CLI      │
│                  │ │ contrib. │ │              │
└──────────────────┘ └──────────┘ └──────────────┘
```

### Data Flow

```
User browses /content
  → Firestore query: content where status == "approved"
  → Filter by semester / subject / type (client-side)
  → Click "Add" → item added to workspace
  → Click file in workspace → inline PDF viewer (iframe)
  → PDFs served from /materials/* (no X-Frame-Options header)

User uploads via /contribute
  → Creates Firestore doc with status: "pending", uploaderId: uid
  → Admin approves at /admin → status changed to "approved"
  → Content now visible on /content

Chat (/chat)
  → Firestore onSnapshot (real-time listener)
  → Messages show as "Anonymous" to others, "You" to author
  → Author or admin can delete
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx            # Home / landing page
│   ├── layout.tsx          # Root layout (Navbar, Footer, providers)
│   ├── globals.css         # Theme CSS variables + global styles
│   ├── admin/
│   │   ├── page.tsx        # Admin dashboard (approve/reject uploads)
│   │   └── seed/page.tsx   # Admin-only content seeding/migration tool
│   ├── chat/page.tsx       # Anonymous real-time chat
│   ├── content/page.tsx    # Content browser + inline PDF viewer
│   ├── contribute/page.tsx # Upload form for new content
│   ├── contributors/page.tsx # Contributor leaderboard
│   ├── questions/page.tsx  # Important questions (grouped by subject)
│   └── syllabus/page.tsx   # Official syllabus links
├── components/
│   ├── Navbar.tsx          # Top navigation bar with theme toggle
│   ├── Footer.tsx          # Site footer with links
│   └── PDFViewer.tsx       # PDF rendering component
├── context/
│   ├── AuthContext.tsx      # Firebase Auth provider (Google sign-in)
│   └── ThemeContext.tsx     # Dark/light theme provider
└── lib/
    ├── admin.ts            # Admin check (email allowlist via env var)
    ├── data.ts             # Subjects, semesters, content types, syllabus links
    ├── firebase.ts         # Firebase app/auth/firestore initialization
    ├── urls.ts             # URL helpers (embed URLs, Drive links, local files)
    └── useBookmarks.ts     # Bookmark hook (Firestore-backed)

public/
└── materials/              # Static PDF files served directly
    ├── aa/                 # Advanced Algorithms
    ├── cp/                 # Concurrent Programming
    ├── mct/                # Mathematics for Computational Thinking
    └── rmip/               # Research Methodology and IPR
```

## Firestore Collections

| Collection | Purpose | Key Fields |
|------------|---------|------------|
| `content` | Uploaded resources (notes, slides, QPs) | `title`, `subject`, `subjectCode`, `semester`, `type`, `fileUrl`, `status`, `uploaderId` |
| `admins` | Admin user records | Document ID = user UID |
| `contributors` | Upload counts per user | `count`, `displayName`, `photoURL` |
| `bookmarks` | Per-user bookmarked content IDs | Document ID = user UID, stores array of content IDs |
| `chat` | Anonymous chat messages | `text`, `uid`, `createdAt` |
| `questions` | Important questions | `question`, `subject`, `subjectCode`, `uid`, `createdAt` |

### Content Approval Flow

1. User uploads via `/contribute` → doc created with `status: "pending"`
2. Admin sees pending uploads at `/admin`
3. Admin approves → `status: "approved"` (now visible on `/content`)
4. Only approved content appears in the public content browser

## Quick Setup

### Prerequisites

- Node.js 18+
- A Firebase project with **Authentication** (Google provider) and **Firestore** enabled
- (Optional) Vercel account for deployment

### 1. Clone and install

```bash
git clone https://github.com/your-username/BetterNHCE.git
cd BetterNHCE
npm install
```

### 2. Configure environment

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
NEXT_PUBLIC_ADMIN_EMAILS=admin1@example.com,admin2@example.com
```

Get the Firebase values from **Firebase Console → Project Settings → General → Your apps → Web app**.

`NEXT_PUBLIC_ADMIN_EMAILS` is a comma-separated list of Google emails that get admin access.

### 3. Deploy Firestore rules

```bash
firebase deploy --only firestore:rules
```

### 4. Set up the first admin

After signing in with Google for the first time, add your UID to the `admins` collection in Firestore Console (or use the `setup-admin.sh` script).

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 6. Deploy to Vercel

```bash
npx vercel --prod
```

Set the same environment variables in **Vercel → Project → Settings → Environment Variables**.

## Adding Content

### Via the UI

1. Sign in with Google at `/contribute`
2. Fill in subject, semester, type, and upload a file or paste a Drive link
3. An admin approves it at `/admin`

### Via static files (bulk)

1. Place PDF files in `public/materials/<subject-folder>/`
2. Use the admin seed page at `/admin/seed` to create Firestore docs pointing to those files
3. The seed page creates docs as `pending` then updates to `approved` (matching Firestore rules)

### File URL format

Local files use paths like `/materials/aa/Module1_Complete_Slides.pdf`. Files with spaces or special characters need URL encoding in the Firestore `fileUrl` field (e.g., `/materials/aa/Question%20Bank.pdf`).

## Content Types

| Type | Description |
|------|-------------|
| Notes | Handwritten or typed class notes |
| Slides | Lecture presentations |
| Textbooks | Reference textbook PDFs |
| Question Papers | Previous exam papers |
| Question Banks | Practice question collections |
| Syllabus | Official syllabus documents |

## Subjects (2024 Scheme)

### Semester 1

| Code | Subject | Credits |
|------|---------|---------|
| 24SCS11 | Mathematics for Computational Thinking | 3 |
| 24SCS12 | Advanced Algorithms | 3 |
| 24SCS13 | Concurrent Programming | 3 |
| 24SCS14 | UX/UI Design Principles | 3 |
| 24SCS15 | Research Methodology and IPR | 3 |
| 24SCL16 | Advanced Algorithms Lab | 2 |
| 24SCL17 | UX/UI Design Principles Lab | 2 |

### Semester 2

| Code | Subject | Credits |
|------|---------|---------|
| 24SCS21 | Cloud Computing & Virtualization | 3 |
| 24SCS22 | Devops | 3 |
| 24SCS23 | Artificial Intelligence | 3 |
| 24SCS24X | Professional Elective - 1 | 3 |
| 24SCS25X | Professional Elective - 2 | 3 |
| 24SCL26 | Cloud Computing & Virtualization Lab | 2 |
| 24SCL27 | Devops Lab | 2 |

## Key Files to Know

| File | What it does |
|------|-------------|
| `src/lib/data.ts` | All subject/semester/syllabus data — edit here when curriculum changes |
| `src/lib/admin.ts` | Admin email check — controlled by `NEXT_PUBLIC_ADMIN_EMAILS` env var |
| `src/lib/urls.ts` | Handles local files, Google Drive links, embed URLs for the viewer |
| `src/app/content/page.tsx` | Main content browser with filters and inline PDF viewer |
| `firestore.rules` | Firestore security rules — deploy after editing |
| `next.config.ts` | Headers config — `/materials/*` has no X-Frame-Options so PDFs render in iframes |

## License

MIT
