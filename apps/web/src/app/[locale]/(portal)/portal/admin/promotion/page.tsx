'use client';

import { useEffect, useState, use } from 'react';
import { ArrowRight, Check, GraduationCap, Loader2, Users } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { Avatar } from '@/components/avatar';

export default function PromotionWizardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [years, setYears] = useState<Array<{ id: string; name: string }>>([]);
  const [sections, setSections] = useState<Array<{ id: string; name: string; classLevel: { nameEn: string; nameBn?: string }; version: { nameEn: string; nameBn?: string } }>>([]);
  const [students, setStudents] = useState<Array<{
    id: string;
    studentCode: string;
    nameEn: string;
    nameBn: string;
    photoUrl?: string | null;
    enrollments?: Array<{ rollNumber: number | null; classLevel: { nameEn: string; nameBn: string }; section: { name: string } }>;
  }>>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [targetYearId, setTargetYearId] = useState('');
  const [targetSectionId, setTargetSectionId] = useState('');
  const [action, setAction] = useState<'PROMOTED' | 'REPEATED'>('PROMOTED');
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadAll = () => {
    Promise.all([
      apiFetch<{ years: typeof years; sections: typeof sections }>('/erp/academics'),
      apiFetch<typeof students>('/erp/students'),
    ])
      .then(([d, st]) => {
        setYears(d.years);
        setSections(d.sections);
        if (d.years[0]) setTargetYearId((p) => p || d.years[0].id);
        if (d.sections[0]) setTargetSectionId((p) => p || d.sections[0].id);
        setStudents(st);
      })
      .catch((err) => setError(err instanceof Error ? err.message : (isBn ? 'তথ্য লোড করা যায়নি।' : 'Failed to load data.')));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const runPromotion = async () => {
    setError('');
    setMsg('');
    if (selected.size === 0) {
      setError(isBn ? 'অন্তত একজন শিক্ষার্থী নির্বাচন করুন।' : 'Please select at least one student.');
      return;
    }
    if (!targetYearId || !targetSectionId) {
      setError(isBn ? 'লক্ষ্য শিক্ষাবর্ষ ও সেকশন নির্বাচন করুন।' : 'Please select target year and section.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ processed: number; action: string }>('/b2/students/promote-bulk', {
        method: 'POST',
        body: JSON.stringify({
          targetYearId,
          targetSectionId,
          action,
          studentIds: Array.from(selected),
          startRollNumber: 1,
        }),
      });
      setMsg(
        isBn
          ? `${res.processed} জন শিক্ষার্থীকে সফলভাবে ${res.action === 'PROMOTED' ? 'প্রমোট' : 'পুনরায় ভর্তি'} করা হয়েছে।`
          : `${res.processed} student(s) marked ${res.action} and enrolled cleanly!`,
      );
      setSelected(new Set());
      loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : (isBn ? 'প্রমোশন ব্যর্থ হয়েছে।' : 'Promotion failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <GraduationCap className="h-6 w-6 text-brand-600" />
          {isBn ? 'বার্ষিক প্রমোশন উইজার্ড' : 'Annual Student Promotion Wizard'}
        </h1>
        <p className="text-xs text-muted sm:text-sm">
          {isBn ? 'পূর্ববর্তী বছরের সব ইতিহাস সংরক্ষণ রেখে শিক্ষার্থীদের পরবর্তী শ্রেণিতে প্রমোট করুন।' : 'Promote or hold back students while preserving full prior-year enrollment history.'}
        </p>
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
      {msg && <div className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 p-3 text-xs font-bold text-brand-800 dark:border-brand-900 dark:bg-brand-950/40 dark:text-brand-200"><Check className="h-4 w-4" /> {msg}</div>}

      <div className="grid gap-3 rounded-2xl border surface p-5 shadow-card sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-2">
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'লক্ষ্য শিক্ষাবর্ষ' : 'Target Year'}</label>
          <select value={targetYearId} onChange={(e) => setTargetYearId(e.target.value)} className="w-full rounded-xl border surface px-3 py-2 text-xs font-bold sm:text-sm">
            {years.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
          </select>
        </div>
        <div className="lg:col-span-4">
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'নতুন শ্রেণি ও সেকশন' : 'Target Class & Section'}</label>
          <select value={targetSectionId} onChange={(e) => setTargetSectionId(e.target.value)} className="w-full rounded-xl border surface px-3 py-2 text-xs font-bold sm:text-sm">
            {sections.map((s) => <option key={s.id} value={s.id}>{s.classLevel.nameEn} - {s.name} ({s.version.nameEn})</option>)}
          </select>
        </div>
        <div className="lg:col-span-3">
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'অবস্থা / অ্যাকশন' : 'Action'}</label>
          <select value={action} onChange={(e) => setAction(e.target.value as 'PROMOTED' | 'REPEATED')} className="w-full rounded-xl border surface px-3 py-2 text-xs font-bold sm:text-sm">
            <option value="PROMOTED">{isBn ? 'প্রমোট (পরবর্তী শ্রেণি)' : 'Promote to Next Class'}</option>
            <option value="REPEATED">{isBn ? 'পুনরায় একই শ্রেণি' : 'Repeat Same Class'}</option>
          </select>
        </div>
        <div className="lg:col-span-3">
          <button
            type="button"
            onClick={runPromotion}
            disabled={selected.size === 0 || submitting}
            className="inline-flex h-[38px] w-full items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none dark:disabled:bg-slate-800 dark:disabled:text-slate-400"
          >
            {submitting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                {isBn ? 'প্রমোট হচ্ছে...' : 'Promoting...'}
              </>
            ) : (
              <>
                {isBn ? `প্রমোট করুন (${selected.size})` : `Promote (${selected.size})`} <ArrowRight className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-muted">
          <Users className="h-4 w-4 text-brand-600" />
          {isBn
            ? `মোট ${students.length} জন · নির্বাচিত ${selected.size} জন`
            : `${selected.size} of ${students.length} students selected`}
        </div>
        <button
          type="button"
          onClick={() =>
            setSelected(
              selected.size === students.length ? new Set() : new Set(students.map((s) => s.id)),
            )
          }
          className="rounded-xl border surface px-3 py-1.5 text-xs font-bold hover:border-brand-500"
        >
          {selected.size === students.length
            ? (isBn ? 'সব বাতিল করুন' : 'Clear All')
            : (isBn ? 'সব নির্বাচন করুন' : 'Select All')}
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {students.map((st) => {
          const on = selected.has(st.id);
          const enr = st.enrollments?.[0];
          return (
            <label
              key={st.id}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 shadow-card transition ${
                on ? 'border-brand-500 bg-brand-50/70 ring-1 ring-brand-500/30 dark:bg-brand-950/40' : 'surface hover:border-brand-300'
              }`}
            >
              <input
                type="checkbox"
                checked={on}
                onChange={() =>
                  setSelected((p) => {
                    const n = new Set(p);
                    if (n.has(st.id)) n.delete(st.id);
                    else n.add(st.id);
                    return n;
                  })
                }
                className="h-4 w-4 shrink-0 accent-brand-600"
              />
              <Avatar src={st.photoUrl} name={st.nameEn} size="sm" />
              <div className="min-w-0">
                <div className="truncate text-sm font-bold">{isBn ? st.nameBn : st.nameEn}</div>
                <div className="truncate font-mono text-[11px] text-muted">
                  {st.studentCode}
                  {enr ? ` · ${isBn ? enr.classLevel.nameBn : enr.classLevel.nameEn} (${enr.section.name})` : ''}
                </div>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}
