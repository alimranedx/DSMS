'use client';

import { useEffect, useState, use } from 'react';
import { BookOpen, Plus, X } from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface AcademicsData {
  years: Array<{ id: string; year: number; name: string; isCurrent: boolean }>;
  versions: Array<{ id: string; code: string; nameEn: string; nameBn: string }>;
  shifts: Array<{ id: string; code: string; nameEn: string; nameBn: string; startTime: string; endTime: string }>;
  classes: Array<{ id: string; code: string; nameEn: string; nameBn: string; isEarlyYears: boolean }>;
  sections: Array<{
    id: string;
    name: string;
    capacity: number;
    roomNumber: string | null;
    version: { nameEn: string; nameBn: string };
    shift: { nameEn: string; nameBn: string };
    classLevel: { nameEn: string; nameBn: string };
    _count: { enrollments: number };
  }>;
  subjects: Array<{ id: string; code: string; nameEn: string; nameBn: string; religion: string | null }>;
}

export default function AcademicsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.ACADEMIC_STRUCTURE_MANAGE);

  const [data, setData] = useState<AcademicsData | null>(null);
  const [secModal, setSecModal] = useState(false);
  const [subjModal, setSubjModal] = useState(false);
  const [secForm, setSecForm] = useState({ versionId: '', shiftId: '', classLevelId: '', name: '', capacity: 35, roomNumber: '' });
  const [subjForm, setSubjForm] = useState({ code: '', nameEn: '', nameBn: '', religion: '' });
  const [error, setError] = useState('');

  const load = () => {
    apiFetch<AcademicsData>('/erp/academics')
      .then((d) => {
        setData(d);
        setSecForm((p) => ({
          ...p,
          versionId: p.versionId || d.versions[0]?.id || '',
          shiftId: p.shiftId || d.shifts[0]?.id || '',
          classLevelId: p.classLevelId || d.classes[0]?.id || '',
        }));
      })
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'));
  };

  useEffect(() => {
    load();
  }, []);

  const submitSection = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/erp/sections', { method: 'POST', body: JSON.stringify(secForm) });
      setSecModal(false);
      setSecForm((p) => ({ ...p, name: '', roomNumber: '' }));
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create section');
    }
  };

  const submitSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/erp/subjects', { method: 'POST', body: JSON.stringify(subjForm) });
      setSubjModal(false);
      setSubjForm({ code: '', nameEn: '', nameBn: '', religion: '' });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create subject');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <BookOpen className="h-6 w-6 text-brand-600" />
            {isBn ? 'একাডেমিক সেটআপ' : 'Academics Setup'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn ? 'ভার্সন, শিফট, শ্রেণি, সেকশন ও বিষয় পরিচালনা।' : 'Versions, shifts, Play–Class 5 levels, sections & subjects.'}
          </p>
        </div>
        {canManage && (
          <div className="flex gap-2">
            <button type="button" onClick={() => { setError(''); setSecModal(true); }} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
              <Plus className="h-4 w-4" /> {isBn ? 'নতুন সেকশন' : 'Add Section'}
            </button>
            <button type="button" onClick={() => { setError(''); setSubjModal(true); }} className="inline-flex items-center gap-1.5 rounded-xl border surface px-4 py-2 text-xs font-bold hover:border-brand-500">
              <Plus className="h-4 w-4" /> {isBn ? 'নতুন বিষয়' : 'Add Subject'}
            </button>
          </div>
        )}
      </div>

      {!secModal && !subjModal && error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}

      {/* Sections Table */}
      <div className="rounded-2xl border surface p-5 shadow-card">
        <h2 className="mb-3 text-base font-extrabold">{isBn ? 'সক্রিয় সেকশনসমূহ' : 'Sections'}</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="surface-muted text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-3 py-2.5">{isBn ? 'শ্রেণি' : 'Class'}</th>
                <th className="px-3 py-2.5">{isBn ? 'সেকশন' : 'Section'}</th>
                <th className="px-3 py-2.5">{isBn ? 'ভার্সন' : 'Version'}</th>
                <th className="px-3 py-2.5">{isBn ? 'শিফট' : 'Shift'}</th>
                <th className="px-3 py-2.5">{isBn ? 'রুম' : 'Room'}</th>
                <th className="px-3 py-2.5 text-right">{isBn ? 'শিক্ষার্থী / আসন' : 'Students / Cap'}</th>
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-slate-800">
              {data?.sections.map((s) => (
                <tr key={s.id}>
                  <td className="px-3 py-2.5 font-bold">{isBn ? s.classLevel.nameBn : s.classLevel.nameEn}</td>
                  <td className="px-3 py-2.5 font-semibold">{s.name}</td>
                  <td className="px-3 py-2.5">{isBn ? s.version.nameBn : s.version.nameEn}</td>
                  <td className="px-3 py-2.5">{isBn ? s.shift.nameBn : s.shift.nameEn}</td>
                  <td className="px-3 py-2.5">{s.roomNumber || '—'}</td>
                  <td className="px-3 py-2.5 text-right font-bold">{s._count.enrollments} / {s.capacity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="rounded-2xl border surface p-5 shadow-card">
        <h2 className="mb-3 text-base font-extrabold">{isBn ? 'বিষয় তালিকা' : 'Subjects Catalog'}</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data?.subjects.map((sub) => (
            <div key={sub.id} className="rounded-xl border surface-muted p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-brand-700 dark:text-brand-300">{sub.code}</span>
                {sub.religion && <span className="rounded-full bg-gold-400/20 px-2 py-0.5 text-[10px] font-bold">{sub.religion}</span>}
              </div>
              <div className="mt-1 font-bold">{isBn ? sub.nameBn : sub.nameEn}</div>
              <div className="text-xs text-muted">{isBn ? sub.nameEn : sub.nameBn}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Section Modal */}
      {secModal && data && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submitSection} className="max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h3 className="font-extrabold">{isBn ? 'নতুন সেকশন যোগ করুন' : 'Add Section'}</h3><button type="button" onClick={() => { setError(''); setSecModal(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'ভার্সন *' : 'Academic Version *'}</label>
              <select value={secForm.versionId} onChange={(e) => setSecForm({ ...secForm, versionId: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                {data.versions.map((v) => <option key={v.id} value={v.id}>{isBn ? v.nameBn : v.nameEn}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিফট *' : 'Shift *'}</label>
              <select value={secForm.shiftId} onChange={(e) => setSecForm({ ...secForm, shiftId: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                {data.shifts.map((s) => <option key={s.id} value={s.id}>{isBn ? s.nameBn : s.nameEn}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শ্রেণি *' : 'Class Level *'}</label>
              <select value={secForm.classLevelId} onChange={(e) => setSecForm({ ...secForm, classLevelId: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                {data.classes.map((c) => <option key={c.id} value={c.id}>{isBn ? c.nameBn : c.nameEn}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'সেকশনের নাম *' : 'Section Name *'}</label>
              <input required placeholder="e.g. Tulip, Shapla, A" value={secForm.name} onChange={(e) => setSecForm({ ...secForm, name: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'আসন সংখ্যা *' : 'Capacity *'}</label>
                <input type="number" min={5} placeholder="35" value={secForm.capacity} onChange={(e) => setSecForm({ ...secForm, capacity: Number(e.target.value) })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'রুম নম্বর' : 'Room Number'}</label>
                <input placeholder="e.g. 102" value={secForm.roomNumber} onChange={(e) => setSecForm({ ...secForm, roomNumber: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
            </div>
            <button type="submit" className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white">{isBn ? 'সেকশন তৈরি করুন' : 'Create Section'}</button>
          </form>
        </div>
      )}

      {/* Add Subject Modal */}
      {subjModal && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submitSubject} className="max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h3 className="font-extrabold">{isBn ? 'নতুন বিষয় যোগ করুন' : 'Add Subject'}</h3><button type="button" onClick={() => { setError(''); setSubjModal(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বিষয়ের কোড *' : 'Subject Code *'}</label>
              <input required placeholder="e.g. BGS" value={subjForm.code} onChange={(e) => setSubjForm({ ...subjForm, code: e.target.value.toUpperCase() })} className="w-full rounded-xl border surface px-3 py-2 text-sm font-mono uppercase" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'নাম (ইংরেজি) *' : 'Subject Name (English) *'}</label>
              <input required placeholder="e.g. Bangladesh & Global Studies" value={subjForm.nameEn} onChange={(e) => setSubjForm({ ...subjForm, nameEn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'নাম (বাংলা) *' : 'Subject Name (বাংলা) *'}</label>
              <input required placeholder="যেমন: বাংলাদেশ ও বিশ্বপরিচয়" value={subjForm.nameBn} onChange={(e) => setSubjForm({ ...subjForm, nameBn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'ধর্ম ভিত্তিক বিষয় (ঐচ্ছিক)' : 'Religion Routing (optional)'}</label>
              <input placeholder="e.g. Islam, Hindu" value={subjForm.religion} onChange={(e) => setSubjForm({ ...subjForm, religion: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white">{isBn ? 'বিষয় তৈরি করুন' : 'Create Subject'}</button>
          </form>
        </div>
      )}
    </div>
  );
}
