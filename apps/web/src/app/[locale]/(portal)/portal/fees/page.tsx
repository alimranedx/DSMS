'use client';

import { useEffect, useMemo, useState, use } from 'react';
import {
  Banknote,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Plus,
  Printer,
  RotateCcw,
  Search,
  Wallet,
  X,
} from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface InvoiceRow {
  id: string;
  invoiceNo: string;
  title: string;
  billingPeriod: string;
  amountDue: number;
  discount: number;
  amountPaid: number;
  balance: number;
  status: 'UNPAID' | 'PARTIAL' | 'PAID' | 'VOID';
  student: {
    studentCode: string;
    nameEn: string;
    nameBn: string;
  };
  payments: Array<{ id: string; receiptNo: string; amount: number; method: string; txReference: string | null; paidAt: string; voidedAt: string | null }>;
}

const FEES_PAGE_LIMIT = 15;

export default function FeesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canGenerate = hasPermission(PERMISSIONS.FEES_INVOICE_GENERATE);
  const canCollect = hasPermission(PERMISSIONS.FEES_PAYMENT_COLLECT);
  const canVoid = hasPermission(PERMISSIONS.FEES_PAYMENT_VOID);

  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [sections, setSections] = useState<Array<{ id: string; name: string; classLevel: { nameEn: string }; version: { nameEn: string } }>>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [periodFilter, setPeriodFilter] = useState('');
  const [searchDraft, setSearchDraft] = useState('');
  const [searchApplied, setSearchApplied] = useState('');
  const [page, setPage] = useState(1);

  const [genModal, setGenModal] = useState(false);
  const [error, setError] = useState('');
  const [payInv, setPayInv] = useState<InvoiceRow | null>(null);
  const [receipt, setReceipt] = useState<{ paymentId?: string; receiptNo: string; studentName: string; title: string; amount: number; method: string; txRef?: string; voided?: boolean } | null>(null);
  const [genForm, setGenForm] = useState({ sectionId: '', title: 'Tuition Fee — February 2027', billingPeriod: '2027-02', amountDue: 2200, discount: 0, dueDate: '2027-02-10' });
  const [payForm, setPayForm] = useState({ amount: 0, method: 'CASH', txReference: '', note: '' });
  const [msg, setMsg] = useState('');
  const [generating, setGenerating] = useState(false);
  const [collecting, setCollecting] = useState(false);
  const [voiding, setVoiding] = useState(false);

  const load = (status = filter) => {
    setLoading(true);
    apiFetch<InvoiceRow[]>(`/erp/fees/invoices${status ? `?status=${status}` : ''}`)
      .then(setInvoices)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    apiFetch<{ sections: typeof sections }>('/erp/academics').then((d) => {
      setSections(d.sections);
      setGenForm((p) => ({ ...p, sectionId: p.sectionId || d.sections[0]?.id || '' }));
    }).catch(() => {});
  }, []);

  const periods = useMemo(() => {
    const set = new Set<string>();
    for (const inv of invoices) if (inv.billingPeriod) set.add(inv.billingPeriod);
    return Array.from(set).sort();
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = searchApplied.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (periodFilter && inv.billingPeriod !== periodFilter) return false;
      if (!q) return true;
      return (
        inv.invoiceNo.toLowerCase().includes(q) ||
        inv.title.toLowerCase().includes(q) ||
        inv.student.studentCode.toLowerCase().includes(q) ||
        inv.student.nameEn.toLowerCase().includes(q) ||
        inv.student.nameBn.toLowerCase().includes(q)
      );
    });
  }, [invoices, periodFilter, searchApplied]);

  const totalPages = Math.max(1, Math.ceil(filteredInvoices.length / FEES_PAGE_LIMIT));
  const pagedInvoices = filteredInvoices.slice((page - 1) * FEES_PAGE_LIMIT, page * FEES_PAGE_LIMIT);
  const totalDue = filteredInvoices.reduce((a, i) => a + i.balance, 0);
  const totalPaid = filteredInvoices.reduce((a, i) => a + i.amountPaid, 0);

  const applySearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchApplied(searchDraft.trim());
    setPage(1);
  };

  const resetFilters = () => {
    setSearchDraft('');
    setSearchApplied('');
    setPeriodFilter('');
    setFilter('');
    setPage(1);
    load('');
  };

  const submitGen = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setGenerating(true);
    try {
      const res = await apiFetch<{ created: number; skipped: number }>('/erp/fees/generate-section', {
        method: 'POST',
        body: JSON.stringify(genForm),
      });
      setGenModal(false);
      setMsg(`Generated ${res.created} invoice(s), skipped ${res.skipped} duplicate(s).`);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate invoices');
    } finally {
      setGenerating(false);
    }
  };

  const submitPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payInv) return;
    setError('');
    setCollecting(true);
    try {
      const res = await apiFetch<{ payment: { receiptNo: string; amount: number; method: string; txReference: string | null } }>('/erp/fees/payments', {
        method: 'POST',
        body: JSON.stringify({ invoiceId: payInv.id, ...payForm }),
      });
      setReceipt({
        paymentId: (res.payment as { id?: string }).id,
        receiptNo: res.payment.receiptNo,
        studentName: isBn ? payInv.student.nameBn : payInv.student.nameEn,
        title: payInv.title,
        amount: res.payment.amount,
        method: res.payment.method,
        txRef: res.payment.txReference ?? undefined,
      });
      setPayInv(null);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment failed');
    } finally {
      setCollecting(false);
    }
  };

  const hasFilters = Boolean(searchApplied || periodFilter || filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Wallet className="h-6 w-6 text-brand-600" />
            {isBn ? 'ফি ও মানি রসিদ' : 'Fees, Billing & Money Receipts'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn ? 'নগদ, bKash, Nagad বা ব্যাংকে ফি আদায় করুন — ক্যাশবুকে অটো এন্ট্রি হবে!' : 'Collect Cash / bKash / Nagad / Bank payments with auto cashbook posting.'}
          </p>
        </div>
        {canGenerate && (
          <button type="button" onClick={() => setGenModal(true)} className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700">
            <Plus className="h-4 w-4" /> {isBn ? 'বাল্ক ইনভয়েস তৈরি' : 'Generate Section Invoices'}
          </button>
        )}
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 p-3 text-xs font-bold text-brand-800 dark:border-brand-900 dark:bg-brand-950/40 dark:text-brand-300">
          <Check className="h-4 w-4" /> {msg}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border surface p-4 shadow-card">
          <div className="text-xs text-muted">{isBn ? 'মোট আদায়' : 'Collected'}</div>
          <div className="mt-1 text-xl font-extrabold text-brand-700 dark:text-brand-300 sm:text-2xl">৳ {totalPaid.toLocaleString()}</div>
        </div>
        <div className="rounded-2xl border surface p-4 shadow-card">
          <div className="text-xs text-muted">{isBn ? 'মোট বকেয়া' : 'Outstanding Due'}</div>
          <div className="mt-1 text-xl font-extrabold text-rose-600 dark:text-rose-400 sm:text-2xl">৳ {totalDue.toLocaleString()}</div>
        </div>
        <div className="col-span-2 rounded-2xl border surface p-4 shadow-card sm:col-span-1">
          <div className="text-xs text-muted">{isBn ? 'ইনভয়েস সংখ্যা' : 'Invoices Found'}</div>
          <div className="mt-1 text-xl font-extrabold sm:text-2xl">{filteredInvoices.length}</div>
        </div>
      </div>

      {/* Filter Bar (explicit Search button — no wasted requests!) */}
      <form onSubmit={applySearch} className="rounded-2xl border surface p-4 shadow-card space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
            <input
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder={isBn ? 'শিক্ষার্থী নাম, ID বা ইনভয়েস নম্বর...' : 'Student name, ID, or invoice no...'}
              className="w-full rounded-xl border surface py-2 pl-9 pr-3 text-xs sm:text-sm outline-none focus:border-brand-500"
            />
          </div>
          <select
            aria-label={isBn ? 'মাস / পিরিয়ড' : 'Billing period'}
            value={periodFilter}
            onChange={(e) => {
              setPeriodFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border surface px-3 py-2 text-xs font-semibold sm:text-sm"
          >
            <option value="">{isBn ? 'সকল মাস / খাত' : 'All Periods'}</option>
            {periods.map((pr) => (
              <option key={pr} value={pr}>
                {pr === '2027-00' ? (isBn ? 'ভর্তি ও সেশন (2027)' : 'Admission (2027-00)') : pr}
              </option>
            ))}
          </select>
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700">
            <Search className="h-3.5 w-3.5" /> {isBn ? 'অনুসন্ধান' : 'Search'}
          </button>
          {hasFilters && (
            <button type="button" onClick={resetFilters} className="inline-flex items-center gap-1 rounded-xl border surface px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:text-rose-400">
              <RotateCcw className="h-3.5 w-3.5" /> {isBn ? 'রিসেট' : 'Reset'}
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['', 'UNPAID', 'PARTIAL', 'PAID'].map((st) => (
            <button
              key={st || 'ALL'}
              type="button"
              onClick={() => {
                setFilter(st);
                setPage(1);
                load(st);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${filter === st ? 'bg-brand-700 text-white shadow-sm' : 'border surface text-muted hover:border-brand-400'}`}
            >
              {st || (isBn ? 'সকল' : 'ALL')}
            </button>
          ))}
        </div>
      </form>

      {/* Compact Responsive Table (fits cleanly at 1280px with Action always visible!) */}
      <div className="overflow-hidden rounded-2xl border surface shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="surface-muted text-[10px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-3 py-3">{isBn ? 'ইনভয়েস' : 'Invoice'}</th>
                <th className="px-3 py-3">{isBn ? 'শিক্ষার্থী' : 'Student'}</th>
                <th className="px-3 py-3 text-right">{isBn ? 'মোট' : 'Net'}</th>
                <th className="px-3 py-3 text-right">{isBn ? 'জমা' : 'Paid'}</th>
                <th className="px-3 py-3 text-right">{isBn ? 'বাকি' : 'Due'}</th>
                <th className="px-3 py-3">{isBn ? 'অবস্থা' : 'Status'}</th>
                {canCollect && <th className="px-3 py-3 text-right">{isBn ? 'অ্যাকশন' : 'Action'}</th>}
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-muted">
                    <Loader2 className="mx-auto mb-2 h-5 w-5 animate-spin text-brand-600" />
                    {isBn ? 'ইনভয়েস লোড হচ্ছে...' : 'Loading invoices...'}
                  </td>
                </tr>
              ) : pagedInvoices.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-xs text-muted">
                    {isBn ? 'কোনো ইনভয়েস পাওয়া যায়নি।' : 'No matching invoices found.'}
                  </td>
                </tr>
              ) : (
                pagedInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-brand-50/30 dark:hover:bg-brand-950/20">
                    <td className="px-3 py-2.5">
                      <div className="font-mono text-[11px] font-bold whitespace-nowrap">{inv.invoiceNo}</div>
                      <div className="max-w-[200px] truncate text-[11px] text-muted">{inv.title}</div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="max-w-[160px] truncate font-bold">{isBn ? inv.student.nameBn : inv.student.nameEn}</div>
                      <div className="font-mono text-[10px] text-muted">{inv.student.studentCode}</div>
                    </td>
                    <td className="px-3 py-2.5 text-right font-semibold whitespace-nowrap">৳ {(inv.amountDue - inv.discount).toLocaleString()}</td>
                    <td className="px-3 py-2.5 text-right font-semibold text-brand-700 dark:text-brand-300 whitespace-nowrap">৳ {inv.amountPaid.toLocaleString()}</td>
                    <td className="px-3 py-2.5 text-right font-extrabold text-rose-600 dark:text-rose-400 whitespace-nowrap">৳ {inv.balance.toLocaleString()}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        inv.status === 'PAID'
                          ? 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300'
                          : inv.status === 'PARTIAL'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    {canCollect && (
                      <td className="px-3 py-2.5 text-right whitespace-nowrap">
                        {inv.balance > 0 ? (
                          <button
                            type="button"
                            onClick={() => {
                              setPayInv(inv);
                              setPayForm({ amount: inv.balance, method: 'CASH', txReference: '', note: '' });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-brand-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-brand-700"
                          >
                            <Banknote className="h-3.5 w-3.5" /> {isBn ? 'আদায়' : 'Collect'}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              const p = inv.payments.find((x) => !x.voidedAt) ?? inv.payments[0];
                              if (p) setReceipt({ paymentId: p.id, receiptNo: p.receiptNo, studentName: isBn ? inv.student.nameBn : inv.student.nameEn, title: inv.title, amount: p.amount, method: p.method, txRef: p.txReference ?? undefined, voided: Boolean(p.voidedAt) });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border surface px-2.5 py-1.5 text-[11px] font-bold hover:border-brand-500"
                          >
                            <Printer className="h-3.5 w-3.5" /> {isBn ? 'রসিদ' : 'Receipt'}
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredInvoices.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-2 border-t px-4 py-3 text-xs sm:flex-row dark:border-slate-800">
            <span className="text-muted">
              {isBn
                ? `${(page - 1) * FEES_PAGE_LIMIT + 1}–${Math.min(filteredInvoices.length, page * FEES_PAGE_LIMIT)} / মোট ${filteredInvoices.length}`
                : `Showing ${(page - 1) * FEES_PAGE_LIMIT + 1}–${Math.min(filteredInvoices.length, page * FEES_PAGE_LIMIT)} of ${filteredInvoices.length}`}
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

      {/* Generate Section Invoices Modal */}
      {genModal && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submitGen} className="max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">{isBn ? 'সেকশন ইনভয়েস তৈরি করুন' : 'Generate Monthly Section Invoices'}</h2><button type="button" onClick={() => { setError(''); setGenModal(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শ্রেণি ও সেকশন *' : 'Class & Section *'}</label>
              <select value={genForm.sectionId} onChange={(e) => setGenForm({ ...genForm, sectionId: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                {sections.map((s) => <option key={s.id} value={s.id}>{s.classLevel.nameEn} - {s.name} ({s.version.nameEn})</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'ফি-এর বিবরণ *' : 'Invoice Title *'}</label>
              <input required placeholder="e.g. Tuition Fee — February 2027" value={genForm.title} onChange={(e) => setGenForm({ ...genForm, title: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বিলিং মাস *' : 'Billing Month *'}</label>
                <input required placeholder="YYYY-MM" value={genForm.billingPeriod} onChange={(e) => setGenForm({ ...genForm, billingPeriod: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'পরিমাণ (৳) *' : 'Amount Due (৳) *'}</label>
                <input type="number" required min={1} placeholder="2500" value={genForm.amountDue} onChange={(e) => setGenForm({ ...genForm, amountDue: Number(e.target.value) })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
            </div>
            <button type="submit" disabled={generating} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {generating && <Loader2 className="h-4 w-4 animate-spin" />}
              {generating ? (isBn ? 'তৈরি হচ্ছে...' : 'Generating...') : (isBn ? 'ইনভয়েস তৈরি করুন' : 'Generate Invoices')}
            </button>
          </form>
        </div>
      )}

      {/* Collect Payment Modal */}
      {payInv && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submitPay} className="max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">{isBn ? 'ফি আদায়' : 'Collect Payment'} · {payInv.student.nameEn}</h2><button type="button" onClick={() => { setError(''); setPayInv(null); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div className="rounded-xl surface-muted p-3 text-xs">{isBn ? 'বকেয়া পরিমাণ:' : 'Balance due:'} <strong>৳ {payInv.balance}</strong></div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'আদায়কৃত পরিমাণ (৳) *' : 'Payment Amount (৳) *'}</label>
              <input type="number" required min={1} max={payInv.balance} value={payForm.amount} onChange={(e) => setPayForm({ ...payForm, amount: Number(e.target.value) })} className="w-full rounded-xl border surface px-3 py-2 text-sm font-bold" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'পেমেন্ট মাধ্যম *' : 'Payment Method *'}</label>
              <select value={payForm.method} onChange={(e) => setPayForm({ ...payForm, method: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                <option value="CASH">Cash</option><option value="BKASH">bKash</option><option value="NAGAD">Nagad</option><option value="ROCKET">Rocket</option><option value="BANK">Bank Deposit</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'TxID / রেফারেন্স (ঐচ্ছিক)' : 'TxID / Reference (optional)'}</label>
              <input placeholder="e.g. BK7X92DEMO" value={payForm.txReference} onChange={(e) => setPayForm({ ...payForm, txReference: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <button type="submit" disabled={collecting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {collecting && <Loader2 className="h-4 w-4 animate-spin" />}
              {collecting ? (isBn ? 'প্রসেস হচ্ছে...' : 'Processing...') : (isBn ? 'পেমেন্ট নিশ্চিত ও রসিদ ইস্যু করুন' : 'Confirm Payment & Issue Receipt')}
            </button>
          </form>
        </div>
      )}

      {/* Bilingual Dual-Copy Money Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="grid gap-6 sm:grid-cols-2">
              {(['STUDENT COPY / শিক্ষার্থী কপি', 'OFFICE COPY / অফিস কপি'] as const).map((copyLabel) => (
                <div key={copyLabel} className="rounded-2xl border-2 border-dashed border-brand-700/40 p-4">
                  <div className="text-center">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-brand-700 dark:text-brand-400">
                      {copyLabel}
                    </div>
                    <div className="mt-1 text-sm font-extrabold">
                      {isBn ? 'অ্যাডভান্স ইন্টারন্যাশনাল স্কুল' : 'Advance International School'}
                    </div>
                    <div className="text-xs font-bold">{isBn ? 'মানি রসিদ (Money Receipt)' : 'Money Receipt'}</div>
                    <div className="mt-1 font-mono text-[11px] text-muted">{receipt.receiptNo}</div>
                  </div>
                  <div className="mt-4 space-y-1.5 border-y py-3 text-xs dark:border-slate-800">
                    <div className="flex justify-between gap-2"><span className="text-muted">{isBn ? 'শিক্ষার্থী' : 'Student'}</span><strong className="text-right">{receipt.studentName}</strong></div>
                    <div className="flex justify-between gap-2"><span className="text-muted">{isBn ? 'খাত' : 'Fee Head'}</span><strong className="text-right">{receipt.title}</strong></div>
                    <div className="flex justify-between gap-2"><span className="text-muted">{isBn ? 'মাধ্যম' : 'Method'}</span><strong>{receipt.method}</strong></div>
                    {receipt.txRef && <div className="flex justify-between gap-2"><span className="text-muted">TxID</span><strong className="font-mono">{receipt.txRef}</strong></div>}
                    <div className="flex justify-between border-t pt-2 text-sm dark:border-slate-800">
                      <span>{isBn ? 'মোট পরিশোধিত' : 'Total Paid'}</span>
                      <strong className="text-brand-700 dark:text-brand-300">৳ {receipt.amount.toLocaleString()}</strong>
                    </div>
                  </div>
                  <div className="mt-8 flex justify-between text-[10px] font-bold text-muted">
                    <span className="border-t pt-1">{isBn ? 'অভিভাবক' : 'Guardian'}</span>
                    <span className="border-t pt-1">{isBn ? 'হিসাবরক্ষক' : 'Accountant'}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap gap-2 print:hidden">
              <button type="button" onClick={() => window.print()} className="flex-1 rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white"><Printer className="mr-1 inline h-3.5 w-3.5" /> {isBn ? 'রসিদ প্রিন্ট করুন' : 'Print Dual Copy'}</button>
              {canVoid && receipt.paymentId && !receipt.voided && (
                <button
                  type="button"
                  disabled={voiding}
                  onClick={async () => {
                    const reason = prompt('Reason for voiding/reversing this receipt:');
                    if (!reason || reason.trim().length < 3) return;
                    setVoiding(true);
                    try {
                      await apiFetch(`/erp/fees/payments/${receipt.paymentId}/void`, {
                        method: 'POST',
                        body: JSON.stringify({ reason }),
                      });
                      setReceipt(null);
                      setMsg(`Receipt ${receipt.receiptNo} voided & reversed in cashbook.`);
                      load();
                    } finally {
                      setVoiding(false);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-300 px-3 py-2.5 text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-60"
                >
                  {voiding && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Void
                </button>
              )}
              <button type="button" onClick={() => setReceipt(null)} className="rounded-xl border surface px-4 py-2.5 text-xs font-bold">{isBn ? 'বন্ধ' : 'Close'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
