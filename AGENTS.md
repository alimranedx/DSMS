# DSMS — Project Engineering Guidelines & Knowledge Base

This file is automatically loaded by coding agents on any PC after cloning/pulling `DSMS`. It captures the exact architecture, conventions, security invariants, and workflow rules for **Advance International School Management System**.

## 1. Project Identity & Domain Rules (Bangladesh Perspective)
- **Product:** Advance International School Management System (Play–Class 5, 8 levels: `PLAY`, `NURSERY`, `KG`, `CLASS_1`–`CLASS_5`).
- **Versions:** `BANGLA` (Bangla Version) & `ENGLISH` (English Version) with separate sections, fees, and curriculum.
- **Weekend:** Friday–Saturday (configurable in `campuses.weekendDays`). Timezone: `Asia/Dhaka`.
- **Languages & Theme:** Full **English (`/en`) & বাংলা (`/bn`)** support, **Light & Dark Mode**, **mobile-first responsive** UI. Always add Bangla labels/placeholders/error messages alongside English.
- **Auth Model:**
  - Non-admin users register and log in by **email or phone** (admin self-registration is blocked).
  - Little students use a **Parent-Controlled Kids Portal** (`Student ID + 4–6 digit PIN`, endpoint `POST /api/v1/auth/login/student-pin`, off by default, 5-attempt lockout).
  - `SUPER_ADMIN` / Owner permissions are permanently **all-checked and non-editable** in UI and backend.

## 2. Tech Stack & Workspace Layout
- **Monorepo (`npm` workspaces, Node `>= 20`):**
  - `packages/shared` (`@ais/shared`) — Zod schemas, `PERMISSIONS` constants, TS types, EN/BN i18n. **Always run `npm run build:shared` after editing anything here.**
  - `apps/api` (`@ais/api`) — NestJS 11 + Prisma 6 + MySQL 8 (`utf8mb4`) + Redis (`ioredis`, 7-day cache with automatic in-memory fallback) + `sharp` + Swagger (`/api/v1/docs`).
  - `apps/web` (`@ais/web`) — Next.js 15 App Router + React 19 + Tailwind CSS 3.4 + Recharts.
  - `database/` — Up-to-date `utf8mb4` backup SQL (`advance_international_school_backup.sql`).
  - `scripts/` — PowerShell helpers (`backup-db.ps1`, `restore-db.ps1`).
- **Local Services (Laragon default on Windows):**
  - MySQL `8.x` on `localhost:3306` (`root`, empty password, DB `advance_international_school`, `utf8mb4`).
  - Redis on `127.0.0.1:6379` (optional; set `REDIS_URL="disabled"` in `apps/api/.env` for in-memory fallback).
  - API: `npm run dev:api` (`http://localhost:4000/api/v1`) · Web: `npm run dev:web` (`http://localhost:3000/en` & `/bn`).

## 3. Mandatory Engineering Rules
1. **Git Pull First:** Always `git pull` before editing existing code or implementing new features.
2. **Never Commit or Push Unprompted:** Only commit and push when the user explicitly asks.
3. **Database Backup Before Push:** Whenever `apps/api/prisma/schema.prisma` or seed data changes, run `npm run db:backup` and update `README.md` (if setup prerequisites changed) before committing/pushing. Never commit real production student records or `.env` files.
4. **Never Force Major Dependency Upgrades:** Do not run `npm audit fix --force` (would jump `next@16` / `zod@4` breaking changes) without explicit user approval.
5. **Keep Demo/User Local Test Data Intact:** Do not delete seeded demo records or user-created test rows during QA unless cleaning up temporary records created by your own test script.
6. **Put One-Off Test Scripts Outside Repo:** Do not commit scratch test scripts or temporary screenshots into the repository.

## 4. Non-Negotiable Architecture & Security Invariants
- **Input Validation:** Use `ZodValidationPipe` on NestJS controllers (`safeParse` returns stripped `parsed.data` — prevents mass assignment).
- **Dynamic RBAC + Record Scopes:** Always enforce `@RequirePermission(PERMISSIONS.*)` + `ScopeService` checks (`assertSectionAccess` / `assertStudentAccess`) so teachers/parents cannot enumerate or access out-of-scope IDs.
- **No Hardcoded Secrets in Prod:** `getJwtAccessSecret()` in `apps/api/src/common/config/security.config.ts` fails fast when `NODE_ENV=production` if `JWT_ACCESS_SECRET` is missing, `<32` chars, or matches the dev template.
- **Swagger Gating:** `/api/v1/docs` is disabled automatically when `NODE_ENV=production` unless `ENABLE_SWAGGER=true`.
- **Uploads Security:** All file/image uploads go through `UploadsService` (magic-byte check for JPEG/PNG/WebP, SVG blocked, `sharp` pixel decode + WebP re-encode + EXIF strip + `pages: 1`, `2 MB` photos / `512 KB` signatures) and authenticated+authorized `UploadsController` (strict ownership/role checks to prevent IDOR on signatures, student photos, and pickup photos). Local `uploads/` is gitignored.
- **Password & Token Security:** `bcryptjs`, `HttpOnly` + `SameSite=Lax` cookies, SHA-256 hashed rotating refresh tokens. Changing password revokes all refresh tokens for that user. `POST /auth/refresh` returns `401` (never `500`) on missing/invalid tokens.
- **Rate Limits (`rate-limit.middleware.ts`):** `30 req/min` auth · `20 req/min` photo/signature uploads · `15 req/min` sensitive public endpoints (`/public/admission-inquiries`, `/public/results/lookup`) · `240 req/min` general API. Note: in-memory map — move to Redis for multi-instance production deployments.
- **Frontend Cache & Loading UX:** `apiFetch()` in `apps/web/src/lib/api.ts` caches rarely-changing reference GETs for 30s and clears automatically on any mutation; `apiUpload()` handles multipart FormData. Use `resolveMediaUrl()` for uploaded image URLs and `Avatar` component for circular photos/initials.

## 5. Project Runbook Skills (Loaded On Demand)
Read the relevant skill in `.agents/skills/` before working in these areas:
- `.agents/skills/dsms-db-and-cache/SKILL.md` — Prisma schema updates, MySQL backup/restore, Windows DLL lock, 9 composite indexes, and 7-day Redis cache invalidation keys.
- `.agents/skills/dsms-rbac-and-security/SKILL.md` — 5-layer RBAC, menu organization (`Users` / `Access Control` / `Security`), profile/upload security rules, and exploit test checklist.
- `.agents/skills/dsms-qa-and-ui-conventions/SKILL.md` — EN/BN localization, UI polish rules, hydration safety, sticky sidebar, and full typecheck/API/browser QA steps.

## 6. Local Dev Demo Credentials (QA Only — Never Use in Production)
- Super Admin: `admin@ais.edu.bd` / `Admin@1234`
- Principal: `principal@ais.edu.bd` / `Principal@1234`
- Class Teacher (Class 3 Shapla BV): `teacher@ais.edu.bd` / `Teacher@1234`
- Accountant: `accountant@ais.edu.bd` / `Account@1234`
- Office Clerk: `office@ais.edu.bd` / `Office@1234`
- Exam Controller: `exam@ais.edu.bd` / `Staff@1234`
- HR Officer: `hr@ais.edu.bd` / `Staff@1234`
- Gate Staff: `gate@ais.edu.bd` / `Gate@1234`
- Parent (2 children): `parent@ais.edu.bd` / `Parent@1234` *(also `nargis@ais.edu.bd` / `Parent@1234`)*
- Student Kids Portal (PIN): `AIS-2027-BV-301` / PIN `1234` *(also `AIS-2027-EV-501` / PIN `1234`)*
- Gate QR demo token: `AIS-PICKUP-DEMO-001`
