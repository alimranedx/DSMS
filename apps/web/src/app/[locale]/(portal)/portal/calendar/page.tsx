'use client';

import { useEffect, useState, use } from 'react';
import { Calendar, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface HolidayRow {
  id: string;
  titleEn: string;
  titleBn: string;
  holidayType: string;
  startDate: string;
  endDate: string;
  note: string | null;
}

export default function HolidayCalendarPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.ACADEMIC_STRUCTURE_MANAGE);

  const [rows, setRows] = useState<HolidayRow[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [pageError, setPageError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState({ titleEn: '', titleBn: '', holidayType: 'GOVT', startDate: '2027-01-01', endDate: '2027-01-01', note: '' });

  const load = () => {
    apiFetch<HolidayRow[]>('/b2/holidays')
      .then(setRows)
      .catch((err) => setPageError(err instanceof Error ? err.message : (isBn ? 'ছুটির তালিকা লোড করা যায়নি।' : 'Failed to load holidays.')));
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setError('');
    setEditingId(null);
    setForm({ titleEn: '', titleBn: '', holidayType: 'GOVT', startDate: '2027-01-01', endDate: '2027-01-01', note: '' });
    setOpen(true);
  };

  const openEdit = (h: HolidayRow) => {
    setError('');
    setEditingId(h.id);
    setForm({
      titleEn: h.titleEn,
      titleBn: h.titleBn,
      holidayType: h.holidayType,
      startDate: h.startDate.slice(0, 10),
      endDate: h.endDate.slice(0, 10),
      note: h.note ?? '',
    });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await apiFetch(editingId ? `/b2/holidays/${editingId}` : '/b2/holidays', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify(form),
      });
      setOpen(false);
      setEditingId(null);
      setForm({ titleEn: '', titleBn: '', holidayType: 'GOVT', startDate: '2027-01-01', endDate: '2027-01-01', note: '' });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : (isBn ? 'ছুটি সংরক্ষণ করা যায়নি।' : 'Failed to save holiday'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (h: HolidayRow) => {
    setPageError('');
    const ok = window.confirm(
      isBn
        ? `"${h.titleBn}" ছুটিটি স্থায়ীভাবে মুছে ফেলতে চান?`
        : `Delete holiday "${h.titleEn}"? This cannot be undone.`,
    );
    if (!ok) return;
    setDeletingId(h.id);
    try {
      await apiFetch(`/b2/holidays/${h.id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setPageError(err instanceof Error ? err.message : (isBn ? 'ছুটি মুছে ফেলা যায়নি।' : 'Failed to delete holiday.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Calendar className="h-6 w-6 text-brand-600" />
            {isBn ? 'একাডেমিক ছুটির ক্যালেন্ডার (২০২৭)' : 'Academic Holiday Calendar (2027)'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn ? 'সাপ্তাহিক ছুটি: প্রতি শুক্রবার ও শনিবার।' : 'Weekly Weekend: Every Friday & Saturday (configured in campus settings).'}
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={openAdd} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white">
            <Plus className="h-4 w-4" /> {isBn ? 'নতুন ছুটি যোগ' : 'Add Holiday'}
          </button>
        )}
      </div>

      {pageError && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{pageError}</div>}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((h) => (
          <div key={h.id} className="rounded-2xl border surface p-5 shadow-card">
            <div className="flex items-start justify-between gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                h.holidayType === 'RELIGIOUS' ? 'bg-gold-400/20 text-gold-600' : h.holidayType === 'EVENT' ? 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300' : 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300'
              }`}>
                {h.holidayType}
              </span>
              {canManage && (
                <div className="flex gap-1">
                  <button type="button" onClick={() => openEdit(h)} className="rounded-lg border surface p-1.5 hover:border-brand-500" title={isBn ? 'এডিট' : 'Edit'}><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => remove(h)} disabled={deletingId === h.id} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:hover:bg-rose-950/30" title={isBn ? 'মুছুন' : 'Delete'}>
                    {deletingId === h.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                  </button>
                </div>
              )}
            </div>
            <h3 className="mt-3 text-sm font-extrabold">{isBn ? h.titleBn : h.titleEn}</h3>
            <div className="mt-1 font-mono text-xs text-muted">
              {h.startDate.slice(0, 10)}{h.endDate !== h.startDate ? ` → ${h.endDate.slice(0, 10)}` : ''}
            </div>
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submit} className="max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">{editingId ? (isBn ? 'ছুটি সম্পাদনা করুন' : 'Edit Holiday') : (isBn ? 'নতুন ছুটি যোগ করুন' : 'Add Holiday')}</h2><button type="button" onClick={() => { setError(''); setOpen(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিরোনাম (ইংরেজি) *' : 'Holiday Title (English) *'}</label>
              <input required placeholder="e.g. Independence Day" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিরোনাম (বাংলা) *' : 'Holiday Title (বাংলা) *'}</label>
              <input required placeholder="যেমন: স্বাধীনতা দিবস" value={form.titleBn} onChange={(e) => setForm({ ...form, titleBn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'ছুটির ধরন *' : 'Holiday Type *'}</label>
              <select value={form.holidayType} onChange={(e) => setForm({ ...form, holidayType: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                <option value="GOVT">GOVT</option><option value="RELIGIOUS">RELIGIOUS</option><option value="VACATION">VACATION</option><option value="EVENT">EVENT</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শুরুর তারিখ *' : 'Start Date *'}</label>
                <input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শেষের তারিখ *' : 'End Date *'}</label>
                <input type="date" required value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
            </div>
            <button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (isBn ? 'ছুটি সংরক্ষণ করুন' : 'Save Holiday')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
