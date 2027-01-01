'use client';

import { useEffect, useState, use } from 'react';
import { Check, Save, Sparkles } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

const LEVELS = ['EXCELLENT', 'VERY_GOOD', 'GOOD', 'NEEDS_PRACTICE'] as const;
const FIELDS = ['handwriting', 'rhymes', 'speaking', 'manners', 'hygiene', 'art', 'participation'] as const;

interface RubricRow {
  studentId: string;
  studentCode: string;
  nameEn: string;
  nameBn: string;
  handwriting: string;
  rhymes: string;
  speaking: string;
  manners: string;
  hygiene: string;
  art: string;
  participation: string;
  teacherNote: string;
}

export default function KgRubricsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [exams, setExams] = useState<Array<{ id: string; nameEn: string }>>([]);
  const [sections, setSections] = useState<Array<{ id: string; name: string; classLevel: { nameEn: string } }>>([]);
  const [examId, setExamId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [rows, setRows] = useState<RubricRow[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    apiFetch<typeof exams>('/erp/exams').then((e) => { setExams(e); if (e[0]) setExamId(e[0].id); });
    apiFetch<{ sections: typeof sections }>('/erp/academics').then((d) => { setSections(d.sections); if (d.sections[0]) setSectionId(d.sections[0].id); });
  }, []);

  useEffect(() => {
    if (!examId || !sectionId) return;
    apiFetch<RubricRow[]>(`/b2/rubrics?examId=${examId}&sectionId=${sectionId}`).then(setRows).catch(() => setRows([]));
  }, [examId, sectionId]);

  const setVal = (sid: string, field: string, value: string) => {
    setRows((p) => p.map((r) => (r.studentId === sid ? { ...r, [field]: value } : r)));
    setSaved(false);
  };

  const save = async () => {
    await apiFetch('/b2/rubrics/bulk', {
      method: 'POST',
      body: JSON.stringify({ examId, sectionId, items: rows }),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Sparkles className="h-6 w-6 text-gold-500" />
            {isBn ? 'প্লে–কেজি রুব্রিক মূল্যায়ন' : 'Play–KG Competency Rubrics'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn ? 'হাতের লেখা, ছড়া, কথা বলা, আচরণ, পরিচ্ছন্নতা, আর্ট ও অংশগ্রহণ মূল্যায়ন।' : 'Descriptive early-years assessment across 7 developmental traits.'}
          </p>
        </div>
        <button type="button" onClick={save} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white">
          <Save className="h-4 w-4" /> Save Rubrics
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'পরীক্ষা' : 'Examination'}</label>
          <select value={examId} onChange={(e) => setExamId(e.target.value)} className="rounded-xl border surface px-3 py-2 text-xs font-bold">
            {exams.map((e) => <option key={e.id} value={e.id}>{e.nameEn}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শ্রেণি ও সেকশন' : 'Class & Section'}</label>
          <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className="rounded-xl border surface px-3 py-2 text-xs font-bold">
            {sections.map((s) => <option key={s.id} value={s.id}>{s.classLevel.nameEn} - {s.name}</option>)}
          </select>
        </div>
      </div>

      {saved && <div className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 p-3 text-xs font-bold text-brand-800"><Check className="h-4 w-4" /> Rubrics saved!</div>}

      <div className="space-y-4">
        {rows.map((r) => (
          <div key={r.studentId} className="rounded-2xl border surface p-5 shadow-card">
            <div className="mb-3 font-extrabold">{isBn ? r.nameBn : r.nameEn} <span className="font-mono text-xs text-muted">({r.studentCode})</span></div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {FIELDS.map((f) => (
                <label key={f} className="text-xs font-semibold capitalize">
                  {f}
                  <select value={r[f]} onChange={(e) => setVal(r.studentId, f, e.target.value)} className="mt-1 w-full rounded-xl border surface px-2.5 py-1.5 text-xs">
                    {LEVELS.map((l) => <option key={l} value={l}>{l.replace(/_/g, ' ')}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <input placeholder="Teacher remark..." value={r.teacherNote} onChange={(e) => setVal(r.studentId, 'teacherNote', e.target.value)} className="mt-3 w-full rounded-xl border surface px-3 py-2 text-xs" />
          </div>
        ))}
      </div>
    </div>
  );
}
