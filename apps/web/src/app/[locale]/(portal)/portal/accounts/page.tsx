'use client';

import { useEffect, useMemo, useState, use } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Landmark,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface CashbookData {
  summary: { totalIncome: number; totalExpense: number; netBalance: number };
  entries: Array<{
    id: string;
    type: 'INCOME' | 'EXPENSE';
    category: string;
    title: string;
    amount: number;
    method: string;
    entryDate: string;
  }>;
}

const CASH_PAGE_LIMIT = 20;

export default function AccountsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.ACCOUNTS_LEDGER_MANAGE);

  const [data, setData] = useState<CashbookData>({ summary: { totalIncome: 0, totalExpense: 0, netBalance: 0 }, entries: [] });
  const [loading, setLoading] = useState(true);
  const [searchDraft, setSearchDraft] = useState('');
  const [searchApplied, setSearchApplied] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [page, setPage] = useState(1);

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [pageError, setPageError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState({ type: 'EXPENSE', category: 'Utilities', title: '', amount: 0, method: 'CASH', entryDate: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' }) });

  const load = () => {
    setLoading(true);
    apiFetch<CashbookData>('/erp/accounts/cashbook')
      .then(setData)
      .catch((err) => setPageError(err instanceof Error ? err.message : (isBn ? 'ক্যাশবুক লোড করা যায়নি।' : 'Failed to load cashbook.')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = searchApplied.trim().toLowerCase();
    return data.entries.filter((e) => {
      if (typeFilter !== 'ALL' && e.type !== typeFilter) return false;
      if (!q) return true;
      return (
        e.title.toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q) ||
        e.method.toLowerCase().includes(q)
      );
    });
  }, [data.entries, typeFilter, searchApplied]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / CASH_PAGE_LIMIT));
  const paged = filtered.slice((page - 1) * CASH_PAGE_LIMIT, page * CASH_PAGE_LIMIT);

  const openAdd = () => {
    setError('');
    setEditingId(null);
    setForm({ type: 'EXPENSE', category: 'Utilities', title: '', amount: 0, method: 'CASH', entryDate: new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' }) });
    setOpen(true);
  };

  const openEdit = (entry: CashbookData['entries'][number]) => {
    setError('');
    setEditingId(entry.id);
    setForm({
      type: entry.type,
      category: entry.category,
      title: entry.title,
      amount: entry.amount,
      method: entry.method,
      entryDate: entry.entryDate.slice(0, 10),
    });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await apiFetch(editingId ? `/erp/accounts/cashbook/${editingId}` : '/erp/accounts/cashbook', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify(form),
      });
      setOpen(false);
      setEditingId(null);
      setForm((p) => ({ ...p, title: '', amount: 0 }));
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : (isBn ? 'এন্ট্রি সংরক্ষণ করা যায়নি।' : 'Failed to save entry'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (entry: CashbookData['entries'][number]) => {
    setPageError('');
    const ok = window.confirm(
      isBn
        ? `"${entry.title}" (৳ ${entry.amount}) এন্ট্রিটি মুছে ফেলতে চান?`
        : `Delete cashbook entry "${entry.title}" (৳ ${entry.amount})? This cannot be undone.`,
    );
    if (!ok) return;
    setDeletingId(entry.id);
    try {
      await apiFetch(`/erp/accounts/cashbook/${entry.id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setPageError(err instanceof Error ? err.message : (isBn ? 'এন্ট্রি মুছে ফেলা যায়নি।' : 'Failed to delete entry.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Landmark className="h-6 w-6 text-brand-600" />
            {isBn ? 'আয়-ব্যয় ক্যাশবুক' : 'Accounts Cashbook'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn ? 'ফি আদায় অটোমেটিক আয় হিসেবে যুক্ত হয়; সকল ব্যয় এখানে রেকর্ড করুন।' : 'Track school income, salaries, rent, utilities, van fuel & net balance.'}
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={openAdd} className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700">
            <Plus className="h-4 w-4" /> {isBn ? 'নতুন এন্ট্রি' : 'Add Entry'}
          </button>
        )}
      </div>

      {pageError && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{pageError}</div>}

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border surface p-5 shadow-card">
          <div className="text-xs font-semibold text-muted">{isBn ? 'মোট আয়' : 'Total Income'}</div>
          <div className="mt-1 text-2xl font-extrabold text-brand-700 dark:text-brand-300">৳ {data.summary.totalIncome.toLocaleString()}</div>
        </div>
        <div className="rounded-2xl border surface p-5 shadow-card">
          <div className="text-xs font-semibold text-muted">{isBn ? 'মোট ব্যয়' : 'Total Expense'}</div>
          <div className="mt-1 text-2xl font-extrabold text-rose-600 dark:text-rose-400">৳ {data.summary.totalExpense.toLocaleString()}</div>
        </div>
        <div className="rounded-2xl bg-brand-900 p-5 text-white shadow-card">
          <div className="text-xs font-semibold text-emerald-200">{isBn ? 'নিট ব্যালেন্স' : 'Net Cash Balance'}</div>
          <div className="mt-1 text-2xl font-extrabold">৳ {data.summary.netBalance.toLocaleString()}</div>
        </div>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setSearchApplied(searchDraft.trim());
          setPage(1);
        }}
        className="flex flex-wrap items-center gap-2 rounded-2xl border surface p-3.5 shadow-card"
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <input
            value={searchDraft}
            onChange={(e) => setSearchDraft(e.target.value)}
            placeholder={isBn ? 'বিবরণ, খাত বা মাধ্যম খুঁজুন...' : 'Search title, category, or method...'}
            className="w-full rounded-xl border surface py-2 pl-9 pr-3 text-xs sm:text-sm outline-none focus:border-brand-500"
          />
        </div>
        <div className="flex gap-1.5">
          {(['ALL', 'INCOME', 'EXPENSE'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setTypeFilter(t);
                setPage(1);
              }}
              className={`rounded-xl px-3 py-2 text-xs font-bold ${typeFilter === t ? 'bg-brand-700 text-white' : 'border surface text-muted hover:border-brand-400'}`}
            >
              {t === 'ALL' ? (isBn ? 'সকল' : 'All') : t === 'INCOME' ? (isBn ? 'আয়' : 'Income') : (isBn ? 'ব্যয়' : 'Expense')}
            </button>
          ))}
        </div>
        <button type="submit" className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
          <Search className="h-3.5 w-3.5" /> {isBn ? 'খুঁজুন' : 'Search'}
        </button>
        {(searchApplied || typeFilter !== 'ALL') && (
          <button
            type="button"
            onClick={() => {
              setSearchDraft('');
              setSearchApplied('');
              setTypeFilter('ALL');
              setPage(1);
            }}
            className="inline-flex items-center gap-1 rounded-xl border surface px-3 py-2 text-xs font-bold text-rose-600"
          >
            <RotateCcw className="h-3.5 w-3.5" /> {isBn ? 'রিসেট' : 'Reset'}
          </button>
        )}
      </form>

      <div className="overflow-hidden rounded-2xl border surface shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="surface-muted text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">{isBn ? 'তারিখ' : 'Date'}</th>
                <th className="px-4 py-3">{isBn ? 'ধরন' : 'Type'}</th>
                <th className="px-4 py-3">{isBn ? 'বিবরণ ও খাত' : 'Title & Category'}</th>
                <th className="px-4 py-3">{isBn ? 'মাধ্যম' : 'Method'}</th>
                <th className="px-4 py-3 text-right">{isBn ? 'পরিমাণ' : 'Amount'}</th>
                {canManage && <th className="px-4 py-3 text-right" />}
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-slate-800">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-xs text-muted"><Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-brand-600" />{isBn ? 'লোড হচ্ছে...' : 'Loading cashbook...'}</td></tr>
              ) : paged.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-xs text-muted">{isBn ? 'কোনো এন্ট্রি পাওয়া যায়নি।' : 'No matching entries found.'}</td></tr>
              ) : paged.map((e) => (
                <tr key={e.id} className="hover:bg-brand-50/30 dark:hover:bg-brand-950/20">
                  <td className="px-4 py-3 font-mono text-xs whitespace-nowrap">{e.entryDate.slice(0, 10)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${e.type === 'INCOME' ? 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'}`}>
                      {e.type}
                    </span>
                  </td>
                  <td className="px-4 py-3"><div className="font-bold">{e.title}</div><div className="text-[11px] text-muted">{e.category}</div></td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap">{e.method}</td>
                  <td className={`px-4 py-3 text-right font-extrabold whitespace-nowrap ${e.type === 'INCOME' ? 'text-brand-700 dark:text-brand-300' : 'text-rose-600 dark:text-rose-400'}`}>৳ {e.amount.toLocaleString()}</td>
                  {canManage && (
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex gap-1">
                        <button type="button" onClick={() => openEdit(e)} className="rounded-lg border surface p-1.5 hover:border-brand-500" title={isBn ? 'এডিট' : 'Edit'}><Pencil className="h-3.5 w-3.5" /></button>
                        <button type="button" onClick={() => remove(e)} disabled={deletingId === e.id} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:hover:bg-rose-950/30" title={isBn ? 'মুছুন' : 'Delete'}>
                          {deletingId === e.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-2 border-t px-4 py-3 text-xs sm:flex-row dark:border-slate-800">
            <span className="text-muted">
              {isBn
                ? `${(page - 1) * CASH_PAGE_LIMIT + 1}–${Math.min(filtered.length, page * CASH_PAGE_LIMIT)} / মোট ${filtered.length}`
                : `Showing ${(page - 1) * CASH_PAGE_LIMIT + 1}–${Math.min(filtered.length, page * CASH_PAGE_LIMIT)} of ${filtered.length}`}
            </span>
            <div className="flex items-center gap-1.5">
              <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 rounded-lg border surface px-2.5 py-1 font-bold disabled:opacity-45">
                <ChevronLeft className="h-3.5 w-3.5" /> {isBn ? 'আগের' : 'Prev'}
              </button>
              <span className="px-2 font-bold">{page} / {totalPages}</span>
              <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-lg border surface px-2.5 py-1 font-bold disabled:opacity-45">
                {isBn ? 'পরের' : 'Next'} <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submit} className="max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">{editingId ? (isBn ? 'ক্যাশবুক এন্ট্রি সম্পাদনা' : 'Edit Cashbook Entry') : (isBn ? 'নতুন ক্যাশবুক এন্ট্রি' : 'New Cashbook Entry')}</h2><button type="button" onClick={() => { setError(''); setOpen(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'ধরন *' : 'Type *'}</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                  <option value="EXPENSE">{isBn ? 'ব্যয় (EXPENSE)' : 'EXPENSE'}</option><option value="INCOME">{isBn ? 'আয় (INCOME)' : 'INCOME'}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'মাধ্যম *' : 'Payment Method *'}</label>
                <select value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                  <option value="CASH">Cash</option><option value="BANK">Bank</option><option value="BKASH">bKash</option><option value="NAGAD">Nagad</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'খাত / ক্যাটাগরি *' : 'Category *'}</label>
              <input required placeholder={isBn ? 'যেমন: বেতন, বাড়ি ভাড়া, বিদ্যুৎ' : 'e.g. Salary, Rent, Utilities, Van Fuel'} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বিবরণ *' : 'Description / Title *'}</label>
              <input required placeholder={isBn ? 'যেমন: জানুয়ারি বিদ্যুৎ বিল' : 'e.g. January electricity bill'} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'পরিমাণ (৳) *' : 'Amount (৳) *'}</label>
                <input type="number" required min={1} placeholder="5000" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'তারিখ *' : 'Entry Date *'}</label>
                <input type="date" required value={form.entryDate} onChange={(e) => setForm({ ...form, entryDate: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
            </div>
            <button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (isBn ? 'এন্ট্রি সংরক্ষণ করুন' : 'Save Entry')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
