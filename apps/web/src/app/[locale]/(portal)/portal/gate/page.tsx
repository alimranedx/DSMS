'use client';

import { useState, use } from 'react';
import { CheckCircle2, Loader2, QrCode, ShieldCheck, XCircle } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { Avatar } from '@/components/avatar';

interface VerifyResult {
  valid: boolean;
  message?: string;
  pickupPerson?: { fullName: string; relation: string; phone: string; photoUrl?: string | null; qrToken: string };
  student?: { studentCode: string; nameEn: string; nameBn: string; photoUrl?: string | null; classNameEn: string; sectionName: string; versionCode: string };
}

export default function GateVerifyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [token, setToken] = useState('AIS-PICKUP-DEMO-001');
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setVerifying(true);
    try {
      const res = await apiFetch<VerifyResult>(`/erp/gate/verify/${encodeURIComponent(token.trim())}`);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Verification failed');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-center">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600/10 text-brand-700 dark:text-brand-300">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <h1 className="mt-3 text-2xl font-extrabold">
          {isBn ? 'গেট পিকআপ পাস যাচাই' : 'Gate Pickup Pass Verification'}
        </h1>
        <p className="mt-1 text-xs text-muted">
          {isBn
            ? 'অভিভাবকের QR টোকেন কোড দিয়ে যাচাই করে তবেই শিশুকে ছুটি দিন।'
            : 'Enter or scan an authorized pickup token before releasing a child.'}
        </p>
      </div>

      <form onSubmit={verify} className="flex gap-2">
        <div className="relative flex-1">
          <QrCode className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
          <input
            required
            value={token}
            onChange={(e) => setToken(e.target.value.toUpperCase())}
            placeholder="AIS-PICKUP-DEMO-001"
            className="w-full rounded-xl border surface py-2.5 pl-9 pr-3 font-mono text-sm uppercase outline-none focus:border-brand-500"
          />
        </div>
        <button type="submit" disabled={verifying} className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
          {verifying && <Loader2 className="h-4 w-4 animate-spin" />}
          {verifying ? (isBn ? 'যাচাই হচ্ছে...' : 'Verifying...') : (isBn ? 'যাচাই করুন' : 'Verify')}
        </button>
      </form>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}

      {result && (
        <div className={`rounded-3xl border p-6 shadow-soft ${result.valid ? 'border-brand-400 bg-brand-50/60 dark:bg-brand-950/30' : 'border-rose-300 bg-rose-50/60 dark:bg-rose-950/30'}`}>
          {result.valid ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-lg font-extrabold text-brand-700 dark:text-brand-300">
                <CheckCircle2 className="h-6 w-6" /> AUTHORIZED PICKUP
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-2xl border surface p-4 text-sm">
                  <Avatar src={result.student?.photoUrl} name={result.student?.nameEn || 'S'} size="lg" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase text-muted">{isBn ? 'শিক্ষার্থী' : 'Student'}</div>
                    <div className="truncate font-extrabold">{isBn ? result.student?.nameBn : result.student?.nameEn}</div>
                    <div className="text-xs text-muted">{result.student?.studentCode} · {result.student?.classNameEn} ({result.student?.sectionName})</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 rounded-2xl border surface p-4 text-sm">
                  <Avatar src={result.pickupPerson?.photoUrl} name={result.pickupPerson?.fullName || 'P'} size="lg" />
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase text-muted">{isBn ? 'অনুমোদিত ব্যক্তি' : 'Authorized Person'}</div>
                    <div className="truncate font-extrabold">{result.pickupPerson?.fullName} ({result.pickupPerson?.relation})</div>
                    <div className="text-xs text-muted">{result.pickupPerson?.phone}</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-base font-extrabold text-rose-600">
              <XCircle className="h-6 w-6" /> {result.message || 'INVALID PASS — DO NOT RELEASE'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
