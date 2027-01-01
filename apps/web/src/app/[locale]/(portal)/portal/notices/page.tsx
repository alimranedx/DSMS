'use client';

import { useEffect, useState, use } from 'react';
import { Bell, Pencil, Plus, Trash2, X } from 'lucide-react';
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
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [pageError, setPageError] = useState('');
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
    try {
      await apiFetch(`/erp/notices/${n.id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setPageError(err instanceof Error ? err.message : (isBn ? 'নোটিশ মুছে ফেলা যায়নি।' : 'Failed to delete notice.'));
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

      <div className="grid items-start gap-4 md:grid-cols-2">
        {notices.map((n) => (
          <div key={n.id} className="rounded-2xl border surface p-5 shadow-card">
            <div className="flex items-start justify-between gap-2">
              <div className="flex gap-1.5 text-[10px] font-bold">
                <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-brand-800 dark:bg-brand-950 dark:text-brand-300">{n.audience}</span>
                {n.isPinned && <span className="rounded-full bg-gold-400/20 px-2.5 py-0.5 text-gold-600">Pinned</span>}
              </div>
              {canManage && (
                <div className="flex gap-1">
                  <button type="button" onClick={() => openEdit(n)} className="rounded-lg border surface p-1.5 hover:border-brand-500" title={isBn ? 'এডিট' : 'Edit'}><Pencil className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => remove(n)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30" title={isBn ? 'মুছুন' : 'Delete'}><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              )}
            </div>
            <h3 className="mt-3 text-base font-extrabold">{isBn ? n.titleBn : n.titleEn}</h3>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">{isBn ? n.bodyBn : n.bodyEn}</p>
          </div>
        ))}
      </div>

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
            <button type="submit" className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white">{isBn ? 'প্রকাশ করুন' : 'Publish'}</button>
          </form>
        </div>
      )}
    </div>
  );
}
