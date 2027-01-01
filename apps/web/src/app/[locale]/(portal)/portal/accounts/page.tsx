'use client';

import { useEffect, useState, use } from 'react';
import { Landmark, Pencil, Plus, Trash2, X } from 'lucide-react';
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

export default function AccountsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.ACCOUNTS_LEDGER_MANAGE);

  const [data, setData] = useState<CashbookData>({ summary: { totalIncome: 0, totalExpense: 0, netBalance: 0 }, entries: [] });
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [pageError, setPageError] = useState('');
  const [form, setForm] = useState({ type: 'EXPENSE', category: 'Utilities', title: '', amount: 0, method: 'CASH', entryDate: new Date().toISOString().slice(0, 10) });

  const load = () => {
    apiFetch<CashbookData>('/erp/accounts/cashbook')
      .then(setData)
      .catch((err) => setPageError(err instanceof Error ? err.message : (isBn ? 'ক্যাশবুক লোড করা যায়নি।' : 'Failed to load cashbook.')));
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setError('');
    setEditingId(null);
    setForm({ type: 'EXPENSE', category: 'Utilities', title: '', amount: 0, method: 'CASH', entryDate: new Date().toISOString().slice(0, 10) });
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
    try {
      await apiFetch(`/erp/accounts/cashbook/${entry.id}`, { method: 'DELETE' });
      load();
    } catch (err) {
      setPageError(err instanceof Error ? err.message : (isBn ? 'এন্ট্রি মুছে ফেলা যায়নি।' : 'Failed to delete entry.'));
    }
  };

  return (
    <div className="space-y-6">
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
          <button type="button" onClick={openAdd} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white">
            <Plus className="h-4 w-4" /> {isBn ? 'নতুন এন্ট্রি' : 'Add Entry'}
          </button>
        )}
      </div>

      {pageError && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{pageError}</div>}

      <div className="grid gap-4 sm:grid-cols-3">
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

      <div className="overflow-x-auto rounded-2xl border surface shadow-card">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="surface-muted text-[11px] uppercase tracking-wider text-muted">
            <tr><th className="px-4 py-3">Date</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">Title</th><th className="px-4 py-3">Method</th><th className="px-4 py-3 text-right">Amount</th><th className="px-4 py-3 text-right" /></tr>
          </thead>
          <tbody className="divide-y dark:divide-slate-800">
            {data.entries.map((e) => (
              <tr key={e.id}>
                <td className="px-4 py-3 font-mono text-xs">{e.entryDate.slice(0, 10)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${e.type === 'INCOME' ? 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300' : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'}`}>
                    {e.type}
                  </span>
                </td>
                <td className="px-4 py-3"><div className="font-bold">{e.title}</div><div className="text-[11px] text-muted">{e.category}</div></td>
                <td className="px-4 py-3 text-xs">{e.method}</td>
                <td className={`px-4 py-3 text-right font-extrabold ${e.type === 'INCOME' ? 'text-brand-700' : 'text-rose-600'}`}>৳ {e.amount.toLocaleString()}</td>
                <td className="px-4 py-3 text-right">
                  {canManage && (
                    <div className="inline-flex gap-1">
                      <button type="button" onClick={() => openEdit(e)} className="rounded-lg border surface p-1.5 hover:border-brand-500" title={isBn ? 'এডিট' : 'Edit'}><Pencil className="h-3.5 w-3.5" /></button>
                      <button type="button" onClick={() => remove(e)} className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30" title={isBn ? 'মুছুন' : 'Delete'}><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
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
            <button type="submit" className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white">{isBn ? 'এন্ট্রি সংরক্ষণ করুন' : 'Save Entry'}</button>
          </form>
        </div>
      )}
    </div>
  );
}
