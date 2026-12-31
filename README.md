# DSMS — Advance International School Management System

A full-stack, 100% TypeScript, API-first school management platform built for **Advance International School** (Bangladesh).

- **Academic Scope:** `Play`, `Nursery`, `KG`, `Class 1` to `Class 5` (8 configurable levels)
- **Versions:** Bangla Version & English Version (separate sections & NCTB-aligned curriculum)
- **Weekend:** Friday–Saturday (configurable per campus in DB)
- **Database:** MySQL 8 (`InnoDB`, `utf8mb4_unicode_ci` for Bangla Unicode, `DECIMAL` for currency)
- **SEO Public Website:** Next.js App Router `(public)` route group (SSR/SSG, Open Graph, `hreflang`, `sitemap.xml`, `robots.txt`, `School` JSON-LD)
- **Dynamic RBAC & Portals:** 5-layer RBAC (Multi-Role + Atomic Permissions + Overrides + Data Scopes + DB-driven Menu/Submenu tree)
- **Auth Rules:** All non-admin users can register and log in using **Email OR Phone**. Admin accounts cannot self-register.
- **UI/UX:** Fully mobile-responsive, **Light & Dark theme**, **English & বাংলা** language support
- **Mobile Ready:** Single NestJS REST + OpenAPI/Swagger backend ready for **React Native (Expo)** later

---

## Repository Structure

```text
DSMS/
├── packages/shared/       # Shared Zod schemas, RBAC constants, TS types, EN/BN i18n
├── apps/api/              # NestJS backend + Prisma (MySQL 8) + OpenAPI/Swagger
│   ├── prisma/
│   │   ├── schema.prisma  # Academic, RBAC, Menus, Auth, Students, Guardians, Notices
│   │   └── seed.ts        # Idempotent seed (13 roles, 67 permissions, demo accounts)
│   └── src/modules/       # auth, rbac, student-portal, public, audit, health, prisma
├── apps/web/              # Next.js 15 App Router
│   └── src/app/[locale]/
│       ├── (public)/      # SEO-indexed public school website (/en, /bn, /admission, /contact)
│       ├── (auth)/        # Login (Email/Phone + Student PIN) & Parent Register
│       └── (portal)/      # Authenticated dashboards (noindex, nofollow)
├── .env.example
├── package.json           # npm workspaces
└── README.md
```

---

## Prerequisites

- **Node.js** `>= 20` (tested on Node `v24.12.0`, npm `11.6.2`)
- **MySQL 8.x** (e.g., via Laragon, XAMPP, or standalone MySQL Server)

---

## Step-by-Step Local Setup

### 1. Clone the repository
```bash
git clone https://github.com/alimranedx/DSMS.git
cd DSMS
```

### 2. Start MySQL 8 & create the `utf8mb4` database
Make sure MySQL 8 is running on port `3306` (in **Laragon**, click **Start All**). Then create the database with `utf8mb4` so Bangla Unicode stores properly:

```sql
CREATE DATABASE IF NOT EXISTS advance_international_school
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

*(If using Laragon CLI on Windows:)*
```powershell
& "C:\laragon\bin\mysql\mysql-8.0.30-winx64\bin\mysql.exe" -u root -e "CREATE DATABASE IF NOT EXISTS advance_international_school CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 3. Configure environment variables
Copy the example env files:

**PowerShell (Windows):**
```powershell
Copy-Item "apps/api/.env.example" "apps/api/.env"
Copy-Item "apps/web/.env.example" "apps/web/.env.local"
```

**macOS / Linux:**
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Update `DATABASE_URL` in `apps/api/.env` if your MySQL user/password/port differs:
```env
DATABASE_URL="mysql://root:@localhost:3306/advance_international_school?charset=utf8mb4"
```

> **Security:** Replace `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` with strong random values before deploying to production. Never commit `.env` or `.env.local` files.

### 4. Install dependencies & build shared package
```bash
npm install
npm run build:shared
```

### 5. Generate Prisma Client, push schema & seed database
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 6. Start development servers
Run these in **two separate terminals**:

```bash
# Terminal 1 — NestJS API
npm run dev:api
# Runs on http://localhost:4000/api/v1
# Swagger / OpenAPI Docs: http://localhost:4000/api/v1/docs

# Terminal 2 — Next.js Web (Public SEO Site + Private Portal)
npm run dev:web
# English: http://localhost:3000/en
# Bangla : http://localhost:3000/bn
```

---

## Registered Dummy Credentials (Local Dev / Testing)

> ⚠️ **For local development & QA only.** Change or remove seeded passwords before deploying to production.

| Role | Name | Email Login | Phone Login | Password / PIN | Default Workspace & Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Super Admin** | AIS Super Admin | `admin@ais.edu.bd` | `01700000001` | `Admin@1234` | `/en/portal/admin` — Full control (67 permissions), RBAC matrix, parent verification queue |
| **Class Teacher** | Ms. Nusrat Jahan | `teacher@ais.edu.bd` | `01722000001` | `Teacher@1234` | `/en/portal/teacher` — Scoped to *Class 3 (Shapla, Bangla Version)* |
| **Parent / Guardian** | Md. Karim Rahman | `parent@ais.edu.bd` | `01711000001` | `Parent@1234` | `/en/portal/parent` — Linked to 2 children (*Play EV* & *Class 3 BV*) + **Parent Control** panel |
| **Student (Kids Portal)** | Tasnim Rahman | *(Student ID login)* | `AIS-2027-BV-301` | PIN: `1234` | `/en/portal/student` — Parent-controlled safe kids portal (switch to **Student (PIN)** tab on login page) |

### Extra Testing Data (Parent Self-Registration)
- **Unused One-Time Admission Claim Code:** `AIS-DEMO-2027`
  - Go to `/en/register` → **Claim Code** tab → register with **email OR phone** + `AIS-DEMO-2027` → instantly linked to *Ayaan Rahman (Play, English Version)*.
- **Child Info Verification Request Test:**
  - Go to `/en/register` → **Child Info** tab → try `Student ID: AIS-2027-EV-001`, `DOB: 2022-05-12`, `BRN last 4: 8901` → creates a `PENDING` request visible in Admin's **Parent Verification Queue** (`/en/portal/admin/parent-requests`).
- **Disabled Kid Portal Example:**
  - *Ayaan Rahman (`AIS-2027-EV-001`)* starts with Student Portal **disabled** by default. Log in as Parent → **Parent Control** (`/en/portal/parent/controls`) → toggle on & set a 4–6 digit PIN to test!

---

## Key URLs

| Area | URL |
| :--- | :--- |
| Public SEO Site (EN) | `http://localhost:3000/en` |
| Public SEO Site (BN) | `http://localhost:3000/bn` |
| Admission Info | `http://localhost:3000/en/admission` |
| Contact Page | `http://localhost:3000/en/contact` |
| Login (Email/Phone + Student PIN) | `http://localhost:3000/en/login` |
| Register (Claim Code / Child Info / General) | `http://localhost:3000/en/register` |
| RBAC Roles & Permissions Matrix | `http://localhost:3000/en/portal/admin/roles` |
| Parent Verification Queue | `http://localhost:3000/en/portal/admin/parent-requests` |
| Parent Control Panel | `http://localhost:3000/en/portal/parent/controls` |
| Sitemap / Robots | `http://localhost:3000/sitemap.xml` · `/robots.txt` |
| API Health Check | `http://localhost:4000/api/v1/health` |
| Swagger / OpenAPI Docs | `http://localhost:4000/api/v1/docs` |

---

## Useful Commands

```bash
npm run build:shared     # Rebuild @ais/shared after editing constants/schemas/i18n
npm run build:api        # Build NestJS backend
npm run build:web        # Production Next.js build
npm run build            # Build all workspaces
npm run typecheck        # Type-check all workspaces
npm run db:generate      # Regenerate Prisma Client
npm run db:push          # Push Prisma schema to MySQL 8
npm run db:migrate       # Create/run versioned Prisma migrations (recommended for prod)
npm run db:seed          # Run idempotent seed script (safe to re-run)
```

---

## Troubleshooting

- **`ERROR 2003: Can't connect to MySQL server on 'localhost:3306'`:** Start MySQL in Laragon (`Start All`) or verify port `3306`.
- **`Specified key was too long; max key length is 3072 bytes`:** Already solved in `schema.prisma` by sizing all `cuid()` IDs and foreign keys to `@db.VarChar(36)` for `utf8mb4`.
- **Changes in `packages/shared` not showing up in API/Web:** Run `npm run build:shared` and restart `dev:api`.
- **Permissions changed in Admin RBAC matrix:** Saving updates `users.permissionVersion` immediately, forcing affected sessions to refresh permissions/menus on their next call.

---

## Further Development Roadmap

1. **Phase 1 — Core Academic & Operations:** Full CRUD for Academic Years/Versions/Shifts/Classes/Sections/Subjects, Student Admission with auto-generated Student ID + printable Claim Code, Staff Directory, Daily Attendance roll call, Digital Diary / Homework, Notice Board CMS.
2. **Phase 2 — Fees & Accounts:** Class + Version fee matrix, sibling/merit waivers, automated monthly billing, cash / manual bKash-Nagad TxID collection, thermal 80mm & A4 dual-copy Bangla/English receipts (Playwright HTML→PDF with `Hind Siliguri`), defaulters & cashbook.
3. **Phase 3 — Exams, Results & HR/Payroll:** Play–KG competency rubrics + Class 1–5 GPA 5.0 term exams, marks entry, tabulation & report card PDFs, admit cards, annual promotion wizard, staff leave & payroll (incl. Eid bonus).
4. **Phase 4 — Mobile App & Integrations:** React Native (**Expo**) mobile app reusing `@ais/shared` & NestJS OpenAPI, push notifications (FCM), QR pickup verification, SMS gateway adapter, and online payment gateway (SSLCommerz / bKash Merchant API).
