'use client';

import { useEffect, useState, use } from 'react';
import { CheckCircle2, Loader2, UserCheck, XCircle } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

interface LinkReq {
  id: string;
  submittedStudentCode: string;
  submittedDob: string;
  relation: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  autoMatched: boolean;
  guardian: { fullName: string; phone: string; email: string | null };
  student: {
    studentCode: string;
    nameEn: string;
    nameBn: string;
  } | null;
}

export default function ParentRequestsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [rows, setRows] = useState<LinkReq[]>([]);
  const [error, setError] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const load = () => {
    apiFetch<LinkReq[]>('/rbac/parent-link-requests')
      .then(setRows)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'));
  };

  useEffect(() => {
    load();
  }, []);

  const decide = async (id: string, decision: 'APPROVED' | 'REJECTED') => {
    setBusyKey(`${id}:${decision}`);
    try {
      await apiFetch(`/rbac/parent-link-requests/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          decision,
          canManageStudentLogin: decision === 'APPROVED',
        }),
      });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <UserCheck className="h-6 w-6 text-brand-600" />
          {isBn ? 'অভিভাবক লিংক ভেরিফিকেশন কিউ' : 'Parent Verification Queue'}
        </h1>
        <p className="text-sm text-muted">
          {isBn
            ? 'সন্তানের তথ্য দিয়ে রেজিস্ট্রেশন করা অনুরোধগুলো যাচাই করে অনুমোদন দিন।'
            : 'Review parent link requests before exposing any child information.'}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      {rows.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed surface p-12 text-center shadow-card">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-100 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
            <UserCheck className="h-6 w-6" />
          </span>
          <h3 className="mt-4 text-base font-extrabold">
            {isBn ? 'কোনো পেন্ডিং অনুরোধ নেই' : 'All Caught Up!'}
          </h3>
          <p className="mt-1 max-w-sm text-xs text-muted sm:text-sm">
            {isBn
              ? 'কোনো অভিভাবক সন্তানের তথ্য দিয়ে নতুন রেজিস্ট্রেশন করলে সেটি যাচাইয়ের জন্য এখানে দেখাবে।'
              : 'When parents register using child info (Student ID + DOB), requests will appear here for office verification.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div
              key={r.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border surface p-5 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold">{r.guardian.fullName}</span>
                  <span className="rounded-full surface-muted px-2 py-0.5 text-[11px] font-semibold">
                    {r.relation}
                  </span>
                  {r.autoMatched && (
                    <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[11px] font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                      {isBn ? 'তথ্য মিলেছে' : 'Matched'}
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted">
                  {r.guardian.phone || r.guardian.email} · Student ID:{' '}
                  <span className="font-mono font-semibold">{r.submittedStudentCode}</span>
                </div>
                {r.student && (
                  <div className="text-xs font-medium text-brand-700 dark:text-brand-300">
                    {isBn ? r.student.nameBn : r.student.nameEn}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                {r.status === 'PENDING' ? (
                  <>
                    <button
                      type="button"
                      disabled={busyKey !== null}
                      onClick={() => decide(r.id, 'APPROVED')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition"
                    >
                      {busyKey === `${r.id}:APPROVED` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                      {isBn ? 'অনুমোদন' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      disabled={busyKey !== null}
                      onClick={() => decide(r.id, 'REJECTED')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-300 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-60 dark:hover:bg-rose-950/30 transition"
                    >
                      {busyKey === `${r.id}:REJECTED` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <XCircle className="h-3.5 w-3.5" />}
                      {isBn ? 'বাতিল' : 'Reject'}
                    </button>
                  </>
                ) : (
                  <span className="rounded-full surface-muted px-3 py-1 text-xs font-bold">
                    {r.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
