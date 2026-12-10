# ProjectHub

**Build. Collaborate. Track. Showcase.**

ProjectHub is a full-stack academic project lifecycle management and collaboration platform built by [@swaedz06](https://github.com/swaedz06). It provides a student workspace for proposing projects, managing Kanban tasks, tracking milestones, collaborating with teammates, uploading deliverables, and publishing completed work to an Innovation Showcase, alongside an administrator portal for proposal review, team oversight, and analytics.

---

## Verified Features

### Student Portal
- **Email/Password Authentication**: Student registration, login, JWT session verification, password changes, and an instant demo student login button (`student@projecthub.edu` / `password123`).
- **Project Lifecycle & Health Tracking**: Create project proposals with sequential codes (`PHX-1001`, `PHX-1002`, ...), filter/sort projects, and compute project progress and health (`HEALTHY`, `AT_RISK`, `OVERDUE`) from tasks and milestones.
- **Kanban Task Board**: 4-column drag-and-drop board (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED`) using `@hello-pangea/dnd`, with priorities, due dates, labels, assignees, and task comments.
- **Milestones & Timeline**: Create, update, complete, and delete phase milestones, plus a chronological project activity timeline.
- **Document Deliverables (Local Disk)**: Upload, list, download, and delete project files (up to 50 MB, MIME-filtered via Multer) stored locally in `backend/uploads/` and categorized (`Proposal`, `SRS`, `Reports`, `Presentations`, `Research`, `Testing Documents`, `Final Documentation`, `Other`).
- **Team & Invitations**: Invite teammates by email, accept/decline invitations (`/invitations`), remove members, and view member task completion metrics.
- **Notifications & Preferences**: In-app notifications with unread counter and "Mark all read", plus persistent user notification settings.
- **Innovation Showcase**: Submit completed projects with cover image URL, video URL, and highlights, and browse/filter published showcase projects.
- **Global Command Palette (`Ctrl + K`)**: Quick search across accessible projects, tasks, teams, and students.

### Administrator Portal (`/admin/*`)
- **Allowlist-Gated Admin Access**: Backend `requireAdmin` middleware checks both `role === 'ADMIN'` and membership in the `ADMIN_EMAILS` environment allowlist.
- **Dashboard KPIs**: Real-time counts for students, total/active/completed projects, pending approvals, and overdue projects.
- **Proposal Approval Queue**: Approve proposals (`ACTIVE`) or reject with a reason (`REJECTED`), automatically logging activity and notifying the project creator.
- **Directories & Oversight**: Browse the student directory, team rosters with task completion stats, and global college activity logs.
- **Institutional Analytics**: Interactive Recharts charts for department volume, status distribution, category breakdown, and creation vs. completion timeline.
- **Showcase Moderation**: Feature, unfeature, or remove completed projects from the showcase gallery.

---

## Incomplete Features & Known Limitations

The following areas are currently incomplete, stubbed, or limited to local development:

- **Cloud Object Storage (`STORAGE_TYPE=s3`)**: `S3StorageProvider` in `backend/src/services/storageService.ts` is a stub (`@aws-sdk/client-s3` is not installed and no actual S3 upload/download SDK calls are implemented). Use `STORAGE_TYPE=local` for working file storage.
- **Forgot Password Flow**: `frontend/src/pages/auth/ForgotPasswordPage.tsx` displays a confirmation message on submit without calling any backend password-reset endpoint or sending reset emails.
- **Google OAuth Frontend Integration**: The backend exposes `/api/auth/google/url`, `/api/auth/google/callback`, `/api/auth/google`, and `/api/auth/admin-login`, but the frontend login pages (`LoginPage.tsx` and `AdminLoginPage.tsx`) are not wired to Google Identity Services or the OAuth redirect flow (student Google login sends a placeholder string and admin login uses a local-dev email allowlist check that is blocked when `NODE_ENV=production`).
- **Admin Settings Page**: `/admin/settings` (`AdminSettingsPage.tsx`) renders static architecture status cards rather than live backend configuration or editable settings.
- **Email & Deadline Automation**: `UserSettings` stores `compactMode` and `deadlineReminderNotify`, but there is no compact UI layout toggle or automated background scheduler generating deadline reminder notifications. SMTP emails require valid `EMAIL_USER` and `EMAIL_PASSWORD` values; otherwise, `emailService.ts` skips SMTP delivery and relies on in-app notifications.

---

## Technology Stack

| Layer | Verified Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite 6, Tailwind CSS 3, React Router DOM 6, Axios, Lucide React, Recharts, `@hello-pangea/dnd` |
| **Backend** | Node.js, Express 4, TypeScript, TSX, Prisma ORM 5, `jsonwebtoken`, `bcryptjs`, `google-auth-library`, Multer, Nodemailer, CORS, `dotenv` |
| **Database** | SQLite (`file:./dev.db`) for local development via Prisma, with PostgreSQL support (`backend/prisma/migrations/0_init/migration.sql` and `backend/scripts/prepare-db.js`) |
| **Tooling** | `concurrently` (root dev orchestration) |

---

## Project Structure

```text
ProjectHub/
├── backend/
│   ├── prisma/
│   │   ├── migrations/0_init/       # PostgreSQL initial SQL migration
│   │   ├── schema.prisma            # Prisma data model
│   │   └── seed.ts                  # Demo seed script (users, 5 sample projects)
│   ├── scripts/
│   │   ├── prepare-db.js            # Switches Prisma provider (sqlite / postgresql) from DATABASE_URL
│   │   └── db-setup.js              # Runs prepare-db, prisma generate, push/migrate, and seed
│   ├── src/
│   │   ├── config/                  # Environment configuration
│   │   ├── controllers/             # Express route handlers
│   │   ├── middleware/              # Auth guards & Multer upload config
│   │   ├── routes/                  # REST API route definitions
│   │   ├── services/                # Activity, notification, email, and storage services
│   │   ├── utils/                   # Project/task code generator & progress/health calculator
│   │   ├── index.ts                 # Express server entry point
│   │   └── prisma.ts                # Prisma client singleton
│   ├── uploads/                     # Local upload directory (gitignored except .gitkeep)
│   ├── test-workflow.ts             # Integration workflow script (mutates local DB)
│   ├── test-e2e-workflow.ts         # End-to-end API verification script
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/              # Navbar, Sidebars, CommandPalette, Modal, UI primitives
│   │   │   └── workspace/           # OverviewTab, KanbanTab, MilestonesTab, DocumentsTab, TeamTab, TimelineTab
│   │   ├── contexts/                # AuthContext, ToastContext
│   │   ├── layouts/                 # AuthLayout, StudentLayout, AdminLayout
│   │   ├── pages/
│   │   │   ├── auth/                # Login, Register, AdminLogin, ForgotPassword
│   │   │   ├── student/             # Dashboard, Projects, Workspace, Invitations, Notifications, Showcase, Profile, Settings
│   │   │   └── admin/               # Dashboard, Projects, Approvals, Students, Teams, Analytics, Showcase, Activity, Settings
│   │   ├── services/                # Axios API client
│   │   ├── types/                   # TypeScript domain interfaces
│   │   ├── App.tsx
│   │   ├── index.css
│   │   └── main.tsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
├── .env.example                     # Root environment template
├── .gitignore
└── package.json                     # Root scripts (dev, build, db:setup, db:seed)
```

---

## Setup & Installation

### Prerequisites
- Node.js v18+ (tested with Node.js v22+)
- npm

### 1. Install Dependencies
Install dependencies in the root, backend, and frontend directories:

```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Environment Variables
Copy the backend environment template to `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

Set a `JWT_SECRET` in `backend/.env` (required when `NODE_ENV=production`). Optional frontend overrides can be placed in `frontend/.env` using `frontend/.env.example` (`VITE_API_URL`, defaulting to Vite's `/api` proxy in development).

### 3. Initialize & Seed the Database
From the repository root:

```bash
npm run db:setup
```

This configures the Prisma provider from `DATABASE_URL` (`file:./dev.db` for SQLite by default), generates the Prisma client, pushes the schema, and seeds demo accounts and sample projects.

### 4. Run in Development
Start both backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) concurrently:

```bash
npm run dev
```

Or run them in separate terminals:

```bash
npm --prefix backend run dev
npm --prefix frontend run dev
```

### 5. Build for Production
```bash
npm run build
```

---

## Demo Accounts (Seeded Locally)

After running `npm run db:setup` (or `npm run db:seed`), the following seeded accounts are available for local evaluation:

| Role | Email | Password | Notes |
|---|---|---|---|
| **Student** | `student@projecthub.edu` | `password123` | One-click **Instant Demo** button on `/login` |
| **Student** | `alex.chen@college.edu` | `password123` | Seeded student team lead |
| **Admin** | `admin@projecthub.edu` | `password123` | Authorized in `ADMIN_EMAILS`; accessible via `/admin/login` in local dev (`NODE_ENV !== production`) |

---

## Testing & Verification

With the backend server running on `http://localhost:5000`, you can run the API verification scripts from `backend/`:

```bash
npx tsx test-e2e-workflow.ts
```

`test-workflow.ts` is also available in `backend/` to test project creation, tasks, comments, milestones, document upload, invitations, admin review, analytics, showcase, and search (note that it creates new records in the database on each run).

---

## Screenshots

No screenshots are currently included in this repository.

---

## License

MIT License.
