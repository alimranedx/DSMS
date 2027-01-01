# DSMS — Advance International School Management System

A production-oriented, **100% TypeScript**, API-first **School Management ERP** + **Editorial SEO Public Website** built for **Advance International School** (Bangladesh).

| Spec | Details |
| :--- | :--- |
| **Classes** | `Play`, `Nursery`, `KG`, `Class 1` – `Class 5` (8 levels) |
| **Versions** | Bangla Version & English Version (separate sections, fees & curriculum) |
| **Weekend** | Friday–Saturday (configurable in DB) |
| **Stack** | Next.js 15 (App Router) · NestJS 11 · Prisma 6 · MySQL 8 (`utf8mb4`) · Redis (7-day cache) · Tailwind CSS |
| **Languages & Theme** | English (`/en`) & বাংলা (`/bn`) with Bangla numerals · Light & Dark Mode · Mobile Responsive |
| **Auth** | Email **or** Phone login/registration for non-admin users · Student ID + PIN Kids Portal |
| **Security & RBAC** | 13 roles · 69+ atomic permissions · Locked `SUPER_ADMIN` · `ScopeService` · Zod validation · Helmet + Next.js security headers · Tiered rate limiting · Immutable Audit Logs |
| **Database Backup** | Included & kept up to date at `database/advance_international_school_backup.sql` |

---

## Quick Start (Another PC — 5 Steps)

### Prerequisites
- **Node.js** `>= 20` (tested on `v24.12.0`, npm `11.6.2`)
- **MySQL 8.x** running on port `3306` (e.g., [Laragon](https://laragon.org/), XAMPP, or standalone MySQL Server)
- **Redis** *(optional, recommended)* on port `6379` (included in Laragon — powers the 7-day RBAC/menu/reference cache; automatically falls back to in-memory cache if stopped or `REDIS_URL="disabled"`)

### Step 1 — Clone the repository
```bash
git clone https://github.com/alimranedx/DSMS.git
cd DSMS
```

### Step 2 — Create environment files
**Windows (PowerShell):**
```powershell
Copy-Item "apps/api/.env.example" "apps/api/.env"
Copy-Item "apps/web/.env.example" "apps/web/.env.local"
```

**macOS / Linux:**
```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Check `DATABASE_URL` and `REDIS_URL` in `apps/api/.env` (defaults match Laragon MySQL `root` with empty password and Redis on `127.0.0.1:6379`):
```env
DATABASE_URL="mysql://root:@localhost:3306/advance_international_school?charset=utf8mb4"
REDIS_URL="redis://127.0.0.1:6379"
```

> **Security:** In production (`NODE_ENV=production`), `JWT_ACCESS_SECRET` **must** be a unique secret of at least 32 characters (the API refuses to start with missing, short, or dev-template secrets). Replace `JWT_REFRESH_SECRET` too, and note that Swagger (`/api/v1/docs`) is automatically disabled in production unless `ENABLE_SWAGGER=true`. Never commit `.env` or `.env.local`.

### Step 3 — Install dependencies & build shared package
```bash
npm install
npm run build:shared
```

### Step 4 — Setup MySQL 8 database
Make sure MySQL 8 is **started** (in Laragon, click **Start All**), then pick **Option A** (fastest) or **Option B**:

#### Option A — Restore the included SQL backup *(Recommended for a new PC)*
**Windows (PowerShell):**
```powershell
npm run db:restore
npm run db:generate
```

**macOS / Linux:**
```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS advance_international_school CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root --default-character-set=utf8mb4 advance_international_school < database/advance_international_school_backup.sql
npm run db:generate
```

#### Option B — Fresh schema push + Prisma seed
```sql
CREATE DATABASE IF NOT EXISTS advance_international_school
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### Step 5 — Run both servers
Open **two terminals** at the project root:

```bash
# Terminal 1 — NestJS API
npm run dev:api
# API Base : http://localhost:4000/api/v1
# Swagger  : http://localhost:4000/api/v1/docs

# Terminal 2 — Next.js Web (SEO Site + ERP Portal)
npm run dev:web
# English  : http://localhost:3000/en
# Bangla   : http://localhost:3000/bn
```

---

## Demo Login Credentials (Local Dev / Testing)

> ⚠️ **Local development & QA only.** Change or remove seeded passwords before deploying to production.

| Role | Seeded Name | Email / Student ID | Phone | Password / PIN | Lands On |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Super Admin / Owner** | AIS Super Admin | `admin@ais.edu.bd` | `01700000001` | `Admin@1234` | `/en/portal/admin` *(locked full access)* |
| **Principal** | Dr. Farzana Hossain | `principal@ais.edu.bd` | `01744000001` | `Principal@1234` | `/en/portal/admin` *(academic & KPI oversight)* |
| **Class Teacher** | Ms. Nusrat Jahan | `teacher@ais.edu.bd` | `01722000001` | `Teacher@1234` | `/en/portal/teacher` *(scoped: Class 3 Shapla, BV)* |
| **Accountant** | Mr. Rafiqul Islam | `accountant@ais.edu.bd` | `01733000001` | `Account@1234` | `/en/portal/fees` *(fees, dual-copy receipt, cashbook & payroll)* |
| **Office Clerk** | Md. Tanvir Alam | `office@ais.edu.bd` | `01755000001` | `Office@1234` | `/en/portal/admin/students` *(admissions & inquiries)* |
| **Gate / Support Staff** | Md. Jalal Uddin | `gate@ais.edu.bd` | `01766000001` | `Gate@1234` | `/en/portal/gate` *(pickup QR verification)* |
| **Parent / Guardian** | Md. Karim Rahman | `parent@ais.edu.bd` | `01711000001` | `Parent@1234` | `/en/portal/parent` *(2 children + Parent Control)* |
| **Student (Kids Portal)** | Tasnim Rahman | `AIS-2027-BV-301` | — | PIN: `1234` | `/en/portal/student` *(use **Student (PIN)** tab)* |

### Extra Demo Accounts (Full Bangladesh School Dataset)
The seed also includes a realistic **client-presentation dataset** (**13 staff, 7 parent families, 18 students across 6 sections from Play to Class 5, 46 conflict-free routine slots, 90 attendance logs, 43 exam marks, 9 Play–KG rubrics, 18 invoices, 4 CRM inquiries, 2 leave requests, 6 payroll records**):

- **Play Teacher (EV Rose):** `shirin@ais.edu.bd` / `01722000002` / `Teacher@1234` *(also Nursery `rashid@`, KG `sumaiya@`, Class 1 `imran@`, Class 5 `mehreen@`)*
- **Exam Controller:** `exam@ais.edu.bd` / `01777000001` / `Staff@1234`
- **HR Officer:** `hr@ais.edu.bd` / `01788000001` / `Staff@1234`
- **Parent (3 children across Play, KG & Class 5):** `nargis@ais.edu.bd` / `01711000002` / `Parent@1234`
- **Class 5 Student (Kids Portal):** `AIS-2027-EV-501` / PIN `1234` *(Zarif Hossain)*

### Extra Testing Flows
- **Public Result Lookup (`/en/results` or `/bn/results`):**
  - *GPA 5.00 Passed (Class 5):* `AIS-2027-EV-501` · DOB `2015-02-09`
  - *BD Fail Rule GPA 0.00 (Class 3):* `AIS-2027-BV-303` · DOB `2017-09-03`
  - *Play–KG Descriptive Rubric (KG):* `AIS-2027-EV-201` · DOB `2020-04-11`
- **One-Time Admission Claim Code:** `AIS-DEMO-2027` → register on `/en/register` (**Claim Code** tab) to link *Ayaan Rahman (Play, EV)*.
- **Gate Pickup Verification Pass:** `AIS-PICKUP-DEMO-001` → verify on `/en/portal/gate` (shows valid pickup for *Ayaan Rahman*).
- **Parent Child-Info Request:** On `/en/register` (**Child Info** tab), submit `AIS-2027-EV-001`, DOB `2022-05-12`, BRN last 4 `8901` → approve in `/en/portal/admin/parent-requests`.

---

## Key Features Included

- **Editorial SEO Public Website:** Custom campus/classroom photography, interactive Version/Pathway tabs, dynamic live notices, Open Graph, `hreflang`, `sitemap.xml`, `robots.txt`, and `School` JSON-LD.
- **Dynamic Admissions & Fees CMS (`/admission`):** Interactive Version + Class Fee Calculator (Admission Fee, Session Charge, Tuition, Books, Notebooks/*Khata*, Uniform/ID, Exam Fee, Class Party, Study Tour, Van, Daycare) + Facilities at a Glance + extendable info blocks editable from `/portal/admin/admissions`.
- **Online Admission Form → CRM:** Public applicants submit online → staff review and 1-click enroll in `/portal/admin/inquiries`.
- **Core ERP Modules:** Academics Setup, Students & Claim Codes, Daily Attendance, Digital Diary/Homework, Notice Board CMS, Fees & **Bilingual Dual-Copy Money Receipts** (Student + Office copy, auto Cashbook Income posting, auditable Void/Reversal), Accounts Cashbook, Exams & **BD GPA 5.0** Results, Public Result Lookup (`/results`), Staff/HR Directory, Authorized Pickup & Gate Verification.
- **Advanced ERP Modules:** Conflict-protected Class Routine (`409`, Fri–Sat weekend badge), 2027 BD Holiday Calendar, Play–KG Competency Rubrics, Annual Student Promotion Wizard, HR Leave & Monthly Payroll (with Eid Bonus), and Print/PDF Document Hub (`ID Card`, `Admit Card`, `TC`).
- **Executive Analytics & Notification Bell:** Live Recharts analytics on `/portal/admin` (Monthly/Yearly Income vs Expense, Fee Collection `%`, Class & Version Enrollment, Exam Pass Rate & Grade Distribution, Section Seat Capacity, Attendance Rate, Staff Composition & CRM Pipeline) plus a permission-aware header **Notification Bell** with live action counts.
- **Profiles, Photos & Digital Signatures (`/portal/profile`):** Dedicated bilingual profile workspace for Admin, Principal, Teacher, Staff, Parent, and Student (read-only for kids). Secure image uploads via `sharp` (real magic-byte check, SVG blocked, `pages: 1`, EXIF/GPS strip, WebP re-encode, `2 MB` photos / `512 KB` signatures, strict IDOR ownership checks, `20/min` upload rate limit, `CSP: sandbox`, atomic write-DB-delete, gitignored `uploads/` with S3/R2-ready adapter). Integrated into Student Directory, ID/Admit/TC Print (live student photo + Principal/Class Teacher signatures), HR Directory (`employeeCode`, `designation`, `joiningDate`, signature), Parent Portal, and Gate Pickup side-by-side face verification.
- **Users, RBAC & Security Split:** Separate **Users** (`/portal/admin/users` — create, edit, suspend, reset password across Staff/Parent/Student), **Access Control (RBAC)** (`/portal/admin/role-assignments` for multi-role, default role, Version/Shift/Section scopes & `ALLOW`/`DENY` overrides + `/portal/admin/roles` matrix with custom role creation & locked `SUPER_ADMIN`), and **Security** (`/portal/gate` pickup verification + `/portal/admin/audit-logs`).
- **Role-Scoped Security & Hardening:** Every role sees only its relevant sidebar menus and action buttons in a sticky, independently scrollable module accordion; backend endpoints enforce `PERMISSIONS` + `ScopeService` (no cross-section access, no ID enumeration, locked `SUPER_ADMIN` permissions), Helmet + Next.js security headers (`X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`), fail-fast production JWT secret check, `trust proxy` in prod, Swagger gated outside prod, and tiered rate limits (`30/min` auth, `15/min` public result lookup & admission inquiries, `240/min` API).
- **Performance & 7-Day Redis Caching:** Global `CacheModule` caches menus, roles, permissions, scope options, user access context, academics, and public admissions in **Redis for 7 days** with instant event-driven invalidation on every write (plus graceful in-memory fallback if Redis is offline). Backed by **9 composite MySQL indexes**, a **30s client-side TTL reference cache**, and instant sidebar/route loading indicators.

---

## Route Directory

### Public Website (SEO) & Auth
| Page | URL |
| :--- | :--- |
| Home (EN / BN) | `/en` · `/bn` |
| Admission Fees, Facilities & Online Apply Form | `/en/admission` · `/bn/admission` |
| Public Announcements List & Detail | `/en/notices` · `/en/notices/[slug]` |
| Public Result Lookup (ID + Exam + DOB) | `/en/results` · `/bn/results` |
| Contact | `/en/contact` · `/bn/contact` |
| Login (Email/Phone + Student PIN) | `/en/login` |
| Register (Claim Code / Child Info / General) | `/en/register` |
| Swagger / OpenAPI Docs | `http://localhost:4000/api/v1/docs` |

### Authenticated ERP Portal (`/en/portal/...` or `/bn/portal/...`)
| Category | Routes |
| :--- | :--- |
| **Role Dashboards** | `/portal/admin` · `/portal/teacher` · `/portal/parent` · `/portal/parent/controls` · `/portal/student` · `/portal/profile` |
| **Academics & Students** | `/portal/admin/academics` · `/portal/admin/students` · `/portal/admin/parent-requests` · `/portal/admin/promotion` · `/portal/admin/documents` |
| **Admissions & Comms** | `/portal/admin/admissions` · `/portal/admin/inquiries` · `/portal/notices` |
| **Daily School Ops** | `/portal/attendance` · `/portal/diary` · `/portal/routine` · `/portal/calendar` · `/portal/gate` |
| **Exams & Assessment** | `/portal/exams` · `/portal/exams/rubrics` |
| **Finance & HR** | `/portal/fees` · `/portal/accounts` · `/portal/hr` · `/portal/hr/payroll` |
| **Users** | `/portal/admin/users` |
| **Access Control (RBAC)** | `/portal/admin/role-assignments` · `/portal/admin/roles` |
| **Security** | `/portal/gate` · `/portal/admin/audit-logs` |

---

## Repository Structure

```text
DSMS/
├── packages/shared/          # Zod schemas, RBAC constants, TS types, EN/BN i18n
├── apps/api/                 # NestJS 11 API + Prisma (MySQL 8) + Swagger
│   ├── prisma/               # schema.prisma & idempotent seed.ts
│   └── src/                  # common (guards/pipes/filters) & feature modules
├── apps/web/                 # Next.js 15 App Router (SEO public + auth + ERP portal)
│   ├── public/images/        # Custom editorial school photography
│   └── src/app/[locale]/     # (public), (auth), (portal)
├── database/                 # Latest utf8mb4 MySQL backup SQL file
├── scripts/                  # PowerShell backup-db.ps1 & restore-db.ps1 helpers
└── package.json              # npm workspaces & root scripts
```

---

## Useful Commands

```bash
# Development
npm run dev:api          # Start NestJS API (http://localhost:4000/api/v1)
npm run dev:web          # Start Next.js Web (http://localhost:3000)

# Build & Typecheck
npm run build:shared     # Rebuild @ais/shared after editing schemas/constants/i18n
npm run build:api        # Build NestJS backend
npm run build:web        # Production Next.js build
npm run build            # Build all workspaces
npm run typecheck        # Type-check all workspaces

# Database (MySQL 8)
npm run db:generate      # Regenerate Prisma Client
npm run db:push          # Push schema changes to MySQL 8
npm run db:migrate       # Versioned Prisma migrations (recommended for production)
npm run db:seed          # Run idempotent demo seed
npm run db:backup        # Export latest utf8mb4 SQL -> database/advance_international_school_backup.sql
npm run db:restore       # Restore SQL backup onto a new PC (Windows PowerShell)
```

> **Database Backup Rule:** Always run `npm run db:backup` after any schema or seed change before committing/pushing. Only commit **demo/dev data** — never commit real student personal records or production credentials.

---

## Troubleshooting

| Issue | Fix |
| :--- | :--- |
| **`ERROR 2003: Can't connect to MySQL server`** | Start MySQL 8 on port `3306` (in **Laragon**, click **Start All**). |
| **Missing `@ais/shared` types or runtime exports** | Run `npm run build:shared` before starting `dev:api` / `dev:web`. |
| **Port `3000` or `4000` already in use** | Stop the existing dev server terminal before starting a new one. |
| **Bangla text shows `????` in MySQL** | Ensure the DB uses `CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci` and `DATABASE_URL` includes `?charset=utf8mb4`. |
| **Windows `db:backup` / `db:restore` path** | Scripts auto-detect Laragon MySQL (`C:\laragon\bin\mysql\...`) or `mysql`/`mysqldump` in `PATH`. |
| **Clean `dist/` build conflict on API** | Stop `npm run dev:api` before running `npm run build:api`, then restart `dev:api`. |
| **Redis not running / want cache disabled locally** | Start Redis in Laragon, or set `REDIS_URL="disabled"` in `apps/api/.env` (the API automatically falls back to in-memory caching). |
| **Production API fails on startup with `SECURITY ERROR: JWT_ACCESS_SECRET`** | Set a unique `JWT_ACCESS_SECRET` (`>= 32` chars) in your production `.env` — dev template secrets are rejected when `NODE_ENV=production`. |

---

## Planned Next Phase (Integrations & Mobile)

- **Mobile App:** React Native (**Expo**) app reusing `@ais/shared` & OpenAPI endpoints.
- **Notifications & Payments:** SMS gateway adapter (absent/due/result alerts), FCM push notifications, SSLCommerz / bKash / Nagad online payments.
- **Operations:** Server-side Bangla PDF worker (Playwright), Bulk Excel/CSV import & export, ZKTeco biometric attendance sync, automated encrypted daily backups & CI/CD.
