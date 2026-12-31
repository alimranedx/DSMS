'use client';

import { useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { KeyRound, Loader2, Sparkles, UserCheck } from 'lucide-react';
import type { AuthTokenResponse, Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

export default function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const router = useRouter();

  const [mode, setMode] = useState<'account' | 'student'>('account');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res =
        mode === 'account'
          ? await apiFetch<AuthTokenResponse>('/auth/login', {
              method: 'POST',
              body: JSON.stringify({ identifier, password }),
            })
          : await apiFetch<AuthTokenResponse>('/auth/login/student-pin', {
              method: 'POST',
              body: JSON.stringify({ studentCode, pin }),
            });

      router.push(`/${locale}${res.me.defaultDashboard}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border surface p-6 shadow-soft sm:p-8">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold">
          {isBn ? 'পোর্টাল লগইন' : 'Sign in to AIS Portal'}
        </h1>
        <p className="mt-1 text-xs text-muted">
          {isBn
            ? 'ইমেইল অথবা মোবাইল নম্বর দিয়ে লগইন করুন (শিক্ষার্থীরা ID ও PIN)'
            : 'Use your email or Bangladesh phone number (students use ID + PIN)'}
        </p>
      </div>

      {/* Mode Switch */}
      <div className="mt-6 grid grid-cols-2 gap-1.5 rounded-2xl border surface-muted p-1">
        <button
          type="button"
          onClick={() => {
            setMode('account');
            setError('');
          }}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
            mode === 'account' ? 'surface bg-white shadow-sm dark:bg-slate-800' : 'text-muted'
          }`}
        >
          <UserCheck className="h-3.5 w-3.5" />
          {isBn ? 'অভিভাবক / স্টাফ' : 'Parent / Staff'}
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('student');
            setError('');
          }}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
            mode === 'student'
              ? 'bg-gold-400/20 text-gold-600 shadow-sm dark:text-gold-400'
              : 'text-muted'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          {isBn ? 'শিক্ষার্থী (PIN)' : 'Student (PIN)'}
        </button>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        {mode === 'account' ? (
          <>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">
                {isBn ? 'ইমেইল অথবা মোবাইল নম্বর' : 'Email or Phone Number'}
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="name@example.com or 017XXXXXXXX"
                className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">
                {isBn ? 'পাসওয়ার্ড' : 'Password'}
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              />
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">
                {isBn ? 'শিক্ষার্থী আইডি (Student ID)' : 'Student ID'}
              </label>
              <input
                type="text"
                required
                value={studentCode}
                onChange={(e) => setStudentCode(e.target.value.toUpperCase())}
                placeholder="AIS-2027-BV-301"
                className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm uppercase outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold">
                {isBn ? 'পিন (৪–৬ ডিজিট)' : '4–6 Digit PIN'}
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                required
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                placeholder="••••"
                className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm tracking-widest outline-none focus:border-brand-500"
              />
              <p className="mt-1.5 flex items-center gap-1 text-[11px] text-muted">
                <KeyRound className="h-3 w-3" />
                {isBn
                  ? 'অভিভাবক তার ড্যাশবোর্ড থেকে স্টুডেন্ট পিন চালু/বন্ধ করতে পারবেন।'
                  : 'Ask your parent to enable or reset your PIN from Parent Control.'}
              </p>
            </div>
          </>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60 transition"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isBn ? 'লগইন করুন' : 'Sign In'}
        </button>
      </form>

      <div className="mt-6 border-t pt-4 text-center text-xs text-muted dark:border-slate-800">
        {isBn ? 'নতুন অভিভাবক?' : 'New parent or guardian?'}{' '}
        <Link href={`/${locale}/register`} className="font-bold text-brand-600 hover:underline">
          {isBn ? 'রেজিস্ট্রেশন করুন' : 'Create an account'}
        </Link>
      </div>
    </div>
  );
}
