'use client';

import { useEffect, useState, use } from 'react';
import { Bell, Calendar, Eye, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface NoticeRow {
  id: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  audience: string;
  isPinned: boolean;
  isPublished: boolean;
  createdAt: string;
}

export default function NoticesCmsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.COMMS_NOTICE_MANAGE);

  const [notices, setNotices] = useState<NoticeRow[]>([]);
  const [viewing, setViewing] = useState<NoticeRow | null>(null);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [pageError, setPageError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState({ titleEn: '', titleBn: '', bodyEn: '', bodyBn: '', audience: 'PUBLIC', isPinned: false });

  const load = () => {
    apiFetch<NoticeRow[]>('/erp/notices')
      .then(setNotices)
      .catch((err) => setPageError(err instanceof Error ? err.message : (isBn ? 'নোটিশ লোড করা যায়নি।' : 'Failed to load notices.')));
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setError('');
    setEditingId(null);
    setForm({ titleEn: '', titleBn: '', bodyEn: '', bodyBn: '', audience: 'PUBLIC', isPinned: false });
    setOpen(true);
  };

  const openEdit = (n: NoticeRow) => {
    setError('');
    setEditingId(n.id);
    setForm({
      titleEn: n.titleEn,
      titleBn: n.titleBn,
      bodyEn: n.bodyEn,
      bodyBn: n.bodyBn,
      audience: n.audience,
      isPinned: n.isPinned,
    });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await apiFetch(editingId ? `/erp/notices/${editingId}` : '/erp/notices', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify({ ...form, isPublished: true }),
      });
      setOpen(false);
      setEditingId(null);
      setForm({ titleEn: '', titleBn: '', bodyEn: '', bodyBn: '', audience: 'PUBLIC', isPinned: false });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : (isBn ? 'নোটিশ প্রকাশ করা যায়নি।' : 'Failed to save notice'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (n: NoticeRow) => {
    setPageError('');
    const ok = window.confirm(
      isBn
        ? `"${n.titleBn}" নোটিশটি স্থায়ীভাবে মুছে ফেলতে চান?`
        : `Delete notice "${n.titleEn}"? This cannot be undone.`,
    );
    if (!ok) return;
    setDeletingId(n.id);
    try {
      await apiFetch(`/erp/notices/${n.id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setPageError(err instanceof Error ? err.message : (isBn ? 'নোটিশ মুছে ফেলা যায়নি।' : 'Failed to delete notice.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Bell className="h-6 w-6 text-brand-600" />
            {isBn ? 'নোটিশ বোর্ড CMS' : 'Notice Board CMS'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn ? 'PUBLIC নোটিশ সরাসরি মেইন ওয়েবসাইটে (SEO) প্রদর্শিত হয়।' : 'PUBLIC notices publish live on the /en & /bn homepage.'}
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={openAdd} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white">
            <Plus className="h-4 w-4" /> {isBn ? 'নতুন নোটিশ' : 'Publish Notice'}
          </button>
        )}
      </div>

      {pageError && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{pageError}</div>}

      <div className="grid items-stretch gap-4 md:grid-cols-2">
        {notices.map((n) => (
          <div key={n.id} className="flex h-full flex-col justify-between rounded-2xl border surface p-5 shadow-card transition hover:border-brand-400/70">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
                  <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-brand-800 dark:bg-brand-950 dark:text-brand-300">{n.audience}</span>
                  {n.isPinned && <span className="rounded-full bg-gold-400/20 px-2.5 py-0.5 text-gold-600 dark:text-gold-400">Pinned</span>}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => setViewing(n)}
                    className="rounded-lg border surface p-1.5 text-muted hover:border-brand-500 hover:text-brand-700 dark:hover:text-brand-300"
                    title={isBn ? 'বিস্তারিত দেখুন' : 'View full notice'}
                  >
                    <Eye className="h-3.5 w-3.5" />
                  </button>
                  {canManage && (
                    <>
                      <button type="button" onClick={() => openEdit(n)} className="rounded-lg border surface p-1.5 hover:border-brand-500" title={isBn ? 'এডিট' : 'Edit'}><Pencil className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => remove(n)} disabled={deletingId === n.id} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:hover:bg-rose-950/30" title={isBn ? 'মুছুন' : 'Delete'}>
                        {deletingId === n.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                      </button>
                    </>
                  )}
                </div>
              </div>
              <h3 className="mt-3 text-base font-extrabold leading-snug">{isBn ? n.titleBn : n.titleEn}</h3>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{isBn ? n.bodyBn : n.bodyEn}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs dark:border-slate-800">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-muted">
                <Calendar className="h-3 w-3" />
                {new Date(n.createdAt).toLocaleDateString(isBn ? 'bn-BD' : 'en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  timeZone: 'Asia/Dhaka',
                })}
              </span>
              <button
                type="button"
                onClick={() => setViewing(n)}
                className="inline-flex items-center gap-1 font-bold text-brand-700 hover:underline dark:text-brand-400"
              >
                <Eye className="h-3.5 w-3.5" />
                {isBn ? 'বিস্তারিত দেখুন' : 'View details'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {viewing && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                  <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-brand-800 dark:bg-brand-950 dark:text-brand-300">{viewing.audience}</span>
                  {viewing.isPinned && <span className="rounded-full bg-gold-400/20 px-2.5 py-0.5 text-gold-600 dark:text-gold-400">Pinned</span>}
                  <span className="inline-flex items-center gap-1 font-medium text-muted">
                    <Calendar className="h-3 w-3" />
                    {new Date(viewing.createdAt).toLocaleDateString(isBn ? 'bn-BD' : 'en-GB', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                      timeZone: 'Asia/Dhaka',
                    })}
                  </span>
                </div>
                <h2 className="text-lg font-extrabold leading-snug sm:text-xl">
                  {isBn ? viewing.titleBn : viewing.titleEn}
                </h2>
              </div>
              <button type="button" onClick={() => setViewing(null)} className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl border surface-muted p-4 text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-200">
              {isBn ? viewing.bodyBn : viewing.bodyEn}
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-1">
              {canManage && (
                <button
                  type="button"
                  onClick={() => {
                    const target = viewing;
                    setViewing(null);
                    openEdit(target);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border surface px-4 py-2 text-xs font-bold hover:border-brand-500"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {isBn ? 'সম্পাদনা করুন' : 'Edit Notice'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700"
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submit} className="max-h-[92vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">{editingId ? (isBn ? 'নোটিশ সম্পাদনা করুন' : 'Edit Notice') : (isBn ? 'নতুন নোটিশ প্রকাশ করুন' : 'Publish Notice')}</h2><button type="button" onClick={() => { setError(''); setOpen(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'কাদের জন্য *' : 'Audience *'}</label>
              <select value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                <option value="PUBLIC">PUBLIC (Homepage SEO + Portal)</option><option value="ALL_PORTAL">ALL PORTAL (Parents, Kids, Staff)</option><option value="STAFF">STAFF Only</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিরোনাম (ইংরেজি) *' : 'Title (English) *'}</label>
              <input required placeholder="e.g. Annual Sports Week 2027" value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিরোনাম (বাংলা) *' : 'Title (বাংলা) *'}</label>
              <input required placeholder="যেমন: বার্ষিক ক্রীড়া সপ্তাহ ২০২৭" value={form.titleBn} onChange={(e) => setForm({ ...form, titleBn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বিস্তারিত (ইংরেজি) *' : 'Details (English) *'}</label>
              <textarea required rows={3} placeholder="Write the full announcement in English..." value={form.bodyEn} onChange={(e) => setForm({ ...form, bodyEn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বিস্তারিত (বাংলা) *' : 'Details (বাংলা) *'}</label>
              <textarea required rows={3} placeholder="পূর্ণাঙ্গ ঘোষণা বাংলায় লিখুন..." value={form.bodyBn} onChange={(e) => setForm({ ...form, bodyBn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={form.isPinned} onChange={(e) => setForm({ ...form, isPinned: e.target.checked })} /> {isBn ? 'উপরে পিন করে রাখুন' : 'Pin to top'}</label>
            <button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? (isBn ? 'প্রকাশ হচ্ছে...' : 'Publishing...') : (isBn ? 'প্রকাশ করুন' : 'Publish')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
