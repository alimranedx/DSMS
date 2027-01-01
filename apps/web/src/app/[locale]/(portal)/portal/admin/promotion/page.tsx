'use client';

import { useEffect, useState, use } from 'react';
import { ArrowRight, Check, GraduationCap } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

export default function PromotionWizardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [years, setYears] = useState<Array<{ id: string; name: string }>>([]);
  const [sections, setSections] = useState<Array<{ id: string; name: string; classLevel: { nameEn: string }; version: { nameEn: string } }>>([]);
  const [students, setStudents] = useState<Array<{ id: string; studentCode: string; nameEn: string; nameBn: string }>>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [targetYearId, setTargetYearId] = useState('');
  const [targetSectionId, setTargetSectionId] = useState('');
  const [action, setAction] = useState<'PROMOTED' | 'REPEATED'>('PROMOTED');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    apiFetch<{ years: typeof years; sections: typeof sections }>('/erp/academics').then((d) => {
      setYears(d.years);
      setSections(d.sections);
      if (d.years[0]) setTargetYearId(d.years[0].id);
      if (d.sections[0]) setTargetSectionId(d.sections[0].id);
    });
    apiFetch<typeof students>('/erp/students').then(setStudents);
  }, []);

  const runPromotion = async () => {
    if (selected.size === 0) return;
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
    setMsg(`${res.processed} student(s) marked ${res.action} and enrolled cleanly!`);
    setSelected(new Set());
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

      {msg && <div className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 p-3 text-xs font-bold text-brand-800"><Check className="h-4 w-4" /> {msg}</div>}

      <div className="grid gap-3 rounded-2xl border surface p-5 sm:grid-cols-4 sm:items-end">
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'লক্ষ্য শিক্ষাবর্ষ' : 'Target Year'}</label>
          <select value={targetYearId} onChange={(e) => setTargetYearId(e.target.value)} className="w-full rounded-xl border surface px-3 py-2 text-xs font-bold">
            {years.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'নতুন শ্রেণি ও সেকশন' : 'Target Class & Section'}</label>
          <select value={targetSectionId} onChange={(e) => setTargetSectionId(e.target.value)} className="w-full rounded-xl border surface px-3 py-2 text-xs font-bold">
            {sections.map((s) => <option key={s.id} value={s.id}>{s.classLevel.nameEn} - {s.name} ({s.version.nameEn})</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'অবস্থা / অ্যাকশন' : 'Action'}</label>
          <select value={action} onChange={(e) => setAction(e.target.value as 'PROMOTED' | 'REPEATED')} className="w-full rounded-xl border surface px-3 py-2 text-xs font-bold">
            <option value="PROMOTED">PROMOTED</option><option value="REPEATED">REPEATED</option>
          </select>
        </div>
        <button type="button" onClick={runPromotion} disabled={selected.size === 0} className="inline-flex h-[34px] items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-40">
          Promote ({selected.size}) <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {students.map((st) => {
          const on = selected.has(st.id);
          return (
            <label key={st.id} className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition ${on ? 'border-brand-500 bg-brand-50/60 dark:bg-brand-950/30' : 'surface'}`}>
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
                className="h-4 w-4 accent-brand-600"
              />
              <div>
                <div className="text-sm font-bold">{isBn ? st.nameBn : st.nameEn}</div>
                <div className="font-mono text-[11px] text-muted">{st.studentCode}</div>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}
