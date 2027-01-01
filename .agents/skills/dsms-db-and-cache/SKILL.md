---
name: dsms-db-and-cache
description: >-
  Use this skill when modifying Prisma schema, running MySQL 8 migrations/backups/restores,
  debugging query slowness, or working with the 7-day Redis cache and invalidation keys in DSMS.
---

# DSMS Database & 7-Day Redis Cache Runbook

## 1. MySQL 8 Setup & UTF-8 (`utf8mb4`)
- Required charset/collation for Bangla Unicode: `CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`.
- Default Laragon connection in `apps/api/.env`:
  `DATABASE_URL="mysql://root:@localhost:3306/advance_international_school?charset=utf8mb4"`
- Commands (run from repo root):
  - `npm run db:generate` — regenerate Prisma Client.
  - `npm run db:push` — push schema changes to local MySQL 8.
  - `npm run db:migrate` — versioned migrations for production.
  - `npm run db:seed` — idempotent Bangladesh demo school seed.
  - `npm run db:backup` — exports `utf8mb4` dump to `database/advance_international_school_backup.sql`.
  - `npm run db:restore` — restores SQL backup on a new Windows PC via PowerShell.
- **Windows DLL Lock Gotcha:** If `prisma generate` throws `EPERM` on `query_engine-windows.dll.node`, it means `npm run dev:api` is currently holding the lock. Stop `dev:api`, run `npm run db:generate`, then restart `dev:api`.

## 2. Composite MySQL Indexes in `schema.prisma`
Keep these performance indexes intact when refactoring models:
- `users(campusId, accountType, deletedAt, isActive)`
- `students(campusId, deletedAt, isActive)`
- `student_enrollments(sectionId, status)`
- `student_attendances(date, status)`
- `fee_invoices(campusId, status)`
- `cashbook_entries(campusId, type, entryDate)`
- `class_routine_slots(dayOfWeek, roomNumber)`
- `admission_inquiries(campusId, status, createdAt)`
- `audit_logs(createdAt)`

## 3. 7-Day Redis Cache (`apps/api/src/common/cache/`)
- `CacheModule` is `@Global()` and powered by `ioredis` (`REDIS_URL`, default `redis://127.0.0.1:6379`, key prefix `ais:`).
- Set `REDIS_URL="disabled"` to force in-memory fallback. If Redis goes offline, `MemoryCacheService` automatically degrades to in-memory caching without crashing API requests.
- Default TTL: **`CACHE_TTL_7_DAYS_MS = 604800s` (7 days)** with **event-driven invalidation on every write**:
  - `menus:active` — cleared when menus change.
  - `rbac:roles`, `rbac:permissions`, `rbac:scope-options` — cleared on role/permission/academic updates.
  - `rbac:access:{userId}:{role}:v{pv}:{m|nom}` — cleared via `delByPrefix("rbac:access:{userId}:")` or `permissionVersion` bump.
  - `erp:campus-year`, `erp:academics:{campusId}` — cleared on section/subject/academic writes.
  - `cms:default-campus-id`, `cms:admissions:public` — cleared on admission CMS writes.
- `JwtAuthGuard` intentionally passes `includeMenu = false` + `user.permissionVersion` to `resolveUserAccess()` so regular API calls never rebuild the full menu tree.

## 4. Verification Checklist
1. After schema edits: `npm run db:push && npm run db:backup`.
2. Confirm new tables/indexes appear in `database/advance_international_school_backup.sql`.
3. After cache-affecting mutations: verify a cold call hits DB, warm calls drop to single-digit ms, and a write immediately invalidates the affected key.
