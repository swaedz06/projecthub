# ProjectHub

**Build. Collaborate. Track. Showcase.**

ProjectHub is an enterprise-grade college project lifecycle management and collaboration platform engineered with a dark technical SaaS aesthetic (inspired by Linear and GitHub Projects). It connects students proposing and executing academic projects with faculty administrators overseeing curriculum deliverables, team composition, proposal approvals, and institutional analytics.

---

## Key Features

### 🎓 Student Workspace
- **Project Lifecycle Engine**: Automatic assignment of sequential project codes (`PHX-1001`, `PHX-1002`), dynamic progress calculation, and automated health monitoring (`HEALTHY`, `AT_RISK`, `OVERDUE`).
- **Interactive Kanban Board**: 4-column board (`TODO`, `IN_PROGRESS`, `IN_REVIEW`, `COMPLETED`) with drag-and-drop state persistence, priority badges, assignee avatars, and comment threads.
- **Phase-Gate Milestones**: Establish semester checkpoints, evaluation dates, and phase progress percentages.
- **Visual Project Timeline**: Chronological audit trail tracking team creations, task completions, and document uploads.
- **Document Management**: Persistent storage abstraction (Local disk or AWS S3 / Cloudflare R2 / MinIO) with **50 MB** limits, strict MIME validation, and academic deliverable categorization (`Proposal`, `SRS`, `Reports`, `Presentations`, `Research`, `Testing Documents`, `Final Documentation`).
- **Team & Invitations**: Project leaders can invite student collaborators by college email, triggering in-app alerts and optional Nodemailer SMTP emails.
- **Notification Center**: Dynamic unread counter, filterable notification categories, and one-click "Mark All as Read".
- **Innovation Showcase**: Public gallery for peer-reviewed and completed college projects with category tags, demo links, and video URLs.
- **Global Command Palette**: Instant navigation across projects, tasks, teams, and students using `Ctrl + K`.

### 🛡️ Administrator Portal (`/admin/*`)
- **Strict Server-Side Allowlist**: Administrator access is cryptographically restricted to Google identities matching the configured `ADMIN_EMAILS` environment allowlist. Direct simulated login is strictly disabled in production.
- **Institutional Dashboard**: 6 real-time metrics (Total Students, Total Projects, Active Projects, Completed Projects, Pending Approvals, Overdue Projects).
- **Project Approval Queue**: Review student project proposals with one-click **Approve** (sets status to `ACTIVE`) or **Reject with Reason** (records required modifications and alerts the student leader).
- **Student Directory**: Inspect student profiles, department affiliations, academic year, and project participation counts.
- **Team Oversight**: Centralized directory of all student team rosters, designated leaders, and member task execution ratios.
- **Institutional Analytics**: Dark-themed Recharts visualizations for department volume, lifecycle status distribution, technical domain breakdown, and proposal vs. completion velocity.
- **Showcase Moderation**: Review published entries, grant **Featured** recognition, or revoke entries.
- **College Audit Trail**: Live log of all actions taken across the college platform.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS, React Router DOM, Lucide React, Recharts, @hello-pangea/dnd |
| **Backend** | Node.js (v18+ / v22+), Express, TypeScript, REST API |
| **Database** | Prisma ORM, PostgreSQL (production) with SQLite support for zero-dependency local development |
| **Auth** | JWT (`jsonwebtoken`), `bcryptjs` password hashing, Google OAuth 2.0 (`google-auth-library`) |
| **File Handling** | Pluggable `StorageProvider` (Local disk or AWS S3 / R2 / MinIO, 50 MB limit, strict MIME filter) |
| **Email** | Nodemailer with Gmail SMTP / App Password support and automatic in-app notification fallback |

---

## Project Structure

```text
ProjectHub/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma            # Relational models (PostgreSQL & SQLite compatible)
│   │   ├── migrations/0_init/       # Production PostgreSQL DDL migrations
│   │   └── seed.ts                  # Realistic college seed data (5 projects across CSE, ECE, EEE)
│   ├── scripts/
│   │   ├── prepare-db.js            # Dynamic provider switch based on DATABASE_URL
│   │   └── db-setup.js              # Master database setup (generate, migrate/push, seed)
│   ├── src/
│   │   ├── config/                  # Environment variables & constants
│   │   ├── controllers/             # Express route handlers
│   │   ├── middleware/              # requireAuth, requireAdmin (allowlist), upload (Multer)
│   │   ├── routes/                  # REST API routers
│   │   ├── services/                # Email, Activity, Notification, and Storage services
│   │   ├── utils/                   # Project code generator & Health/Progress recalculator
│   │   ├── index.ts                 # Server entry point (0.0.0.0 host binding, /health, CORS)
│   │   └── prisma.ts                # Prisma client singleton
│   ├── test-e2e-workflow.ts         # 30-step end-to-end verification suite
│   ├── tsconfig.json
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/              # Navbar, Sidebar, AdminSidebar, Badge, Button, Input, Modal, Palette
│   │   │   └── workspace/           # KanbanTab, TaskModal, MilestonesTab, DocumentsTab, TeamTab, OverviewTab
│   │   ├── contexts/                # AuthContext, ToastContext
│   │   ├── layouts/                 # StudentLayout, AdminLayout, AuthLayout
│   │   ├── pages/
│   │   │   ├── auth/                # LoginPage, RegisterPage, AdminLoginPage, ForgotPasswordPage
│   │   │   ├── student/             # Dashboard, Projects, CreateProject, ProjectWorkspace, Invitations, Showcase, Profile, Settings
│   │   │   └── admin/               # AdminDashboard, AdminProjects, AdminApprovals, AdminStudents, AdminTeams, AdminAnalytics, AdminShowcase, AdminActivity, AdminSettings
│   │   ├── services/                # Axios client with interceptors & configurable VITE_API_URL
│   │   ├── types/                   # Domain TypeScript interfaces
│   │   ├── vite-env.d.ts            # Vite TypeScript client declarations
│   │   ├── App.tsx                  # Route declarations
│   │   └── index.css                # Dark technical design tokens
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── package.json
│
├── .env.example                     # Root production environment variables template
├── package.json                     # Root concurrent runner & build orchestrator
└── README.md
```

---

## Environment Variables Reference

Create a `.env` file in `backend/.env` (and optionally in root). Use the template below:

```env
# Server Configuration
PORT=5000
HOST=0.0.0.0
NODE_ENV=production

# Frontend URL (For CORS origin matching and email invitation links; comma-separated if multiple)
FRONTEND_URL=http://localhost:5173

# Database Configuration
# Local dev: DATABASE_URL="file:./dev.db"
# Production: DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/projecthub?schema=public"
DATABASE_URL="file:./dev.db"

# Authentication Secrets (Strong random 64-character secret)
JWT_SECRET=your-secure-random-jwt-secret-string

# Google OAuth 2.0 Credentials
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Administrator Allowlist (Comma-separated verified Google email addresses permitted for admin access)
ADMIN_EMAILS=admin@projecthub.edu,faculty.lead@projecthub.edu

# Storage Configuration (local | s3)
STORAGE_TYPE=local
UPLOAD_DIR=uploads

# Cloud Storage Settings (required if STORAGE_TYPE=s3)
S3_BUCKET=
S3_REGION=us-east-1
S3_ENDPOINT=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=

# SMTP Email Configuration (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=
EMAIL_PASSWORD=
EMAIL_FROM="ProjectHub <no-reply@projecthub.edu>"
```

For decoupled frontend deployments (e.g. Vercel), set in `frontend/.env`:
```env
VITE_API_URL=https://api.your-production-domain.com
```

---

## Local Development Quick Start

### 1. Install Dependencies
In the root directory, install all dependencies:
```bash
npm install
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Environment
Copy the `.env.example` template:
```bash
cp .env.example backend/.env
```

### 3. Initialize & Seed Database
Run the automated database setup command:
```bash
npm run db:setup
```
This automatically detects your database provider (SQLite or PostgreSQL), generates the Prisma client, runs schema sync, and seeds demo accounts with 5 academic projects.

### 4. Start Development Servers
Run both backend and frontend concurrently:
```bash
npm run dev
```

- **Frontend App**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000/api`
- **Production Health Endpoint**: `http://localhost:5000/health` (Responds `{ "status": "ok" }`)

---

## Pre-Configured Demo Accounts

| Portal | Email | Password | Access Level |
|---|---|---|---|
| **Student Portal** | `student@projecthub.edu` | `password123` | Full student workspace, projects, Kanban, documents |
| **Student Collab** | `alex.chen@college.edu` | `password123` | Team lead on AI Sign Language project |
| **Administrator** | `admin@projecthub.edu` | `password123` | Full institutional oversight authorized by `ADMIN_EMAILS` |

Both login screens (`/login` and `/admin/login`) feature **one-click instant demo buttons** for rapid evaluation.

---

## Prisma Commands

The platform provides unified Prisma commands across both SQLite and PostgreSQL:

```bash
# Generate Prisma Client (automatically configures datasource provider from DATABASE_URL)
npm run db:generate

# Deploy production migrations to PostgreSQL
npm run db:migrate

# Seed database with college accounts and sample projects
npm run db:seed

# Complete fresh database initialization (generate + migrate/push + seed)
npm run db:setup
```

---

## Google OAuth 2.0 Setup

ProjectHub supports both Google Identity Services (one-tap / credential button) and standard OAuth2 authorization code redirect flows.

### 1. Create Google Cloud Project
1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create a new project named **ProjectHub**.

### 2. Configure OAuth Consent Screen
1. Navigate to **APIs & Services** &rarr; **OAuth consent screen**.
2. Select **External** (or Internal for Google Workspace institutional domains).
3. Set App Name to `ProjectHub` and support email.
4. Under Scopes, add `openid`, `email`, and `profile`.

### 3. Create OAuth 2.0 Credentials
1. Go to **APIs & Services** &rarr; **Credentials** &rarr; **Create Credentials** &rarr; **OAuth Client ID**.
2. Application Type: **Web application**.
3. **Authorized JavaScript origins**:
   - Development: `http://localhost:5173`, `http://localhost:5000`
   - Production: `https://your-frontend-domain.com`, `https://api.your-domain.com`
4. **Authorized redirect URIs**:
   - Development: `http://localhost:5000/api/auth/google/callback`
   - Production: `https://api.your-domain.com/api/auth/google/callback`

### 4. Configure Backend Keys
Add credentials to `backend/.env`:
```env
GOOGLE_CLIENT_ID="YOUR_CLIENT_ID.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="YOUR_CLIENT_SECRET"
GOOGLE_CALLBACK_URL="https://api.your-domain.com/api/auth/google/callback"
```

### 5. Configure Administrator Access
Add authorized Google emails to `ADMIN_EMAILS`:
```env
ADMIN_EMAILS="dean.engineering@college.edu,admin@projecthub.edu"
```
When signing in at `/admin/login`, Google verifies identity cryptographically and ensures the email exists in `ADMIN_EMAILS`. Direct bypass is forbidden in production.

---

## Production Deployment Guide

### 1. PostgreSQL Database Provisioning
ProjectHub requires PostgreSQL in production. Compatible with:
- **Supabase**
- **Neon**
- **AWS RDS / Aurora**
- **Railway PostgreSQL**
- **Self-Hosted PostgreSQL**

Obtain your connection string and configure `DATABASE_URL`:
```env
DATABASE_URL="postgresql://postgres:PASSWORD@ep-proj-123.us-east-2.aws.neon.tech/projecthub?sslmode=require"
```

Run migrations against your production database:
```bash
npm run db:migrate --prefix backend
npm run db:seed --prefix backend
```

---

### 2. Backend Deployment (Render / Railway / Fly.io / AWS ECS)

#### Build Command
```bash
npm run build --prefix backend
```

#### Start Command
```bash
node backend/dist/index.js
```

#### Environment Variables on Server
| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | `5000` (or injected by host) |
| `HOST` | `0.0.0.0` |
| `DATABASE_URL` | `postgresql://...` |
| `FRONTEND_URL` | `https://your-frontend.vercel.app` |
| `JWT_SECRET` | Strong 64-character random string |
| `ADMIN_EMAILS` | Comma-separated admin Gmails |
| `STORAGE_TYPE` | `s3` (or `local` with persistent volume) |
| `GOOGLE_CALLBACK_URL`| `https://api.your-domain.com/api/auth/google/callback` |

#### Health Check
Configure host container health check to:
```text
GET /health
```
Expected response: HTTP 200 `{ "status": "ok" }`.

---

### 3. Frontend Deployment (Vercel / Netlify / Cloudflare Pages)

#### Root Directory
Set project root to `frontend/`.

#### Build Command
```bash
npm run build
```

#### Output Directory
`dist`

#### Environment Variables in Frontend Host
```env
VITE_API_URL=https://api.your-domain.com
```

#### SPA Routing Fallback
Ensure client-side routing fallback is enabled:
- **Vercel**: Handled automatically or add `vercel.json` rewrites `[{"source": "/(.*)", "destination": "/index.html"}]`.
- **Netlify**: Create `frontend/public/_redirects` with `/* /index.html 200`.

---

### 4. Cloud File Storage (AWS S3 / Cloudflare R2 / MinIO)
For persistent uploads across serverless containers:
1. Create an S3 or R2 bucket (e.g. `projecthub-production-assets`).
2. Add bucket credentials to `backend/.env`:
   ```env
   STORAGE_TYPE=s3
   S3_BUCKET=projecthub-production-assets
   S3_REGION=us-east-1
   S3_ACCESS_KEY_ID=AKIA...
   S3_SECRET_ACCESS_KEY=...
   ```
3. Uploads maintain strict 50 MB validation and MIME filtering with persistent cloud availability.

---

## Testing & Workflow Verification

Run the comprehensive 30-step end-to-end verification script:

```bash
# In the backend directory:
npx tsx test-e2e-workflow.ts
```

Output:
```text
🚀 Starting Complete End-to-End Workflow Verification for ProjectHub...
  ✅ GET /health responds with { status: "ok" }
  ✅ Student logged in successfully
  ✅ Projects retrieved for dashboard
  ✅ User activity retrieved without 403 error
  ✅ Workspace loaded successfully
  ✅ Project tasks retrieved
  ✅ Task moved to IN_PROGRESS column
  ✅ Team composition and members retrieved
  ✅ Showcase gallery retrieved
  ✅ Unauthorized email was rejected with HTTP 403
  ✅ Authorized administrator authenticated
  ✅ Admin dashboard KPIs retrieved
  ✅ Institutional analytics computed
==========================================
🏁 E2E VERIFICATION FINISHED: 30 PASSED, 0 FAILED
==========================================
```

---

## License

Created for academic research and college project collaboration. Open source under the MIT License.
