'use client';

import { useEffect, useMemo, useState, use } from 'react';
import { CalendarCheck, Check, CheckCheck, Loader2, Save, Search } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

type Status = 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE';

interface SheetRow {
  studentId: string;
  studentCode: string;
  nameEn: string;
  nameBn: string;
  rollNumber: number | null;
  status: Status;
  remark: string;
}

interface SectionOpt {
  id: string;
  name: string;
  classLevel: { nameEn: string; nameBn: string };
  version: { nameEn: string; nameBn?: string };
}

export default function AttendancePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [sections, setSections] = useState<SectionOpt[]>([]);
  const [sectionId, setSectionId] = useState('');
  const [date, setDate] = useState(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' }));
  const [rows, setRows] = useState<SheetRow[]>([]);
  const [search, setSearch] = useState('');
  const [loadingSheet, setLoadingSheet] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const STATUS_LABEL: Record<Status, string> = {
    PRESENT: isBn ? 'উপস্থিত' : 'Present',
    ABSENT: isBn ? 'অনুপস্থিত' : 'Absent',
    LATE: isBn ? 'দেরি' : 'Late',
    LEAVE: isBn ? 'ছুটি' : 'Leave',
  };

  useEffect(() => {
    apiFetch<{ sections: SectionOpt[] }>('/erp/academics')
      .then((d) => {
        setSections(d.sections);
        if (d.sections[0]) setSectionId(d.sections[0].id);
      })
      .catch((err) => setError(err instanceof Error ? err.message : (isBn ? 'সেকশন লোড করা যায়নি।' : 'Failed to load sections.')));
  }, [isBn]);

  useEffect(() => {
    if (!sectionId || !date) return;
    setError('');
    setSaved(false);
    setLoadingSheet(true);
    apiFetch<SheetRow[]>(`/erp/attendance?sectionId=${sectionId}&date=${date}`)
      .then(setRows)
      .catch((err) => {
        setRows([]);
        setError(err instanceof Error ? err.message : (isBn ? 'হাজিরা তালিকা লোড করা যায়নি।' : 'Failed to load attendance sheet.'));
      })
      .finally(() => setLoadingSheet(false));
  }, [sectionId, date, isBn]);

  const setStatus = (studentId: string, status: Status) => {
    setRows((p) => p.map((r) => (r.studentId === studentId ? { ...r, status } : r)));
    setSaved(false);
  };

  const setRemark = (studentId: string, remark: string) => {
    setRows((p) => p.map((r) => (r.studentId === studentId ? { ...r, remark } : r)));
    setSaved(false);
  };

  const markAllPresent = () => {
    setRows((p) => p.map((r) => ({ ...r, status: 'PRESENT', remark: '' })));
    setSaved(false);
  };

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter(
      (r) =>
        r.nameEn.toLowerCase().includes(q) ||
        r.nameBn.toLowerCase().includes(q) ||
        r.studentCode.toLowerCase().includes(q) ||
        String(r.rollNumber ?? '').includes(q),
    );
  }, [rows, search]);

  const save = async () => {
    setError('');
    setSaved(false);
    if (!sectionId || !date) {
      setError(isBn ? 'সেকশন ও তারিখ নির্বাচন করুন।' : 'Please select a section and date.');
      return;
    }
    if (rows.length === 0) {
      setError(isBn ? 'এই সেকশনে কোনো সক্রিয় শিক্ষার্থী নেই।' : 'There are no active students in this section.');
      return;
    }
    setSaving(true);
    try {
      await apiFetch('/erp/attendance/bulk', {
        method: 'POST',
        body: JSON.stringify({
          sectionId,
          date,
          items: rows.map((r) => ({ studentId: r.studentId, status: r.status, remark: r.remark })),
        }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : (isBn ? 'হাজিরা সেভ করা যায়নি।' : 'Failed to save attendance.'));
    } finally {
      setSaving(false);
    }
  };

  const counts = rows.reduce(
    (acc, r) => {
      acc[r.status]++;
      return acc;
    },
    { PRESENT: 0, ABSENT: 0, LATE: 0, LEAVE: 0 },
  );
  const attRate = rows.length > 0 ? Math.round(((counts.PRESENT + counts.LATE) / rows.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <CalendarCheck className="h-6 w-6 text-brand-600" />
            {isBn ? 'দৈনিক হাজিরা' : 'Daily Attendance Roll Call'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn
              ? 'এক ট্যাপে সবাইকে উপস্থিত করুন অথবা আলাদাভাবে অনুপস্থিত, দেরি বা ছুটি সংরক্ষণ করুন।'
              : 'Fast one-tap mobile roll call — mark all present, add notes & save instantly.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={markAllPresent}
            disabled={rows.length === 0 || loadingSheet}
            className="inline-flex items-center gap-1.5 rounded-xl border surface px-4 py-2.5 text-xs font-bold hover:border-brand-500 disabled:opacity-50 transition"
          >
            <CheckCheck className="h-4 w-4 text-brand-600" />
            {isBn ? 'সবাইকে উপস্থিত' : 'Mark All Present'}
          </button>
          <button
            type="button"
            onClick={save}
            disabled={saving || rows.length === 0 || loadingSheet}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60 transition"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? (isBn ? 'সেভ হচ্ছে...' : 'Saving...') : (isBn ? 'হাজিরা সেভ করুন' : 'Save Attendance')}
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="rounded-2xl border surface p-4 shadow-card space-y-3">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:items-end">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শ্রেণি ও সেকশন' : 'Class & Section'}</label>
            <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className="w-full rounded-xl border surface px-3 py-2 text-xs font-semibold sm:text-sm">
              {sections.map((s) => (
                <option key={s.id} value={s.id}>
                  {isBn ? s.classLevel.nameBn : s.classLevel.nameEn} - {s.name} ({isBn ? (s.version.nameBn || s.version.nameEn) : s.version.nameEn})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'হাজিরার তারিখ' : 'Attendance Date'}</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-xl border surface px-3 py-2 text-xs font-semibold sm:text-sm" />
          </div>
          <div className="relative lg:col-span-2">
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'রোল বা নাম খুঁজুন' : 'Quick Filter (Roll / Name)'}</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={isBn ? 'যেমন: রোল ৫ বা তাসনিম...' : 'e.g. Roll 5 or Tasnim...'}
                className="w-full rounded-xl border surface py-2 pl-9 pr-3 text-xs sm:text-sm outline-none focus:border-brand-500"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t pt-3 text-xs font-bold dark:border-slate-800">
          <span className="rounded-full bg-brand-600 px-3 py-1 text-white">
            {isBn ? `উপস্থিতির হার: ${attRate}%` : `Rate: ${attRate}%`}
          </span>
          <span className="rounded-full bg-brand-100 px-3 py-1 text-brand-800 dark:bg-brand-950 dark:text-brand-300">{isBn ? `উপস্থিত: ${counts.PRESENT}` : `Present: ${counts.PRESENT}`}</span>
          <span className="rounded-full bg-rose-100 px-3 py-1 text-rose-800 dark:bg-rose-950 dark:text-rose-300">{isBn ? `অনুপস্থিত: ${counts.ABSENT}` : `Absent: ${counts.ABSENT}`}</span>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-800 dark:bg-amber-950 dark:text-amber-300">{isBn ? `দেরি: ${counts.LATE}` : `Late: ${counts.LATE}`}</span>
          <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-800 dark:bg-sky-950 dark:text-sky-300">{isBn ? `ছুটি: ${counts.LEAVE}` : `Leave: ${counts.LEAVE}`}</span>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 p-3 text-xs font-bold text-brand-800 dark:border-brand-900 dark:bg-brand-950/40 dark:text-brand-300">
          <Check className="h-4 w-4" /> {isBn ? 'হাজিরা সফলভাবে সংরক্ষিত হয়েছে!' : 'Attendance saved successfully!'}
        </div>
      )}

      {loadingSheet ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border surface p-10 text-xs text-muted">
          <Loader2 className="mb-2 h-6 w-6 animate-spin text-brand-600" />
          {isBn ? 'তালিকা লোড হচ্ছে...' : 'Loading attendance sheet...'}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredRows.map((r) => (
            <div key={r.studentId} className="rounded-2xl border surface p-4 shadow-card space-y-2.5">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="text-sm font-bold">
                    {r.rollNumber ? `#${r.rollNumber} · ` : ''}
                    {isBn ? r.nameBn : r.nameEn}
                  </div>
                  <div className="font-mono text-[11px] text-muted">{r.studentCode}</div>
                </div>
                <div className="grid grid-cols-4 gap-1.5 sm:flex">
                  {(['PRESENT', 'ABSENT', 'LATE', 'LEAVE'] as Status[]).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatus(r.studentId, st)}
                      className={`min-h-[38px] rounded-xl px-2.5 py-1.5 text-xs font-bold transition sm:px-3.5 ${
                        r.status === st
                          ? st === 'PRESENT'
                            ? 'bg-brand-600 text-white shadow-sm'
                            : st === 'ABSENT'
                              ? 'bg-rose-600 text-white shadow-sm'
                              : st === 'LATE'
                                ? 'bg-amber-500 text-slate-950 shadow-sm'
                                : 'bg-sky-600 text-white shadow-sm'
                          : 'border surface-muted text-muted hover:border-brand-400'
                      }`}
                    >
                      {STATUS_LABEL[st]}
                    </button>
                  ))}
                </div>
              </div>
              {r.status !== 'PRESENT' && (
                <input
                  value={r.remark || ''}
                  onChange={(e) => setRemark(r.studentId, e.target.value)}
                  placeholder={isBn ? 'সংক্ষিপ্ত কারণ লিখুন (ঐচ্ছিক, যেমন: জ্বর / অভিভাবক জানিয়েছেন)' : 'Optional note (e.g. Fever, parent informed)...'}
                  className="w-full rounded-xl border surface-muted px-3 py-1.5 text-xs outline-none focus:border-brand-500"
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
