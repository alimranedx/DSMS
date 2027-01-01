# DSMS — Where to Start Next Time

> Saved on `2027-01-01` after completing the full-app visual audit, generating realistic local demo portraits/signatures, and applying HIGH + key MEDIUM UI polish fixes.

## Current Git State
- **HEAD (pushed to `origin/main`):** `a6e9989` — `fix: anchor /uploads/ in .gitignore and track uploads source module`
- **Uncommitted local changes (typechecks PASSED: `API=0`, `WEB=0` — NOT yet visually re-verified or pushed!):**
  - `apps/api/src/modules/uploads/uploads.service.ts` — portrait crop switched from `position: 'attention'` to `position: 'north'` (prevents cropping heads/eyes in circular ID Card avatars).
  - `apps/web/src/app/[locale]/(public)/page.tsx` — fixed Tailwind v3 hero gradient scrim (`linear-gradient` inline style so `/92` opacity isn't ignored), stronger gold hero badge pill, Bangla names in `"Parent Portal Snapshot"`, crisp white `"Parent Register"` CTA button for Dark Mode.
  - `apps/web/src/components/lang-toggle.tsx` — boosted Light Mode contrast on `"বাংলা"` / `"EN"` navbar toggle.
  - `apps/web/src/components/avatar.tsx` — strips honorific prefixes (`Mr.`, `Ms.`, `Mrs.`, `Dr.`, `Md.`, `Prof.`) & parenthetical role suffixes (`(Principal)`, etc.) so initials render as `SA`, `RI`, `NJ`, `FH`.
  - `apps/web/src/components/portal-shell.tsx` — widened desktop sidebar to `w-[272px]` (less nav label truncation) & explicit high-contrast text on bottom-left user profile card.
  - `apps/web/src/app/[locale]/(portal)/portal/admin/documents/page.tsx` — redesigned print-ready **ID Card (PVC CR80)**, **Exam Admit Card**, and **Transfer Certificate (TC)** with gold/emerald frames, `mix-blend-multiply` digital signatures, bilingual controls, and deduplicated Principal title (`Dr. Farzana Hossain · Principal`).
  - `apps/web/src/app/[locale]/(portal)/portal/hr/payroll/page.tsx` — added KPI summary cards, full EN/BN localization, empty states, and dark-mode-safe badges.
  - `apps/web/src/app/[locale]/(portal)/portal/admin/promotion/page.tsx` — added `<Avatar />` student cards, `Select All / Clear All`, wider section `<select>`, and high-contrast disabled `Promote (0)` button.
  - `apps/web/src/app/[locale]/(portal)/portal/routine/page.tsx` — `min-w-[210px]` on Class & Section `<select>` + `useEffect([sectionId])` so slots always load cleanly.
  - `apps/web/src/app/[locale]/(portal)/portal/notices/page.tsx` — added `items-start` and `whitespace-pre-line` (fixes dense text walls & stretched blank card voids).
  - `apps/web/src/app/[locale]/(portal)/portal/attendance/page.tsx` — replaced ambiguous `"L: 1"` pill with clear `Present:`, `Absent:`, `Late:`, `Leave:` pills.
  - `apps/web/src/app/[locale]/(portal)/portal/admin/parent-requests/page.tsx` — polished dashed icon empty-state card.
  - `apps/web/src/app/[locale]/(portal)/portal/admin/admissions/page.tsx` — formatted currency (`৳ 8,000`) and human-readable labels for `versionCode`, `category`, and `billingCycle`.

## Local Uploaded Demo Images (Gitignored in `/uploads/`)
These were uploaded via the real `/api/v1/profile/...` endpoints (all `201` → WebP, EXIF stripped) and **exist locally on this PC only** (since `/uploads/` is gitignored):
- **Principal portrait (`principal@ais.edu.bd`):** `/uploads/avatars/9f998447-9311-49f2-8ce1-646f8d3aedaf.webp`
- **Principal dark-ink signature (`F. Hossain`):** `/uploads/signatures/a4270266-977a-4156-bbbf-9d41d6196bdc.webp`
- **Parent portrait (`parent@ais.edu.bd`):** `/uploads/avatars/4938859d-9653-4041-aba9-176d4f8b936c.webp`
- **Student portrait (`Ayaan Rahman`, `AIS-2027-EV-001`):** `/uploads/students/83e396de-7994-4abf-80df-39a0b232c4ac.webp` *(re-uploaded with `position: 'north'` crop)*
- **Authorized Pickup portrait (`AIS-PICKUP-DEMO-001`):** `/uploads/pickups/34356598-d6f8-4ccd-9315-c04a48ccc27b.webp`

*(Note: If you pull on another PC, `/uploads/` won't transfer — you can re-upload real photos anytime from `/portal/profile`, `/portal/hr`, or `/portal/admin/students`, and `<Avatar />` falls back gracefully to initials.)*

## Exact Next Steps When Resuming
1. **Run `git pull` first** (mandatory rule in `AGENTS.md`).
2. **Run the interrupted browser visual verification** across the 13 polished files above:
   - `/en` (Light & Dark Mode: hero scrim contrast, `বাংলা` toggle, `"Parent Register"` bottom CTA) & `/bn` (Bangla snapshot names).
   - Admin portal: sidebar width (`272px`) & Light Mode profile card contrast, `/en/portal/routine`, `/en/portal/notices`, `/en/portal/hr` (Principal photo + honorific-free initials `SA`/`RI`/`NJ`), `/en/portal/admin/documents` (`Ayaan Rahman` ID Card framing, Admit Card & TC `F. Hossain` signature), `/en/portal/admin/admissions`, `/en/portal/attendance`, `/en/portal/admin/parent-requests`, `/en/portal/admin/promotion`, `/en/portal/hr/payroll`, `/en/portal/gate` (`AIS-PICKUP-DEMO-001`).
3. **Optional remaining MEDIUM/LOW polish items from the visual audit:**
   - `/portal/admin/roles` & `/portal/admin/role-assignments`: human-friendly labels for permission dot-keys & role codes.
   - `/portal/admin/audit-logs`: human-friendly action labels + search/actor/action/date filters.
   - `/portal/accounts` & `/portal/calendar`: search/type/date filters on Cashbook + prettier category badges on Holiday Calendar.
   - `/portal/exams`: human-friendly exam-type badges (`MID_TERM` → `Mid Term`, `TERM_1` → `Term 1`).
   - `/bn/portal/admin`: Bangla numerals (`২০২৭`, `১৯`, `১৩`) and localized sidebar header if desired; align `2026` chart subtitle with `2027` header note.
   - `/portal/attendance`: check duplicate `#1` roll number in seeded demo data if still present.
4. **Before committing/pushing:**
   - Note: `database/advance_international_school_backup.sql` currently reflects clean `null` photoUrls — only run `npm run db:backup` if you want the DB dump updated (avoid committing `/uploads/` paths that don't exist on other PCs, or keep photoUrls clean in the shared repo backup!).
   - Run `npm run typecheck` before final commit & push (only when requested).
