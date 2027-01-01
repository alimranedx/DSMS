'use client';

import { useEffect, useState, use } from 'react';
import { CalendarCheck, Check, Save } from 'lucide-react';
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
  version: { nameEn: string };
}

export default function AttendancePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [sections, setSections] = useState<SectionOpt[]>([]);
  const [sectionId, setSectionId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [rows, setRows] = useState<SheetRow[]>([]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const STATUS_LABEL: Record<Status, string> = {
    PRESENT: isBn ? 'উপস্থিত' : 'PRESENT',
    ABSENT: isBn ? 'অনুপস্থিত' : 'ABSENT',
    LATE: isBn ? 'দেরি' : 'LATE',
    LEAVE: isBn ? 'ছুটি' : 'LEAVE',
  };

  useEffect(() => {
    apiFetch<{ sections: SectionOpt[] }>('/erp/academics')
      .then((d) => {
        setSections(d.sections);
        if (d.sections[0]) setSectionId(d.sections[0].id);
      })
      .catch((err) => setError(err instanceof Error ? err.message : (isBn ? 'সেকশন লোড করা যায়নি।' : 'Failed to load sections.')));
  }, []);

  useEffect(() => {
    if (!sectionId || !date) return;
    setError('');
    apiFetch<SheetRow[]>(`/erp/attendance?sectionId=${sectionId}&date=${date}`)
      .then(setRows)
      .catch((err) => {
        setRows([]);
        setError(err instanceof Error ? err.message : (isBn ? 'হাজিরা তালিকা লোড করা যায়নি।' : 'Failed to load attendance sheet.'));
      });
  }, [sectionId, date]);

  const setStatus = (studentId: string, status: Status) => {
    setRows((p) => p.map((r) => (r.studentId === studentId ? { ...r, status } : r)));
    setSaved(false);
  };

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
      setTimeout(() => setSaved(false), 2500);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <CalendarCheck className="h-6 w-6 text-brand-600" />
            {isBn ? 'দৈনিক হাজিরা' : 'Daily Attendance Roll Call'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn ? 'এক ট্যাপে উপস্থিতি, অনুপস্থিতি, দেরি বা ছুটি সংরক্ষণ করুন।' : 'Fast one-tap attendance roll call by section and date.'}
          </p>
        </div>
        <button type="button" onClick={save} disabled={saving || rows.length === 0} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-50">
          <Save className="h-4 w-4" /> {isBn ? 'হাজিরা সেভ করুন' : 'Save Attendance'}
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শ্রেণি ও সেকশন' : 'Class & Section'}</label>
          <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className="rounded-xl border surface px-3.5 py-2 text-sm font-semibold">
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {isBn ? s.classLevel.nameBn : s.classLevel.nameEn} - {s.name} ({s.version.nameEn})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'হাজিরার তারিখ' : 'Attendance Date'}</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-xl border surface px-3.5 py-2 text-sm font-semibold" />
        </div>
        <div className="flex flex-wrap gap-2 pb-1 text-xs font-bold">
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

      <div className="space-y-2.5">
        {rows.map((r) => (
          <div key={r.studentId} className="flex flex-col justify-between gap-3 rounded-2xl border surface p-4 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-bold">
                {r.rollNumber ? `#${r.rollNumber} · ` : ''}
                {isBn ? r.nameBn : r.nameEn}
              </div>
              <div className="font-mono text-[11px] text-muted">{r.studentCode}</div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['PRESENT', 'ABSENT', 'LATE', 'LEAVE'] as Status[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatus(r.studentId, st)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    r.status === st
                      ? st === 'PRESENT'
                        ? 'bg-brand-600 text-white'
                        : st === 'ABSENT'
                          ? 'bg-rose-600 text-white'
                          : st === 'LATE'
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-sky-600 text-white'
                      : 'border surface-muted text-muted'
                  }`}
                >
                  {STATUS_LABEL[st]}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
