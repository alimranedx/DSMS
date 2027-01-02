'use client';

import { useEffect, useState, use } from 'react';
import { Loader2, NotebookPen, Pencil, Plus, Trash2, X } from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface HomeworkRow {
  id: string;
  sectionId?: string;
  subjectId?: string | null;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  dueDate: string | null;
  section: { id?: string; name: string; classLevel: { nameEn: string; nameBn: string } };
  subject: { id?: string; nameEn: string; nameBn: string } | null;
  author: { fullName: string } | null;
}

export default function DiaryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.DIARY_HOMEWORK_MANAGE);

  const [items, setItems] = useState<HomeworkRow[]>([]);
  const [sections, setSections] = useState<Array<{ id: string; name: string; classLevel: { nameEn: string } }>>([]);
  const [subjects, setSubjects] = useState<Array<{ id: string; nameEn: string }>>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [pageError, setPageError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState({ sectionId: '', subjectId: '', titleEn: '', titleBn: '', bodyEn: '', bodyBn: '', dueDate: '' });

  const load = () => {
    apiFetch<HomeworkRow[]>('/erp/homework')
      .then(setItems)
      .catch((err) => setPageError(err instanceof Error ? err.message : (isBn ? 'ডায়েরি লোড করা যায়নি।' : 'Failed to load homework.')));
  };

  useEffect(() => {
    load();
    apiFetch<{ sections: typeof sections; subjects: typeof subjects }>('/erp/academics').then((d) => {
      setSections(d.sections);
      setSubjects(d.subjects);
      setForm((p) => ({ ...p, sectionId: p.sectionId || d.sections[0]?.id || '' }));
    }).catch(() => {});
  }, []);

  const openAdd = () => {
    setError('');
    setEditingId(null);
    setForm((p) => ({ sectionId: p.sectionId || sections[0]?.id || '', subjectId: '', titleEn: '', titleBn: '', bodyEn: '', bodyBn: '', dueDate: '' }));
    setOpen(true);
  };

  const openEdit = (hw: HomeworkRow) => {
    setError('');
    setEditingId(hw.id);
    setForm({
      sectionId: hw.sectionId || hw.section.id || sections[0]?.id || '',
      subjectId: hw.subjectId || hw.subject?.id || '',
      titleEn: hw.titleEn,
      titleBn: hw.titleBn,
      bodyEn: hw.bodyEn,
      bodyBn: hw.bodyBn,
      dueDate: hw.dueDate ? hw.dueDate.slice(0, 10) : '',
    });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await apiFetch(editingId ? `/erp/homework/${editingId}` : '/erp/homework', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify(form),
      });
      setOpen(false);
      setEditingId(null);
      setForm((p) => ({ ...p, titleEn: '', titleBn: '', bodyEn: '', bodyBn: '', dueDate: '' }));
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : (isBn ? 'হোমওয়ার্ক সংরক্ষণ করা যায়নি।' : 'Failed to save homework'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (hw: HomeworkRow) => {
    setPageError('');
    const ok = window.confirm(
      isBn
        ? `"${hw.titleBn}" হোমওয়ার্কটি মুছে ফেলতে চান?`
        : `Delete homework "${hw.titleEn}"? This cannot be undone.`,
    );
    if (!ok) return;
    setDeletingId(hw.id);
    try {
      await apiFetch(`/erp/homework/${hw.id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setPageError(err instanceof Error ? err.message : (isBn ? 'হোমওয়ার্ক মুছে ফেলা যায়নি।' : 'Failed to delete homework.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <NotebookPen className="h-6 w-6 text-brand-600" />
            {isBn ? 'ডিজিটাল ডায়েরি ও হোমওয়ার্ক' : 'Digital Diary & Homework'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn ? 'প্রতিদিনের পড়া ও বাড়ির কাজ — অভিভাবক ও শিক্ষার্থী সাথে সাথে দেখতে পারবে।' : 'Daily homework visible instantly to parents & kids.'}
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={openAdd} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white">
            <Plus className="h-4 w-4" /> {isBn ? 'নতুন হোমওয়ার্ক' : 'Post Homework'}
          </button>
        )}
      </div>

      {pageError && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{pageError}</div>}

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((hw) => (
          <div key={hw.id} className="rounded-2xl border surface p-5 shadow-card">
            <div className="flex items-start justify-between gap-2">
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                  {isBn ? hw.section.classLevel.nameBn : hw.section.classLevel.nameEn} - {hw.section.name}
                </span>
                {hw.subject && (
                  <span className="rounded-full bg-gold-400/20 px-2.5 py-0.5 text-gold-600 dark:text-gold-400">
                    {isBn ? hw.subject.nameBn : hw.subject.nameEn}
                  </span>
                )}
              </div>
              {canManage && (
                <div className="flex gap-1">
                  <button type="button" onClick={() => openEdit(hw)} className="rounded-lg border surface p-1.5 hover:border-brand-500" title={isBn ? 'এডিট' : 'Edit'}><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => remove(hw)} disabled={deletingId === hw.id} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:hover:bg-rose-950/30" title={isBn ? 'মুছুন' : 'Delete'}>
                    {deletingId === hw.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                  </button>
                </div>
              )}
            </div>
            <h3 className="mt-3 text-base font-extrabold">{isBn ? hw.titleBn : hw.titleEn}</h3>
            <p className="mt-1 text-sm text-muted">{isBn ? hw.bodyBn : hw.bodyEn}</p>
            <div className="mt-3 text-[11px] text-muted">
              {hw.dueDate ? `${isBn ? 'জমা' : 'Due'}: ${hw.dueDate.slice(0, 10)}` : ''} {hw.author ? `· ${hw.author.fullName}` : ''}
            </div>
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submit} className="max-h-[92vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">{editingId ? (isBn ? 'হোমওয়ার্ক সম্পাদনা করুন' : 'Edit Homework') : (isBn ? 'নতুন হোমওয়ার্ক দিন' : 'Post Homework')}</h2><button type="button" onClick={() => { setError(''); setOpen(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শ্রেণি ও সেকশন *' : 'Class & Section *'}</label>
                <select value={form.sectionId} onChange={(e) => setForm({ ...form, sectionId: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                  {sections.map((s) => <option key={s.id} value={s.id}>{s.classLevel.nameEn} - {s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বিষয়' : 'Subject'}</label>
                <select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                  <option value="">{isBn ? 'সাধারণ / সকল বিষয়' : 'General / All'}</option>
                  {subjects.map((s) => <option key={s.id} value={s.id}>{s.nameEn}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিরোনাম (ইংরেজি) *' : 'Title (English) *'}</label>
              <input required placeholder="e.g. Multiplication Table (6 to 9)" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিরোনাম (বাংলা) *' : 'Title (বাংলা) *'}</label>
              <input required placeholder="যেমন: নামতা অনুশীলন (৬ থেকে ৯)" value={form.titleBn} onChange={(e) => setForm({ ...form, titleBn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বিস্তারিত (ইংরেজি) *' : 'Instructions (English) *'}</label>
              <textarea required rows={2} placeholder="Write homework instructions..." value={form.bodyEn} onChange={(e) => setForm({ ...form, bodyEn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বিস্তারিত (বাংলা) *' : 'Instructions (বাংলা) *'}</label>
              <textarea required rows={2} placeholder="বাড়ির কাজের নির্দেশনা বাংলায় লিখুন..." value={form.bodyBn} onChange={(e) => setForm({ ...form, bodyBn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'জমা দেওয়ার তারিখ' : 'Due Date'}</label>
              <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (isBn ? 'ডায়েরি প্রকাশ করুন' : 'Post Diary')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
