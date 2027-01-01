---
name: dsms-qa-and-ui-conventions
description: >-
  Use this skill when building or modifying Next.js portal/public pages, adding bilingual EN/BN
  text, handling modals/validation/delete flows, or running QA verification in DSMS.
---

# DSMS UI Conventions & QA Checklist

## 1. Design, Localization & Layout Rules
- **Bilingual Everywhere:** Every label, placeholder, button, table header, modal title, empty state, warning, and error message must support both English (`en`) and Bangla (`bn`). Never leave raw English placeholders like `"Optional NID"` in Bangla mode.
- **No Hydration Mismatches:** Always pass explicit `timeZone: 'Asia/Dhaka'` when formatting dates in React components; keep `suppressHydrationWarning` on `<body>` where theme scripts run.
- **Sticky Independent Sidebar:** `portal-shell.tsx` uses `lg:sticky lg:top-0 lg:h-screen` with internal `overflow-y-auto` and auto-expanding accordion group for the active route.
- **Instant Loading Feedback:** Preserve `pendingHref` spinner + top loading bar in `portal-shell.tsx` and route `loading.tsx` files (`(portal)/portal/loading.tsx`, `(public)/loading.tsx`).
- **Avatars:** Reuse `<Avatar src={...} name={...} size="..." />` — its `getInitials()` helper strips parenthetical suffixes (e.g. `Dr. Farzana Hossain (Principal)` → `DH`, never `D(`).
- **Clear Forms & Modals:**
  - Always include visible `<label>` elements and concrete placeholders (never rely on placeholder alone).
  - Render modals with `!m-0` on fixed overlay so parent `space-y-*` never creates a top gap!
  - Always show specific backend/Zod validation & duplicate messages (e.g., duplicate room in same shift, duplicate subject code, duplicate `employeeCode`).
  - Use soft/safe delete with explicit confirmation warning and permission checks (`*.delete`).
- **Print Views (`/portal/admin/documents`):** Student ID Card, Exam Admit Card, and Transfer Certificate render live student photo + Principal/Class Teacher digital signatures. Keep controls hidden with `print:hidden`.

## 2. Standard Verification Flow After Any Feature or Fix
1. **Shared build (if `packages/shared` touched):**
   `npm run build:shared`
2. **Typechecks (always):**
   `npm run typecheck`
   *(Note: NestJS `@Post()` returns HTTP `201` by default — check `res.ok` or `[200, 201]` in API tests.)*
3. **Live API & RBAC checks:**
   Verify happy paths + `400` validation + `409` duplicate + `401` unauthenticated + `403` unauthorized role/scope against `http://localhost:4000/api/v1`.
4. **Browser QA (`http://localhost:3000`):**
   - Check `/en` and `/bn` locales, Light & Dark modes, desktop + mobile drawer.
   - Verify zero console errors, zero hydration warnings, zero unexpected `4xx`/`5xx` network requests, and all visible `<img>` tags load (`complete && naturalWidth > 0`).
   - Clean up any temporary test users/files/rows created during testing.
5. **Before Requested Commit/Push:**
   - If `schema.prisma` or seed changed: run `npm run db:backup` and verify updated dump.
   - Update `README.md` if env vars, prerequisites, routes, or major features changed.
