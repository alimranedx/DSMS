'use client';

import { useEffect, useState, use } from 'react';
import { Banknote, CheckCircle2, Loader2, Plus, Wallet, X, XCircle } from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface LeaveRow {
  id: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: string;
  staff: { fullName: string };
}

interface PayrollRow {
  id: string;
  monthPeriod: string;
  basicSalary: number;
  allowance: number;
  festivalBonus: number;
  deduction: number;
  netPay: number;
  status: string;
  staff: { fullName: string };
}

export default function LeaveAndPayrollPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canApproveLeave = hasPermission(PERMISSIONS.HR_LEAVE_APPROVE);
  const canPreparePayroll = hasPermission(PERMISSIONS.HR_PAYROLL_PREPARE);
  const canPayPayroll = hasPermission(PERMISSIONS.HR_PAYROLL_APPROVE);

  const [tab, setTab] = useState<'payroll' | 'leaves'>('payroll');
  const [leaves, setLeaves] = useState<LeaveRow[]>([]);
  const [payroll, setPayroll] = useState<PayrollRow[]>([]);
  const [staff, setStaff] = useState<Array<{ id: string; fullName: string }>>([]);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [error, setError] = useState('');
  const [leaveForm, setLeaveForm] = useState({ leaveType: 'CASUAL', startDate: '2027-01-10', endDate: '2027-01-11', reason: '' });
  const [payForm, setPayForm] = useState({ staffUserId: '', monthPeriod: '2027-02', basicSalary: 18000, allowance: 2000, festivalBonus: 0, deduction: 0 });
  const [savingLeave, setSavingLeave] = useState(false);
  const [savingPayroll, setSavingPayroll] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = () => {
    apiFetch<LeaveRow[]>('/b2/leaves').then(setLeaves).catch(() => {});
    if (canPreparePayroll) apiFetch<PayrollRow[]>('/b2/payroll').then(setPayroll).catch(() => {});
  };

  useEffect(() => {
    load();
    if (canPreparePayroll) {
      apiFetch<typeof staff>('/b2/payroll/staff-options').then((st) => {
        setStaff(st);
        setPayForm((p) => ({ ...p, staffUserId: p.staffUserId || st[0]?.id || '' }));
      }).catch(() => {});
    }
  }, [canPreparePayroll]);

  const submitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavingLeave(true);
    try {
      await apiFetch('/b2/leaves', { method: 'POST', body: JSON.stringify(leaveForm) });
      setLeaveOpen(false);
      setLeaveForm((p) => ({ ...p, reason: '' }));
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit leave request');
    } finally {
      setSavingLeave(false);
    }
  };

  const submitPayroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavingPayroll(true);
    try {
      await apiFetch('/b2/payroll', { method: 'POST', body: JSON.stringify(payForm) });
      setPayOpen(false);
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save payroll draft');
    } finally {
      setSavingPayroll(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Wallet className="h-6 w-6 text-brand-600" />
            {isBn ? 'ছুটি ও মাসিক বেতন (ঈদ বোনাসসহ)' : 'Leave & Monthly Payroll'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn ? 'বেতন পরিশোধ করলে ক্যাশবুকে অটোমেটিক ব্যয় হিসেবে যুক্ত হবে।' : 'Marking salary PAID posts automatically to Accounts Cashbook.'}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => { setError(''); setLeaveOpen(true); }} className="inline-flex items-center gap-1 rounded-xl border surface px-3.5 py-2 text-xs font-bold hover:border-brand-400"><Plus className="h-3.5 w-3.5" /> {isBn ? 'ছুটির আবেদন' : 'Apply Leave'}</button>
          {canPreparePayroll && (
            <button type="button" onClick={() => { setError(''); setPayOpen(true); }} className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700"><Plus className="h-3.5 w-3.5" /> {isBn ? 'বেতন খসড়া যোগ' : 'Add Payroll'}</button>
          )}
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border surface p-4 shadow-card">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted">{isBn ? 'মোট মাসিক বেতন' : 'Total Net Payroll'}</div>
          <div className="mt-1 text-2xl font-extrabold text-brand-700 dark:text-brand-300">
            ৳ {payroll.reduce((sum, p) => sum + Number(p.netPay || 0), 0).toLocaleString()}
          </div>
        </div>
        <div className="rounded-2xl border surface p-4 shadow-card">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted">{isBn ? 'পরিশোধিত / খসড়া' : 'Paid / Draft'}</div>
          <div className="mt-1 text-2xl font-extrabold">
            {payroll.filter((p) => p.status === 'PAID').length} <span className="text-sm font-semibold text-muted">/ {payroll.filter((p) => p.status === 'DRAFT').length}</span>
          </div>
        </div>
        <div className="rounded-2xl border surface p-4 shadow-card">
          <div className="text-[11px] font-bold uppercase tracking-wider text-muted">{isBn ? 'অপেক্ষমাণ ছুটির আবেদন' : 'Pending Leaves'}</div>
          <div className="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
            {leaves.filter((l) => l.status === 'PENDING').length}
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        <button type="button" onClick={() => setTab('payroll')} className={`rounded-xl px-4 py-2 text-xs font-bold transition ${tab === 'payroll' ? 'bg-brand-700 text-white shadow-sm' : 'border surface text-muted hover:border-brand-400'}`}>{isBn ? `বেতন তালিকা (${payroll.length})` : `Payroll (${payroll.length})`}</button>
        <button type="button" onClick={() => setTab('leaves')} className={`rounded-xl px-4 py-2 text-xs font-bold transition ${tab === 'leaves' ? 'bg-brand-700 text-white shadow-sm' : 'border surface text-muted hover:border-brand-400'}`}>{isBn ? `ছুটির আবেদন (${leaves.length})` : `Leave Requests (${leaves.length})`}</button>
      </div>

      {tab === 'payroll' && (
        <div className="overflow-x-auto rounded-2xl border surface shadow-card">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="surface-muted text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3">{isBn ? 'শিক্ষক / স্টাফ' : 'Staff'}</th>
                <th className="px-4 py-3">{isBn ? 'মাস' : 'Month'}</th>
                <th className="px-4 py-3 text-right">{isBn ? 'মূল + ভাতা' : 'Basic+Allow'}</th>
                <th className="px-4 py-3 text-right">{isBn ? 'ঈদ বোনাস' : 'Eid Bonus'}</th>
                <th className="px-4 py-3 text-right">{isBn ? 'নিট বেতন' : 'Net Pay'}</th>
                <th className="px-4 py-3">{isBn ? 'অবস্থা' : 'Status'}</th>
                <th className="px-4 py-3 text-right" />
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-slate-800">
              {payroll.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-xs text-muted">{isBn ? 'এখনো কোনো বেতনের রেকর্ড নেই।' : 'No payroll records yet.'}</td></tr>
              )}
              {payroll.map((p) => (
                <tr key={p.id} className="hover:bg-brand-50/40 dark:hover:bg-brand-950/20">
                  <td className="px-4 py-3 font-bold">{p.staff.fullName}</td>
                  <td className="px-4 py-3 font-mono text-xs">{p.monthPeriod}</td>
                  <td className="px-4 py-3 text-right">৳ {(p.basicSalary + p.allowance).toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-semibold text-gold-600 dark:text-gold-400">৳ {p.festivalBonus.toLocaleString()}</td>
                  <td className="px-4 py-3 text-right font-extrabold">৳ {p.netPay.toLocaleString()}</td>
                  <td className="px-4 py-3"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${p.status === 'PAID' ? 'bg-brand-100 text-brand-800 dark:bg-brand-950/70 dark:text-brand-300' : 'surface-muted text-muted'}`}>{p.status}</span></td>
                  <td className="px-4 py-3 text-right">
                    {p.status === 'DRAFT' && canPayPayroll && (
                      <button
                        type="button"
                        disabled={busyId === `pay:${p.id}`}
                        onClick={async () => {
                          setBusyId(`pay:${p.id}`);
                          try {
                            await apiFetch(`/b2/payroll/${p.id}/pay`, { method: 'POST', body: JSON.stringify({ method: 'BANK' }) });
                            load();
                          } finally {
                            setBusyId(null);
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition"
                      >
                        {busyId === `pay:${p.id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Banknote className="h-3.5 w-3.5" />}
                        {isBn ? 'পরিশোধ' : 'Pay'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'leaves' && (
        <div className="space-y-3">
          {leaves.length === 0 && (
            <div className="rounded-2xl border surface p-8 text-center text-xs text-muted">{isBn ? 'কোনো ছুটির আবেদন নেই।' : 'No leave requests submitted yet.'}</div>
          )}
          {leaves.map((l) => (
            <div key={l.id} className="flex flex-col justify-between gap-3 rounded-2xl border surface p-5 shadow-card sm:flex-row sm:items-center">
              <div>
                <div className="font-bold">{l.staff.fullName} · <span className="text-brand-700 dark:text-brand-300">{l.leaveType}</span></div>
                <div className="text-xs text-muted">{l.startDate.slice(0, 10)} → {l.endDate.slice(0, 10)} · {l.reason}</div>
              </div>
              <div className="flex items-center gap-2">
                {l.status === 'PENDING' && canApproveLeave ? (
                  <>
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={async () => {
                        setBusyId(`approve:${l.id}`);
                        try {
                          await apiFetch(`/b2/leaves/${l.id}/review`, { method: 'PATCH', body: JSON.stringify({ status: 'APPROVED' }) });
                          load();
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition"
                    >
                      {busyId === `approve:${l.id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                      {isBn ? 'অনুমোদন' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      disabled={busyId !== null}
                      onClick={async () => {
                        setBusyId(`reject:${l.id}`);
                        try {
                          await apiFetch(`/b2/leaves/${l.id}/review`, { method: 'PATCH', body: JSON.stringify({ status: 'REJECTED' }) });
                          load();
                        } finally {
                          setBusyId(null);
                        }
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-300 px-3 py-1.5 text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-60 dark:border-rose-800 dark:text-rose-400 dark:hover:bg-rose-950/30 transition"
                    >
                      {busyId === `reject:${l.id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <XCircle className="h-3.5 w-3.5" />}
                      {isBn ? 'প্রত্যাখ্যান' : 'Reject'}
                    </button>
                  </>
                ) : (
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${l.status === 'APPROVED' ? 'bg-brand-100 text-brand-800 dark:bg-brand-950/70 dark:text-brand-300' : l.status === 'REJECTED' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'}`}>{l.status}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {leaveOpen && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submitLeave} className="max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">{isBn ? 'ছুটির আবেদন' : 'Apply Leave'}</h2><button type="button" onClick={() => { setError(''); setLeaveOpen(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'ছুটির ধরন *' : 'Leave Type *'}</label>
              <select value={leaveForm.leaveType} onChange={(e) => setLeaveForm({ ...leaveForm, leaveType: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                <option value="CASUAL">Casual</option><option value="SICK">Sick</option><option value="MATERNITY">Maternity</option><option value="FESTIVAL">Festival</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শুরুর তারিখ *' : 'From Date *'}</label>
                <input type="date" required value={leaveForm.startDate} onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শেষের তারিখ *' : 'To Date *'}</label>
                <input type="date" required value={leaveForm.endDate} onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'ছুটির কারণ *' : 'Reason *'}</label>
              <textarea required rows={2} placeholder={isBn ? 'ছুটির কারণ লিখুন...' : 'Explain reason for leave...'} value={leaveForm.reason} onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <button type="submit" disabled={savingLeave} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {savingLeave && <Loader2 className="h-4 w-4 animate-spin" />}
              {savingLeave ? (isBn ? 'জমা হচ্ছে...' : 'Submitting...') : (isBn ? 'আবেদন জমা দিন' : 'Submit Request')}
            </button>
          </form>
        </div>
      )}

      {payOpen && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submitPayroll} className="max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">{isBn ? 'বেতন খসড়া তৈরি করুন' : 'Create Payroll Draft'}</h2><button type="button" onClick={() => { setError(''); setPayOpen(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিক্ষক / স্টাফ *' : 'Staff Member *'}</label>
              <select value={payForm.staffUserId} onChange={(e) => setPayForm({ ...payForm, staffUserId: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                {staff.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বেতনের মাস *' : 'Month Period *'}</label>
              <input required placeholder="YYYY-MM" value={payForm.monthPeriod} onChange={(e) => setPayForm({ ...payForm, monthPeriod: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-xs font-semibold">Basic<input type="number" value={payForm.basicSalary} onChange={(e) => setPayForm({ ...payForm, basicSalary: Number(e.target.value) })} className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm" /></label>
              <label className="text-xs font-semibold">Allowance<input type="number" value={payForm.allowance} onChange={(e) => setPayForm({ ...payForm, allowance: Number(e.target.value) })} className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm" /></label>
              <label className="text-xs font-semibold">Eid Bonus<input type="number" value={payForm.festivalBonus} onChange={(e) => setPayForm({ ...payForm, festivalBonus: Number(e.target.value) })} className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm" /></label>
              <label className="text-xs font-semibold">Deduction<input type="number" value={payForm.deduction} onChange={(e) => setPayForm({ ...payForm, deduction: Number(e.target.value) })} className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm" /></label>
            </div>
            <button type="submit" disabled={savingPayroll} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {savingPayroll && <Loader2 className="h-4 w-4 animate-spin" />}
              {savingPayroll ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (isBn ? 'বেতন খসড়া সংরক্ষণ' : 'Save Payroll Draft')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
