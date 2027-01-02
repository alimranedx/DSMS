'use client';

import { useEffect, useState, use } from 'react';
import { Check, Loader2, Save, Sparkles } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

const LEVELS = ['EXCELLENT', 'VERY_GOOD', 'GOOD', 'NEEDS_PRACTICE'] as const;
const FIELDS = ['handwriting', 'rhymes', 'speaking', 'manners', 'hygiene', 'art', 'participation'] as const;

const FIELD_LABELS: Record<(typeof FIELDS)[number], { en: string; bn: string }> = {
  handwriting: { en: 'Handwriting', bn: 'হাতের লেখা' },
  rhymes: { en: 'Rhymes', bn: 'ছড়া ও আবৃত্তি' },
  speaking: { en: 'Speaking', bn: 'কথা বলার দক্ষতা' },
  manners: { en: 'Manners', bn: 'আচরণ ও শিষ্টাচার' },
  hygiene: { en: 'Hygiene', bn: 'পরিচ্ছন্নতা' },
  art: { en: 'Art & Craft', bn: 'ছবি আঁকা ও আর্ট' },
  participation: { en: 'Participation', bn: 'ক্লাসে অংশগ্রহণ' },
};

const LEVEL_LABELS: Record<(typeof LEVELS)[number], { en: string; bn: string }> = {
  EXCELLENT: { en: 'Excellent', bn: 'চমৎকার' },
  VERY_GOOD: { en: 'Very Good', bn: 'খুব ভালো' },
  GOOD: { en: 'Good', bn: 'ভালো' },
  NEEDS_PRACTICE: { en: 'Needs Practice', bn: 'আরও অনুশীলন প্রয়োজন' },
};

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

  const [exams, setExams] = useState<Array<{ id: string; nameEn: string; nameBn?: string }>>([]);
  const [sections, setSections] = useState<Array<{ id: string; name: string; classLevel: { nameEn: string; nameBn?: string } }>>([]);
  const [examId, setExamId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [rows, setRows] = useState<RubricRow[]>([]);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      apiFetch<typeof exams>('/erp/exams'),
      apiFetch<{ sections: typeof sections }>('/erp/academics'),
    ])
      .then(([e, d]) => {
        setExams(e);
        if (e[0]) setExamId(e[0].id);
        setSections(d.sections);
        if (d.sections[0]) setSectionId(d.sections[0].id);
      })
      .catch((err) => setError(err instanceof Error ? err.message : (isBn ? 'তথ্য লোড করা যায়নি।' : 'Failed to load exams or sections.')));
  }, []);

  useEffect(() => {
    if (!examId || !sectionId) return;
    setError('');
    apiFetch<RubricRow[]>(`/b2/rubrics?examId=${examId}&sectionId=${sectionId}`)
      .then(setRows)
      .catch((err) => {
        setRows([]);
        setError(err instanceof Error ? err.message : (isBn ? 'রুব্রিক তালিকা লোড করা যায়নি।' : 'Failed to load rubrics.'));
      });
  }, [examId, sectionId]);

  const setVal = (sid: string, field: string, value: string) => {
    setRows((p) => p.map((r) => (r.studentId === sid ? { ...r, [field]: value } : r)));
    setSaved(false);
  };

  const save = async () => {
    setError('');
    setSaved(false);
    if (!examId || !sectionId) {
      setError(isBn ? 'পরীক্ষা ও সেকশন নির্বাচন করুন।' : 'Please select an exam and section.');
      return;
    }
    if (rows.length === 0) {
      setError(isBn ? 'এই সেকশনে কোনো শিক্ষার্থী পাওয়া যায়নি।' : 'No students found in this section.');
      return;
    }
    setSaving(true);
    try {
      await apiFetch('/b2/rubrics/bulk', {
        method: 'POST',
        body: JSON.stringify({ examId, sectionId, items: rows }),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : (isBn ? 'রুব্রিক সেভ করা যায়নি।' : 'Failed to save rubrics.'));
    } finally {
      setSaving(false);
    }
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
        <button type="button" onClick={save} disabled={saving || rows.length === 0} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving ? (isBn ? 'সেভ হচ্ছে...' : 'Saving...') : (isBn ? 'রুব্রিক সেভ করুন' : 'Save Rubrics')}
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'পরীক্ষা' : 'Examination'}</label>
          <select value={examId} onChange={(e) => setExamId(e.target.value)} className="rounded-xl border surface px-3 py-2 text-xs font-bold">
            {exams.map((e) => <option key={e.id} value={e.id}>{isBn ? (e.nameBn || e.nameEn) : e.nameEn}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শ্রেণি ও সেকশন' : 'Class & Section'}</label>
          <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className="rounded-xl border surface px-3 py-2 text-xs font-bold">
            {sections.map((s) => <option key={s.id} value={s.id}>{isBn ? (s.classLevel.nameBn || s.classLevel.nameEn) : s.classLevel.nameEn} - {s.name}</option>)}
          </select>
        </div>
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
      {saved && <div className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 p-3 text-xs font-bold text-brand-800 dark:border-brand-900 dark:bg-brand-950/40 dark:text-brand-200"><Check className="h-4 w-4" /> {isBn ? 'রুব্রিক সফলভাবে সংরক্ষিত হয়েছে!' : 'Rubrics saved successfully!'}</div>}

      <div className="space-y-4">
        {rows.length === 0 ? (
          <div className="rounded-2xl border surface p-8 text-center text-xs text-muted">
            {isBn ? 'এই সেকশনে কোনো সক্রিয় শিক্ষার্থী নেই।' : 'No active students found in this section.'}
          </div>
        ) : rows.map((r) => (
          <div key={r.studentId} className="rounded-2xl border surface p-5 shadow-card">
            <div className="mb-3 font-extrabold">{isBn ? r.nameBn : r.nameEn} <span className="font-mono text-xs text-muted">({r.studentCode})</span></div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {FIELDS.map((f) => (
                <label key={f} className="text-xs font-semibold">
                  {isBn ? FIELD_LABELS[f].bn : FIELD_LABELS[f].en}
                  <select value={r[f]} onChange={(e) => setVal(r.studentId, f, e.target.value)} className="mt-1 w-full rounded-xl border surface px-2.5 py-1.5 text-xs">
                    {LEVELS.map((l) => <option key={l} value={l}>{isBn ? LEVEL_LABELS[l].bn : LEVEL_LABELS[l].en}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <input placeholder={isBn ? 'শিক্ষকের মন্তব্য লিখুন (ঐচ্ছিক)...' : 'Teacher remark (optional)...'} value={r.teacherNote} onChange={(e) => setVal(r.studentId, 'teacherNote', e.target.value)} className="mt-3 w-full rounded-xl border surface px-3 py-2 text-xs" />
          </div>
        ))}
      </div>
    </div>
  );
}
