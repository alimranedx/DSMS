# DSMS — Advance International School Management System

A full-stack, 100% TypeScript, API-first **School Management ERP** + **Editorial SEO Public Website** built for **Advance International School** (Bangladesh).

- **Academic Scope:** `Play`, `Nursery`, `KG`, `Class 1` to `Class 5` (8 configurable levels)
- **Versions:** Bangla Version & English Version (separate sections, fees & NCTB-aligned curriculum)
- **Weekend:** Friday–Saturday (configurable per campus in DB)
- **Database:** MySQL 8 (`InnoDB`, `utf8mb4_unicode_ci` for Bangla Unicode, `DECIMAL(12,2)` for currency, `VARCHAR(36)` IDs/FKs)
- **SEO Public Website:** Editorial Next.js App Router `(public)` site (`Playfair Display` + `Plus Jakarta Sans` + `Hind Siliguri`), custom classroom & principal photography, interactive Pathway/Version tabs, Campus Life bento gallery, live public notices, Open Graph, `hreflang`, `sitemap.xml`, `robots.txt`, and `School` JSON-LD
- **Dynamic Admissions & Fees CMS:** Live interactive Version + Class Fee Calculator on `/admission` (Admission Fee, Session Charge, Monthly Tuition, Books, Notebooks/*Khata*, Uniform/ID, Exam Fee, Class Party, Study Tour, School Van, Daycare) + **Facilities at a Glance** + extendable custom info sections — editable live from `/portal/admin/admissions`
- **Core ERP Modules (Live MySQL):** Academics Setup, Student Admission (auto ID + printable **Claim Code**), Daily Attendance roll call, Digital Diary / Homework, Notice Board CMS, Fees & **Bilingual Dual-Copy Money Receipts** (Student + Office copies, Cash/bKash/Nagad/Rocket/Bank + **auto Cashbook Income posting** + **auditable Void/Reversal**), Accounts Cashbook (Income/Expense), Exams & **BD GPA 5.0** Results (Written/Oral/CT, Publish Lock, Report Cards), Staff / HR Directory, Authorized Pickup & **Gate Pass Verification**
- **5-Layer Dynamic RBAC & Security:** 13 built-in roles, 69+ atomic permissions, locked `SUPER_ADMIN` / Owner (both UI & API `403`), **clean role-scoped sidebars** (no irrelevant role dashboards or unguarded buttons), **record-level `ScopeService`** (`ALL`, `CAMPUS`, `VERSION`, `SHIFT`, `ASSIGNED_SECTIONS`, `LINKED_CHILDREN`, `SELF`), strict **Zod validation** on every endpoint, global exception filter, API rate limiting, and immutable **Audit Logs**
- **Auth Rules:** All non-admin users can register and log in using **Email OR Phone**. Admin accounts cannot self-register.
- **UI/UX:** Fully mobile-responsive, **Light & Dark theme**, **English & বাংলা** language support (including Bangla numerals on `/bn`)
- **Database Backup (Ready for Another PC):** Always kept up to date at `database/advance_international_school_backup.sql` via `npm run db:backup` (restore in 1 command with `npm run db:restore`)
- **Next.js Editorial SEO Public Site & Full ERP (Batch 1 + Batch 2):** Online Admission Form → CRM, Public Result Lookup (`/results`), Holiday Calendar, Class Routine (conflict-protected `409`), Play–KG Rubrics, Annual Promotion Wizard, HR Leave & Payroll (with Eid Bonus), and Print/PDF Document Hub (`ID Card`, `Admit Card`, `TC`)

---

## Repository Structure

```text
DSMS/
├── packages/shared/       # Shared Zod schemas, RBAC constants, TS types, EN/BN i18n
├── apps/api/              # NestJS backend + Prisma (MySQL 8) + OpenAPI/Swagger
│   ├── prisma/
│   │   ├── schema.prisma  # Academics, RBAC, Admissions CMS, ERP, Fees, Exams, AuditLog
│   │   └── seed.ts        # Idempotent seed (roles, permissions, BD sample ERP data)
│   └── src/
│       ├── common/        # Guards, decorators, Zod pipe, AllExceptionsFilter, rate limiter
│       └── modules/       # auth, rbac (+ ScopeService), admissions-cms, school-erp,
│                          # student-portal, public, audit, health, prisma
├── apps/web/              # Next.js 15 App Router
│   ├── public/images/     # Custom editorial school photography
│   └── src/app/[locale]/
│       ├── (public)/      # Editorial SEO website (/en, /bn, /admission, /contact)
│       ├── (auth)/        # Login (Email/Phone + Student PIN) & Register (Claim/Child/General)
│       └── (portal)/      # Authenticated ERP workspaces (noindex, nofollow)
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
Start MySQL 8 on port `3306` (in **Laragon**, click **Start All**), then create the database with `utf8mb4`:

```sql
CREATE DATABASE IF NOT EXISTS advance_international_school
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

*(Windows Laragon CLI shortcut:)*
```powershell
& "C:\laragon\bin\mysql\mysql-8.0.30-winx64\bin\mysql.exe" -u root -e "CREATE DATABASE IF NOT EXISTS advance_international_school CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### 3. Configure environment variables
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

Update `DATABASE_URL` in `apps/api/.env` if your MySQL credentials differ:
```env
DATABASE_URL="mysql://root:@localhost:3306/advance_international_school?charset=utf8mb4"
```

> **Security:** Replace `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` with strong random values before production deployment. Never commit `.env` or `.env.local` files.

### 4. Install dependencies & build shared package
```bash
npm install
npm run build:shared
```

### 5. Database Setup (Choose Option A or Option B)

**Option A — Restore Included SQL Backup (Fastest on another PC after `git clone` / `git pull`):**
```bash
npm run db:restore
npm run db:generate
```
*(Or manually: `mysql -u root --default-character-set=utf8mb4 < database/advance_international_school_backup.sql`)*

**Option B — Fresh Push + Seed via Prisma:**
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

> **Always keep the backup up to date after schema/seed updates:**
> Run `npm run db:backup` before committing/pushing so `database/advance_international_school_backup.sql` stays current. **Only store demo/dev data in the committed SQL file — never commit real student personal records or production passwords.**

### 6. Start development servers
Run in **two separate terminals**:

```bash
# Terminal 1 — NestJS API
npm run dev:api
# Runs on http://localhost:4000/api/v1
# Swagger / OpenAPI Docs: http://localhost:4000/api/v1/docs

# Terminal 2 — Next.js Web (Editorial SEO Site + Full ERP Portal)
npm run dev:web
# English: http://localhost:3000/en
# Bangla : http://localhost:3000/bn
```

---

## Registered Dummy Credentials (Local Dev / Testing)

> ⚠️ **For local development & QA only.** Change or remove seeded passwords before deploying to production.

| Role | Name | Email / ID | Phone | Password / PIN | Default Workspace |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Super Admin / Owner** | AIS Super Admin | `admin@ais.edu.bd` | `01700000001` | `Admin@1234` | `/en/portal/admin` — Locked full access (all permissions) |
| **Principal** | Dr. Mahmudul Hasan | `principal@ais.edu.bd` | `01744000001` | `Principal@1234` | `/en/portal/admin` — Academic & executive oversight |
| **Class Teacher** | Ms. Nusrat Jahan | `teacher@ais.edu.bd` | `01722000001` | `Teacher@1234` | `/en/portal/teacher` — Scoped to *Class 3 (Shapla, BV)* |
| **Accountant** | Mr. Rafiqul Islam | `accountant@ais.edu.bd` | `01733000001` | `Account@1234` | `/en/portal/fees` — Invoices, dual-copy receipts, cashbook & payroll prep |
| **Office Clerk** | Ms. Farhana Akter | `office@ais.edu.bd` | `01755000001` | `Office@1234` | `/en/portal/admin/students` — Admissions, student profiles & inquiries |
| **Gate / Support Staff** | Mr. Kamal Hossain | `gate@ais.edu.bd` | `01766000001` | `Gate@1234` | `/en/portal/gate` — Authorized pickup QR verification |
| **Parent / Guardian** | Md. Karim Rahman | `parent@ais.edu.bd` | `01711000001` | `Parent@1234` | `/en/portal/parent` — Live overview for 2 children + **Parent Control** |
| **Student (Kids Portal)** | Tasnim Rahman | `AIS-2027-BV-301` | — | PIN: `1234` | `/en/portal/student` — Live parent-controlled kids portal (**Student (PIN)** tab) |

### Extra Testing Codes
- **Unused One-Time Admission Claim Code:** `AIS-DEMO-2027` → register on `/en/register` (**Claim Code** tab) to instantly link *Ayaan Rahman (Play, English Version)*.
- **Authorized Pickup Verification Pass:** `AIS-PICKUP-DEMO-001` → verify on `/en/portal/gate` (valid pass for *Ayaan Rahman*).
- **Child Info Verification Request Test:** On `/en/register` (**Child Info** tab), submit `AIS-2027-EV-001`, DOB `2022-05-12`, BRN last 4 `8901` → approve from `/en/portal/admin/parent-requests`.

---

## Key Routes

| Area | URL |
| :--- | :--- |
| Editorial SEO Website (EN / BN) | `/en` · `/bn` |
| Dynamic Admission Fees & Facilities | `/en/admission` · `/bn/admission` |
| Contact Page | `/en/contact` · `/bn/contact` |
| Login (Email/Phone + Student PIN) | `/en/login` |
| Register (Claim Code / Child Info / General) | `/en/register` |
| Admin Executive Dashboard (Live KPIs) | `/en/portal/admin` |
| Academics Setup (Sections & Subjects) | `/en/portal/admin/academics` |
| Students & New Admission (+ Claim Code) | `/en/portal/admin/students` |
| Admissions, Fees & Facilities CMS | `/en/portal/admin/admissions` |
| Parent Link Verification Queue | `/en/portal/admin/parent-requests` |
| Roles & Permissions Matrix (`SUPER_ADMIN` locked) | `/en/portal/admin/roles` |
| Security Audit Logs | `/en/portal/admin/audit-logs` |
| Daily Attendance Roll Call | `/en/portal/attendance` |
| Digital Diary / Homework | `/en/portal/diary` |
| Exams & BD GPA 5.0 Results | `/en/portal/exams` |
| Fees, Bulk Invoices, Receipts & Void/Reversal | `/en/portal/fees` |
| Accounts Cashbook (Income/Expense) | `/en/portal/accounts` |
| Notice Board CMS (Public SEO + Portal) | `/en/portal/notices` |
| Staff & HR Directory | `/en/portal/hr` |
| Gate Pickup QR Verification | `/en/portal/gate` |
| Live Parent Dashboard & Controls | `/en/portal/parent` · `/en/portal/parent/controls` |
| Live Student Kids Portal (Module-Gated) | `/en/portal/student` |
| Public Result Lookup (ID + Exam + DOB) | `/en/results` · `/bn/results` |
| Online Admission Application Form | `/en/admission#apply-form` |
| Admission Inquiries CRM (1-click enroll) | `/en/portal/admin/inquiries` |
| Class Routine (conflict-protected) | `/en/portal/routine` |
| Academic Holiday Calendar (2027) | `/en/portal/calendar` |
| Play–KG Competency Rubrics | `/en/portal/exams/rubrics` |
| Annual Student Promotion Wizard | `/en/portal/admin/promotion` |
| HR Leave & Payroll (with Eid Bonus) | `/en/portal/hr/payroll` |
| Print / PDF Hub (ID Card, Admit Card, TC) | `/en/portal/admin/documents` |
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
npm run db:migrate       # Versioned Prisma migrations (recommended for production)
npm run db:seed          # Run idempotent seed script
npm run db:backup        # Export latest MySQL 8 utf8mb4 backup -> database/*.sql
npm run db:restore       # Restore database from database/*.sql on another PC
```

---

## Next Roadmap (Batch 2 & Integrations)

- **Batch 2 (ERP Feature Expansion):** Online Admission Inquiry Form → CRM, Public Result Lookup (`/results`), Class Routine / Timetable builder, server-side Bangla PDF generator (Playwright: QR Receipts, PVC ID Cards, Admit Cards, A3 Tabulation Sheets, Report Cards, TC), Play–KG rubric grading, Annual Student Promotion Wizard, Bulk Excel/CSV import/export, Bangladesh Holiday Calendar, HR Leave & Payroll (with Eid Bonus).
- **Batch 3 (Integrations & Mobile):** React Native (**Expo**) mobile app reusing `@ais/shared` & OpenAPI, FCM push notifications, SMS gateway adapter (absent/due/result alerts), online payments (SSLCommerz / bKash / Nagad), ZKTeco biometric sync, automated encrypted daily `mysqldump` backups & CI/CD.
