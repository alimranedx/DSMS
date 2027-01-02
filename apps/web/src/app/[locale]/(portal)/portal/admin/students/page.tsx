'use client';

import { Suspense, useCallback, useEffect, useMemo, useRef, useState, use } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Copy,
  KeyRound,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch, apiUpload } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';
import { Avatar } from '@/components/avatar';

interface StudentRow {
  id: string;
  studentCode: string;
  nameEn: string;
  nameBn: string;
  gender: string;
  dateOfBirth?: string;
  admissionDate?: string;
  brn: string | null;
  bloodGroup?: string | null;
  religion?: string | null;
  photoUrl?: string | null;
  presentAddress?: string | null;
  enrollments: Array<{
    rollNumber: number | null;
    version: { id?: string; code: string; nameEn: string; nameBn: string };
    classLevel: { id?: string; nameEn: string; nameBn: string };
    section: { id?: string; name: string };
  }>;
  guardians: Array<{ guardian: { fullName: string; phone: string } }>;
  portalControl: { isLoginEnabled: boolean } | null;
}

interface PaginatedStudentsResponse {
  items: StudentRow[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

interface ClassOpt {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
}

interface VersionOpt {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
}

interface SectionOpt {
  id: string;
  name: string;
  classLevelId?: string;
  versionId?: string;
  version: { id?: string; code?: string; nameEn: string; nameBn?: string };
  classLevel: { id?: string; nameEn: string; nameBn?: string };
}

const PAGE_LIMIT = 15;

function getPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: Array<number | 'ellipsis'> = [1];
  if (current > 3) pages.push('ellipsis');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i++) pages.push(i);
  if (current < total - 2) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

function StudentsPageContent({ locale }: { locale: Locale }) {
  const isBn = locale === 'bn';
  const searchParams = useSearchParams();
  const { hasPermission } = useAuth();
  const canCreate = hasPermission(PERMISSIONS.STUDENTS_PROFILE_CREATE);
  const canEdit = hasPermission(PERMISSIONS.STUDENTS_PROFILE_EDIT);
  const canDelete = hasPermission(PERMISSIONS.STUDENTS_PROFILE_DELETE);
  const canGenClaim = hasPermission(PERMISSIONS.PARENTS_CLAIM_CODE_GENERATE);

  // Draft inputs (no DB query until user clicks Search or presses Enter!)
  const [draftSearch, setDraftSearch] = useState(() => searchParams.get('q') || '');
  const [draftClassId, setDraftClassId] = useState(() => searchParams.get('classId') || '');
  const [draftVersion, setDraftVersion] = useState(() => searchParams.get('version') || '');
  const [draftSectionId, setDraftSectionId] = useState(() => searchParams.get('sectionId') || '');
  const [draftFrom, setDraftFrom] = useState(() => searchParams.get('from') || '');
  const [draftTo, setDraftTo] = useState(() => searchParams.get('to') || '');

  // Applied filters (persisted to URL & across Prev/Next/page navigation)
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const [classLevelId, setClassLevelId] = useState(() => searchParams.get('classId') || '');
  const [versionCode, setVersionCode] = useState(() => searchParams.get('version') || '');
  const [sectionId, setSectionId] = useState(() => searchParams.get('sectionId') || '');
  const [admissionFrom, setAdmissionFrom] = useState(() => searchParams.get('from') || '');
  const [admissionTo, setAdmissionTo] = useState(() => searchParams.get('to') || '');
  const [page, setPage] = useState(() => {
    const p = Number(searchParams.get('page') || 1);
    return Number.isFinite(p) && p >= 1 ? Math.floor(p) : 1;
  });

  const [students, setStudents] = useState<StudentRow[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  const [classes, setClasses] = useState<ClassOpt[]>([]);
  const [versions, setVersions] = useState<VersionOpt[]>([]);
  const [sections, setSections] = useState<SectionOpt[]>([]);

  const [admitOpen, setAdmitOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<StudentRow | null>(null);
  const [editForm, setEditForm] = useState({
    nameEn: '',
    nameBn: '',
    gender: 'MALE',
    dateOfBirth: '',
    brn: '',
    bloodGroup: '',
    religion: '',
    presentAddress: '',
  });
  const [editError, setEditError] = useState('');
  const [photoUploading, setPhotoUploading] = useState(false);
  const [admitting, setAdmitting] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [claimBanner, setClaimBanner] = useState<{ studentCode: string; claimCode: string } | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    nameEn: '',
    nameBn: '',
    gender: 'MALE',
    dateOfBirth: '2020-01-15',
    brn: '',
    bloodGroup: 'O+',
    religion: 'Islam',
    presentAddress: '',
    sectionId: '',
    rollNumber: 1,
    guardianName: '',
    guardianPhone: '',
    guardianRelation: 'FATHER',
  });

  const reqSeqRef = useRef(0);

  // Load filter reference lists once
  useEffect(() => {
    apiFetch<{ classes: ClassOpt[]; versions: VersionOpt[]; sections: SectionOpt[] }>('/erp/academics')
      .then((d) => {
        setClasses(d.classes || []);
        setVersions(d.versions || []);
        setSections(d.sections || []);
        setForm((p) => ({ ...p, sectionId: p.sectionId || d.sections[0]?.id || '' }));
      })
      .catch(() => {});
  }, []);

  // Dynamically narrow section dropdown to match draft Class & Version (client-side, zero DB cost)
  const filteredSections = useMemo(() => {
    return sections.filter((s) => {
      const clsMatch = !draftClassId || s.classLevelId === draftClassId || s.classLevel?.id === draftClassId;
      const verMatch = !draftVersion || s.version?.code === draftVersion;
      return clsMatch && verMatch;
    });
  }, [sections, draftClassId, draftVersion]);

  // Clear draft sectionId if user picked an incompatible Class or Version
  useEffect(() => {
    if (draftSectionId && sections.length > 0 && !filteredSections.some((s) => s.id === draftSectionId)) {
      setDraftSectionId('');
    }
  }, [filteredSections, draftSectionId, sections.length]);

  // Sync filters & page to browser URL so refresh / back keeps exact state
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const qs = new URLSearchParams();
    if (search) qs.set('q', search);
    if (classLevelId) qs.set('classId', classLevelId);
    if (versionCode) qs.set('version', versionCode);
    if (sectionId) qs.set('sectionId', sectionId);
    if (admissionFrom) qs.set('from', admissionFrom);
    if (admissionTo) qs.set('to', admissionTo);
    if (page > 1) qs.set('page', String(page));
    const qStr = qs.toString();
    const nextUrl = `${window.location.pathname}${qStr ? `?${qStr}` : ''}`;
    window.history.replaceState(null, '', nextUrl);
  }, [search, classLevelId, versionCode, sectionId, admissionFrom, admissionTo, page]);

  // Fetch paginated students with ALL active filters preserved
  const load = useCallback(async () => {
    const mySeq = ++reqSeqRef.current;
    setLoading(true);
    setError('');
    const qs = new URLSearchParams();
    qs.set('page', String(page));
    qs.set('limit', String(PAGE_LIMIT));
    if (search) qs.set('search', search);
    if (classLevelId) qs.set('classLevelId', classLevelId);
    if (versionCode) qs.set('versionCode', versionCode);
    if (sectionId) qs.set('sectionId', sectionId);
    if (admissionFrom) qs.set('admissionFrom', admissionFrom);
    if (admissionTo) qs.set('admissionTo', admissionTo);

    try {
      const res = await apiFetch<PaginatedStudentsResponse>(`/erp/students?${qs.toString()}`);
      if (mySeq !== reqSeqRef.current) return; // ignore stale out-of-order response
      setStudents(res.items || []);
      setTotal(res.total ?? 0);
      setTotalPages(Math.max(1, res.totalPages ?? 1));
      if (res.page > Math.max(1, res.totalPages ?? 1)) {
        setPage(Math.max(1, res.totalPages ?? 1));
      }
    } catch (e) {
      if (mySeq !== reqSeqRef.current) return;
      setError(e instanceof Error ? e.message : (isBn ? 'শিক্ষার্থী তালিকা লোড করা যায়নি।' : 'Failed to load students'));
    } finally {
      if (mySeq === reqSeqRef.current) setLoading(false);
    }
  }, [page, search, classLevelId, versionCode, sectionId, admissionFrom, admissionTo, isBn]);

  useEffect(() => {
    load();
  }, [load]);

  const activeFilterCount = [
    search,
    classLevelId,
    versionCode,
    sectionId,
    admissionFrom,
    admissionTo,
  ].filter(Boolean).length;

  const applyFilters = (e?: React.FormEvent) => {
    e?.preventDefault();
    const nextSearch = draftSearch.trim();
    const sameFilters =
      nextSearch === search &&
      draftClassId === classLevelId &&
      draftVersion === versionCode &&
      draftSectionId === sectionId &&
      draftFrom === admissionFrom &&
      draftTo === admissionTo;

    setSearch(nextSearch);
    setClassLevelId(draftClassId);
    setVersionCode(draftVersion);
    setSectionId(draftSectionId);
    setAdmissionFrom(draftFrom);
    setAdmissionTo(draftTo);
    setPage(1);
    if (sameFilters && page === 1) {
      load();
    }
  };

  const resetFilters = () => {
    setDraftSearch('');
    setDraftClassId('');
    setDraftVersion('');
    setDraftSectionId('');
    setDraftFrom('');
    setDraftTo('');
    setSearch('');
    setClassLevelId('');
    setVersionCode('');
    setSectionId('');
    setAdmissionFrom('');
    setAdmissionTo('');
    setPage(1);
  };

  const hasDraftInput = Boolean(
    draftSearch || draftClassId || draftVersion || draftSectionId || draftFrom || draftTo,
  );

  const rangeStart = total === 0 ? 0 : (page - 1) * PAGE_LIMIT + 1;
  const rangeEnd = Math.min(total, page * PAGE_LIMIT);

  const submitAdmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAdmitting(true);
    try {
      const res = await apiFetch<{ student: { studentCode: string }; claimCode: string }>('/erp/students', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setAdmitOpen(false);
      setClaimBanner({ studentCode: res.student.studentCode, claimCode: res.claimCode });
      setPage(1);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admission failed');
    } finally {
      setAdmitting(false);
    }
  };

  const genClaim = async (studentId: string) => {
    setBusyKey(`claim:${studentId}`);
    try {
      const res = await apiFetch<{ studentCode: string; claimCode: string }>(
        `/rbac/students/${studentId}/claim-code`,
        { method: 'POST' },
      );
      setClaimBanner(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate claim code');
    } finally {
      setBusyKey(null);
    }
  };

  const openEditStudent = (st: StudentRow) => {
    setEditError('');
    setEditTarget(st);
    setEditForm({
      nameEn: st.nameEn,
      nameBn: st.nameBn,
      gender: st.gender,
      dateOfBirth: st.dateOfBirth ? st.dateOfBirth.slice(0, 10) : '',
      brn: st.brn ?? '',
      bloodGroup: st.bloodGroup ?? '',
      religion: st.religion ?? '',
      presentAddress: st.presentAddress ?? '',
    });
  };

  const submitEditStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setEditError('');
    setSavingEdit(true);
    try {
      await apiFetch(`/erp/students/${editTarget.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          nameEn: editForm.nameEn,
          nameBn: editForm.nameBn,
          gender: editForm.gender,
          ...(editForm.dateOfBirth ? { dateOfBirth: editForm.dateOfBirth } : {}),
          brn: editForm.brn || null,
          bloodGroup: editForm.bloodGroup || null,
          religion: editForm.religion || null,
          presentAddress: editForm.presentAddress || null,
        }),
      });
      setEditTarget(null);
      await load();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : (isBn ? 'তথ্য আপডেট করা যায়নি।' : 'Failed to update student'));
    } finally {
      setSavingEdit(false);
    }
  };

  const archiveStudent = async (st: StudentRow) => {
    setError('');
    const ok = window.confirm(
      isBn
        ? `শিক্ষার্থী "${st.nameBn}" (${st.studentCode})-কে আর্কাইভ (Safe Delete) করতে চান? পূর্ববর্তী ফি ও পরীক্ষার রেকর্ড সংরক্ষিত থাকবে।`
        : `Archive student "${st.nameEn}" (${st.studentCode})? Historical invoices, attendance, and exam records will be safely preserved.`,
    );
    if (!ok) return;
    setBusyKey(`del:${st.id}`);
    try {
      await apiFetch(`/erp/students/${st.id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : (isBn ? 'শিক্ষার্থী আর্কাইভ করা যায়নি।' : 'Failed to archive student'));
    } finally {
      setBusyKey(null);
    }
  };

  const fmtDate = (iso?: string) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString(isBn ? 'bn-BD' : 'en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Dhaka',
    });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Users className="h-6 w-6 text-brand-600" />
            {canCreate
              ? (isBn ? 'শিক্ষার্থী তালিকা ও নতুন ভর্তি' : 'Student Directory & Admission')
              : (isBn ? 'শিক্ষার্থী তালিকা' : 'Student Directory')}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {canCreate || canGenClaim
              ? (isBn
                  ? 'নতুন ভর্তি করলেই অটো Student ID এবং অভিভাবকের One-Time Claim Code তৈরি হবে।'
                  : 'Admit students with auto-generated IDs & printable Parent Claim Codes.')
              : (isBn
                  ? 'আপনার নির্ধারিত শ্রেণি ও শাখার শিক্ষার্থীদের তালিকা দেখুন।'
                  : 'View students enrolled in your assigned class sections.')}
          </p>
        </div>
        {canCreate && (
          <button
            type="button"
            onClick={() => { setError(''); setAdmitOpen(true); }}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700 transition"
          >
            <Plus className="h-4 w-4" /> {isBn ? 'নতুন শিক্ষার্থী ভর্তি' : 'Admit New Student'}
          </button>
        )}
      </div>

      {/* One-Time Claim Code Banner */}
      {claimBanner && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-gold-400 bg-gold-400/15 p-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-bold uppercase text-gold-600 dark:text-gold-400">
              {isBn ? 'One-Time Parent Claim Code (অভিভাবককে দিন)' : 'One-Time Parent Claim Code (Print or share with guardian!)'}
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold">
              {claimBanner.studentCode} → {claimBanner.claimCode}
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => navigator.clipboard?.writeText(claimBanner.claimCode)} className="inline-flex items-center gap-1 rounded-xl border surface px-3 py-2 text-xs font-bold">
              <Copy className="h-3.5 w-3.5" /> {isBn ? 'কপি' : 'Copy'}
            </button>
            <button type="button" onClick={() => setClaimBanner(null)} className="rounded-xl p-2"><X className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {!admitOpen && error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {/* Dynamic Filter Bar (Single Search submit -> zero wasted DB queries!) */}
      <form onSubmit={applyFilters} className="rounded-2xl border surface p-4 shadow-card space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-brand-700 dark:text-brand-300">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {isBn ? 'খুঁজুন ও ফিল্টার করুন' : 'Search & Filter Students'}
            {activeFilterCount > 0 && (
              <span className="ml-1 rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold text-white">
                {activeFilterCount}
              </span>
            )}
          </div>
          {(activeFilterCount > 0 || hasDraftInput) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-lg border surface px-2.5 py-1 text-[11px] font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 transition"
            >
              <RotateCcw className="h-3 w-3" />
              {isBn ? 'ফিল্টার রিসেট' : 'Reset Filters'}
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12">
          {/* Search */}
          <div className="relative lg:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
            <input
              value={draftSearch}
              onChange={(e) => setDraftSearch(e.target.value)}
              placeholder={
                isBn
                  ? 'নাম, Student ID, BRN বা অভিভাবকের ফোন...'
                  : 'Name, Student ID, BRN, or guardian...'
              }
              className="w-full rounded-xl border surface py-2 pl-9 pr-8 text-xs sm:text-sm outline-none focus:border-brand-500"
            />
            {draftSearch && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setDraftSearch('')}
                className="absolute right-2.5 top-2.5 text-muted hover:text-rose-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Class */}
          <div className="lg:col-span-2">
            <select
              aria-label={isBn ? 'শ্রেণি ফিল্টার' : 'Filter by class'}
              value={draftClassId}
              onChange={(e) => setDraftClassId(e.target.value)}
              className="w-full rounded-xl border surface px-3 py-2 text-xs font-semibold sm:text-sm outline-none focus:border-brand-500"
            >
              <option value="">{isBn ? 'সকল শ্রেণি' : 'All Classes'}</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {isBn ? c.nameBn : c.nameEn}
                </option>
              ))}
            </select>
          </div>

          {/* Version */}
          <div className="lg:col-span-2">
            <select
              aria-label={isBn ? 'ভার্সন ফিল্টার' : 'Filter by version'}
              value={draftVersion}
              onChange={(e) => setDraftVersion(e.target.value)}
              className="w-full rounded-xl border surface px-3 py-2 text-xs font-semibold sm:text-sm outline-none focus:border-brand-500"
            >
              <option value="">{isBn ? 'সকল ভার্সন' : 'All Versions'}</option>
              {versions.map((v) => (
                <option key={v.id} value={v.code}>
                  {isBn ? v.nameBn : v.nameEn}
                </option>
              ))}
            </select>
          </div>

          {/* Section (dynamically scoped by Class + Version!) */}
          <div className="lg:col-span-2">
            <select
              aria-label={isBn ? 'সেকশন ফিল্টার' : 'Filter by section'}
              value={draftSectionId}
              onChange={(e) => setDraftSectionId(e.target.value)}
              className="w-full rounded-xl border surface px-3 py-2 text-xs font-semibold sm:text-sm outline-none focus:border-brand-500"
            >
              <option value="">{isBn ? 'সকল সেকশন' : 'All Sections'}</option>
              {filteredSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {isBn ? (s.classLevel.nameBn || s.classLevel.nameEn) : s.classLevel.nameEn} — {s.name}
                  {s.version?.code ? ` (${s.version.code === 'ENGLISH' ? 'EV' : 'BV'})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Quick count pill on desktop */}
          <div className="flex items-center lg:col-span-2 lg:justify-end">
            <span className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl surface-muted px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200">
              {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-600" />}
              {isBn ? `মোট: ${total} জন` : `${total} found`}
            </span>
          </div>
        </div>

        {/* Admission Date Range + Search Submit Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
              {isBn ? 'ভর্তির তারিখ পরিসীমা:' : 'Admission Date:'}
            </span>
            <div className="flex items-center gap-2">
              <label htmlFor="adm-from" className="text-[11px] font-semibold text-muted">
                {isBn ? 'হতে' : 'From'}
              </label>
              <input
                id="adm-from"
                type="date"
                value={draftFrom}
                max={draftTo || undefined}
                onChange={(e) => setDraftFrom(e.target.value)}
                className="rounded-xl border surface px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-brand-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="adm-to" className="text-[11px] font-semibold text-muted">
                {isBn ? 'পর্যন্ত' : 'To'}
              </label>
              <input
                id="adm-to"
                type="date"
                value={draftTo}
                min={draftFrom || undefined}
                onChange={(e) => setDraftTo(e.target.value)}
                className="rounded-xl border surface px-2.5 py-1.5 text-xs font-semibold outline-none focus:border-brand-500"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60 transition"
            >
              {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
              {loading ? (isBn ? 'খোঁজা হচ্ছে...' : 'Searching...') : (isBn ? 'অনুসন্ধান' : 'Search')}
            </button>
          </div>
        </div>
      </form>

      {/* Paginated Student Table */}
      <div className="relative overflow-hidden rounded-2xl border surface shadow-card">
        {loading && students.length > 0 && (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-white/60 backdrop-blur-[1px] dark:bg-slate-950/50">
            <div className="inline-flex items-center gap-2 rounded-full border surface px-4 py-2 text-xs font-bold shadow-md">
              <Loader2 className="h-4 w-4 animate-spin text-brand-600" />
              {isBn ? 'লোড হচ্ছে...' : 'Loading students...'}
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="surface-muted text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">{isBn ? 'শিক্ষার্থী ID' : 'Student ID'}</th>
                <th className="px-4 py-3">{isBn ? 'নাম' : 'Name'}</th>
                <th className="px-4 py-3">{isBn ? 'শ্রেণি ও ভার্সন' : 'Class / Version'}</th>
                <th className="px-4 py-3">{isBn ? 'ভর্তির তারিখ' : 'Admitted'}</th>
                <th className="px-4 py-3">{isBn ? 'অভিভাবক' : 'Guardian'}</th>
                {(canGenClaim || canEdit || canDelete) && (
                  <th className="px-4 py-3 text-right">{isBn ? 'অ্যাকশন' : 'Actions'}</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-slate-800">
              {!loading && students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center gap-2">
                      <Users className="h-8 w-8 text-muted/60" />
                      <div className="text-sm font-bold">
                        {isBn ? 'কোনো শিক্ষার্থী খুঁজে পাওয়া যায়নি' : 'No matching students found'}
                      </div>
                      <p className="text-xs text-muted">
                        {isBn
                          ? 'আপনার সার্চ বা ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।'
                          : 'Try adjusting your search keywords, class, version, section, or date range.'}
                      </p>
                      {activeFilterCount > 0 && (
                        <button
                          type="button"
                          onClick={resetFilters}
                          className="mt-2 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          {isBn ? 'সব ফিল্টার মুছুন' : 'Clear All Filters'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : loading && students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-xs text-muted">
                    <Loader2 className="mx-auto mb-2 h-6 w-6 animate-spin text-brand-600" />
                    {isBn ? 'শিক্ষার্থী তালিকা লোড হচ্ছে...' : 'Loading student directory...'}
                  </td>
                </tr>
              ) : (
                students.map((st) => {
                  const enr = st.enrollments[0];
                  const g = st.guardians[0]?.guardian;
                  return (
                    <tr key={st.id} className="hover:bg-brand-50/40 dark:hover:bg-brand-950/20 transition">
                      <td className="px-4 py-3 font-mono text-xs font-bold whitespace-nowrap">
                        <div>{st.studentCode}</div>
                        {enr?.rollNumber != null && (
                          <div className="text-[10px] font-semibold text-muted">
                            {isBn ? `রোল #${enr.rollNumber}` : `Roll #${enr.rollNumber}`}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar src={st.photoUrl} name={st.nameEn} size="sm" />
                          <div className="min-w-0">
                            <div className="truncate font-bold">{isBn ? st.nameBn : st.nameEn}</div>
                            <div className="truncate text-[11px] text-muted">{isBn ? st.nameEn : st.nameBn}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {enr ? (
                          <div>
                            <div className="font-semibold">
                              {isBn ? enr.classLevel.nameBn : enr.classLevel.nameEn} ({enr.section.name})
                            </div>
                            <span className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              enr.version.code === 'ENGLISH'
                                ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                                : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            }`}>
                              {enr.version.code}
                            </span>
                          </div>
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3 text-xs font-medium whitespace-nowrap text-muted">
                        {fmtDate(st.admissionDate)}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {g ? (
                          <>
                            <div className="font-semibold">{g.fullName}</div>
                            <div className="font-mono text-[11px] text-muted">{g.phone}</div>
                          </>
                        ) : '—'}
                      </td>
                      {(canGenClaim || canEdit || canDelete) && (
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            {canGenClaim && (
                              <button
                                type="button"
                                disabled={busyKey === `claim:${st.id}`}
                                onClick={() => genClaim(st.id)}
                                className="inline-flex items-center gap-1 rounded-lg border surface px-2.5 py-1.5 text-xs font-bold hover:border-brand-500 disabled:opacity-60"
                              >
                                {busyKey === `claim:${st.id}` ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin text-gold-500" />
                                ) : (
                                  <KeyRound className="h-3.5 w-3.5 text-gold-500" />
                                )}
                                {isBn ? 'কোড' : 'Claim'}
                              </button>
                            )}
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() => openEditStudent(st)}
                                className="inline-flex items-center gap-1 rounded-lg border surface px-2 py-1.5 text-xs font-bold hover:border-brand-500"
                                title={isBn ? 'এডিট' : 'Edit'}
                              >
                                <Pencil className="h-3.5 w-3.5" />
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                disabled={busyKey === `del:${st.id}`}
                                onClick={() => archiveStudent(st)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-60 dark:hover:bg-rose-950/30"
                                title={isBn ? 'আর্কাইভ' : 'Archive'}
                              >
                                {busyKey === `del:${st.id}` ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="h-3.5 w-3.5" />
                                )}
                              </button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer (15 per page, preserves all search & filters!) */}
        {total > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t px-4 py-3.5 sm:flex-row dark:border-slate-800">
            <div className="text-xs font-medium text-muted">
              {isBn
                ? `মোট ${total} জন শিক্ষার্থীর মধ্যে ${rangeStart}–${rangeEnd} দেখানো হচ্ছে (প্রতি পেজে ${PAGE_LIMIT} জন)`
                : `Showing ${rangeStart}–${rangeEnd} of ${total} students (${PAGE_LIMIT} per page)`}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border surface px-2.5 py-1.5 text-xs font-bold hover:border-brand-500 disabled:cursor-not-allowed disabled:opacity-45 transition"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                {isBn ? 'আগের' : 'Prev'}
              </button>

              {getPageNumbers(page, totalPages).map((item, idx) =>
                item === 'ellipsis' ? (
                  <span key={`e-${idx}`} className="px-1.5 text-xs text-muted">…</span>
                ) : (
                  <button
                    key={item}
                    type="button"
                    disabled={loading}
                    onClick={() => setPage(item)}
                    className={`min-w-[32px] rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                      page === item
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'border surface hover:border-brand-500'
                    }`}
                  >
                    {item}
                  </button>
                ),
              )}

              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border surface px-2.5 py-1.5 text-xs font-bold hover:border-brand-500 disabled:cursor-not-allowed disabled:opacity-45 transition"
              >
                {isBn ? 'পরের' : 'Next'}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Admit New Student Modal */}
      {admitOpen && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submitAdmit} className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="text-lg font-extrabold">{isBn ? 'নতুন শিক্ষার্থী ভর্তি' : 'Admit New Student'}</h2><button type="button" onClick={() => { setError(''); setAdmitOpen(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিক্ষার্থীর নাম (ইংরেজি) *' : 'Student Name (English) *'}</label>
                <input required placeholder="e.g. Ayaan Rahman" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিক্ষার্থীর নাম (বাংলা) *' : 'Student Name (বাংলা) *'}</label>
                <input required placeholder="যেমন: আয়ান রহমান" value={form.nameBn} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'লিঙ্গ *' : 'Gender *'}</label>
                <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                  <option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'জন্ম তারিখ *' : 'Date of Birth *'}</label>
                <input type="date" required value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? '১৭ ডিজিটের BRN (ঐচ্ছিক)' : '17-digit Birth Reg. No. (optional)'}</label>
                <input placeholder="202026XXXXXXXXXXX" maxLength={17} value={form.brn} onChange={(e) => setForm({ ...form, brn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শ্রেণি ও সেকশন *' : 'Class & Section *'}</label>
                <select value={form.sectionId} onChange={(e) => setForm({ ...form, sectionId: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                  {sections.map((s) => <option key={s.id} value={s.id}>{s.classLevel.nameEn} - {s.name} ({s.version.nameEn})</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'রোল নম্বর' : 'Roll Number'}</label>
                <input type="number" placeholder="1" value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: Number(e.target.value) })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}</label>
                <input placeholder="e.g. O+" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="border-t pt-3 dark:border-slate-800">
              <div className="mb-2 text-xs font-bold uppercase text-muted">{isBn ? 'প্রাথমিক অভিভাবকের তথ্য' : 'Primary Guardian Info'}</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'অভিভাবকের নাম *' : 'Guardian Full Name *'}</label>
                  <input required placeholder="e.g. Md. Karim Rahman" value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'অভিভাবকের মোবাইল *' : 'Guardian Phone *'}</label>
                  <input required placeholder="01XXXXXXXXX" value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
                </div>
              </div>
            </div>
            <button type="submit" disabled={admitting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {admitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {admitting ? (isBn ? 'ভর্তি হচ্ছে...' : 'Admitting...') : (isBn ? 'ভর্তি সম্পন্ন ও Claim Code তৈরি করুন' : 'Complete Admission & Generate Claim Code')}
            </button>
          </form>
        </div>
      )}

      {/* Edit Student Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submitEditStudent} className="max-h-[92vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">{isBn ? 'শিক্ষার্থীর তথ্য সম্পাদনা' : 'Edit Student Profile'}</h2>
              <button type="button" onClick={() => setEditTarget(null)}><X className="h-5 w-5" /></button>
            </div>
            {editError && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{editError}</div>}
            <div className="flex items-center gap-4 rounded-2xl border surface-muted p-3">
              <Avatar src={editTarget.photoUrl} name={editTarget.nameEn} size="lg" />
              <div className="space-y-1">
                <div className="text-xs font-bold">{isBn ? 'পাসপোর্ট সাইজ ছবি (ID Card)' : 'Student Passport Photo (ID Card)'}</div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700">
                  {photoUploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
                  {photoUploading ? (isBn ? 'আপলোড হচ্ছে...' : 'Uploading...') : (isBn ? 'ছবি আপলোড করুন' : 'Upload Photo')}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={photoUploading}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      setPhotoUploading(true);
                      setEditError('');
                      try {
                        const fd = new FormData();
                        fd.append('file', file);
                        const res = await apiUpload<{ photoUrl: string }>(`/profile/students/${editTarget.id}/photo`, fd);
                        setEditTarget({ ...editTarget, photoUrl: res.photoUrl });
                        await load();
                      } catch (err) {
                        setEditError(err instanceof Error ? err.message : 'Photo upload failed');
                      } finally {
                        setPhotoUploading(false);
                      }
                    }}
                  />
                </label>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'নাম (ইংরেজি) *' : 'Student Name (English) *'}</label>
                <input required value={editForm.nameEn} onChange={(e) => setEditForm({ ...editForm, nameEn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'নাম (বাংলা) *' : 'Student Name (বাংলা) *'}</label>
                <input required value={editForm.nameBn} onChange={(e) => setEditForm({ ...editForm, nameBn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'লিঙ্গ *' : 'Gender *'}</label>
                <select value={editForm.gender} onChange={(e) => setEditForm({ ...editForm, gender: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                  <option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'জন্ম তারিখ' : 'Date of Birth'}</label>
                <input type="date" value={editForm.dateOfBirth} onChange={(e) => setEditForm({ ...editForm, dateOfBirth: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? '১৭ ডিজিটের BRN' : '17-digit BRN'}</label>
                <input maxLength={17} placeholder="202026XXXXXXXXXXX" value={editForm.brn} onChange={(e) => setEditForm({ ...editForm, brn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}</label>
                <input placeholder="e.g. O+" value={editForm.bloodGroup} onChange={(e) => setEditForm({ ...editForm, bloodGroup: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বর্তমান ঠিকানা' : 'Present Address'}</label>
                <input placeholder={isBn ? 'যেমন: উত্তরা, ঢাকা' : 'e.g. Uttara, Dhaka'} value={editForm.presentAddress} onChange={(e) => setEditForm({ ...editForm, presentAddress: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
            </div>
            <button type="submit" disabled={savingEdit} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {savingEdit && <Loader2 className="h-4 w-4 animate-spin" />}
              {savingEdit ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (isBn ? 'পরিবর্তন সংরক্ষণ করুন' : 'Save Student Changes')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export default function StudentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
        </div>
      }
    >
      <StudentsPageContent locale={locale} />
    </Suspense>
  );
}
