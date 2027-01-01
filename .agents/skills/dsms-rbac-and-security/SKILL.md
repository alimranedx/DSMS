---
name: dsms-rbac-and-security
description: >-
  Use this skill when adding or modifying roles, permissions, menus, auth endpoints,
  profile APIs, file/image uploads, or conducting security checks in DSMS.
---

# DSMS RBAC, Profile & Upload Security Runbook

## 1. 5-Layer Dynamic RBAC & Menu Organization
- Layers: `AccountType` (`STAFF`/`PARENT`/`STUDENT`) → `UserRole` (multi-role + default) → `RolePermission` → `UserPermissionOverride` (`ALLOW`/`DENY`) → `UserScope` (`VERSION`/`SHIFT`/`SECTION`/`LINKED_CHILDREN`/`SELF`).
- Every role/permission/override change **MUST** bump `User.permissionVersion` (invalidates old JWTs immediately) and clear `rbac:access:{userId}:*` in Redis.
- **`SUPER_ADMIN` lock:** Never allow editing, unchecking, or assigning `SUPER_ADMIN` from normal Staff/HR dropdowns or the Roles matrix UI/API.
- **Keep these 3 sidebar groups separate:**
  - **Users** (`/portal/admin/users`) — account lifecycle (create, edit, suspend/activate, reset password).
  - **Access Control (RBAC)** (`/portal/admin/role-assignments` & `/portal/admin/roles`) — role assignments, scopes, overrides, custom roles & permission matrix.
  - **Security** (`/portal/gate` & `/portal/admin/audit-logs`) — gate pickup QR verify & immutable audit logs (so Principal can view Audit Logs without owning RBAC admin).

## 2. Profile & Ownership Rules
- **Self-editable via `PATCH /profile/me`:** `fullName`, `preferredLocale`, `gender`, `dateOfBirth`, `bloodGroup`, `emergencyPhone`, `presentAddress` (plus safe `Guardian` fields for Parents and `qualification`/`nid`/`permanentAddress`/`bio` for Staff).
- **Never self-editable:** `email`, `phone`, `accountType`, `roles`, `permissionVersion`, `employeeCode`, `designation`, `department`, `joiningDate`, `salary`.
- **Students (Kids Portal):** Read-only official records & photo (only `preferredLocale` can change); PIN is parent-controlled.
- **Student photo upload (`POST /profile/students/:studentId/photo`):** Allowed for Staff with `students.profile.edit` OR verified linked Parent (`StudentGuardian`). Always audit log!
- **Password change (`POST /profile/me/password`):** Verify current password, min 8 chars, revoke ALL active `RefreshToken` rows.

## 3. File / Image Upload Security Checklist
Every upload route MUST follow these rules:
1. **Multer limits:** `memoryStorage()`, `files: 1`, `fields: 5`, `fileSize`: `2 MB` (photos) / `512 KB` (signatures).
2. **Validation (`UploadsService`):** Block SVG/non-image MIME; verify real binary **magic bytes** (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF...WEBP`).
3. **Sanitization:** Decode & re-encode via `sharp` (`failOn: 'error'`, `limitInputPixels: 25_000_000`, `pages: 1`, `.rotate()`) to **WebP** — strips EXIF/GPS metadata, trailing polyglot payloads, and animated WebP bombs.
4. **Atomic Write Order:** Write new UUID file → commit DB update → delete old file (delete new file in `catch` if DB update fails!).
5. **Storage & Serving (`UploadsController`):**
   - Local disk path: gitignored `<root>/uploads/<category>/<uuid>.webp` (adapter ready for R2/S3 swap).
   - Refuse symlinks (`fs.lstat()`), enforce strict category allowlist (`avatars`, `students`, `pickups`, `signatures`) and filename regex.
   - **Enforce `assertFileAccess()` ownership/role checks** (no IDOR!):
     - `signatures`: owner or authorized HR/Doc Staff ONLY (block Parents & Students!).
     - `students`: self, linked Parent, or authorized Staff.
     - `pickups`: linked Parent or authorized Gate/Office Staff.
     - `avatars`: owner, Staff-to-Staff, or authorized Admin.
   - Send headers: `Content-Type: image/webp`, `Content-Disposition: inline; filename="image.webp"`, `Content-Security-Policy: default-src 'none'; sandbox`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Resource-Policy: cross-origin`, `Cache-Control: private, max-age=86400`.
6. **Frontend URL Safety:** Always use `resolveMediaUrl()` (blocks `javascript:` and non-raster `data:` URIs like `data:image/svg+xml`).

## 4. API & Next.js Baseline Security
- `getJwtAccessSecret()` fails fast in `NODE_ENV=production` if secret is missing, `<32` chars, or matches dev fallback.
- `trust proxy` enabled in prod; Swagger gated behind `!isProd || ENABLE_SWAGGER === 'true'`.
- `POST /auth/refresh` returns `401` on missing/short tokens.
- Tiered rate limits: `30/min` auth, `20/min` uploads, `15/min` `/public/admission-inquiries` & `/public/results/lookup`, `240/min` general API.
- `apps/web/next.config.ts` sets `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control`.

## 5. Verification Before Signing Off Security Changes
- Test unauthenticated access (`401`), wrong-role access (`403`), IDOR cross-user file fetches (`403`), spoofed SVG/HTML/PDF uploads (`400`), path traversal (`404`), `>2 MB` rejection (`413`), polyglot payload stripping, and EXIF stripping.
