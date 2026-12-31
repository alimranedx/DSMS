'use client';

import { useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Loader2, ShieldCheck, Ticket, UserPlus } from 'lucide-react';
import type { AuthTokenResponse, GuardianRelation, Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

type RegMode = 'claim' | 'child_info' | 'general';

export default function RegisterPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const router = useRouter();

  const [mode, setMode] = useState<RegMode>('claim');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [relation, setRelation] = useState<GuardianRelation>('FATHER');
  const [claimCode, setClaimCode] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [studentDob, setStudentDob] = useState('');
  const [brnLast4, setBrnLast4] = useState('');

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email.trim() && !phone.trim()) {
      setError(
        isBn
          ? 'ইমেইল অথবা ১১ ডিজিটের মোবাইল নম্বর—যেকোনো একটি অবশ্যই দিন।'
          : 'Please enter either an email address or a Bangladesh mobile number.',
      );
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'claim') {
        const res = await apiFetch<AuthTokenResponse>('/auth/register/parent-claim', {
          method: 'POST',
          body: JSON.stringify({ fullName, email, phone, password, claimCode, relation }),
        });
        router.push(`/${locale}${res.me.defaultDashboard}`);
      } else if (mode === 'child_info') {
        const res = await apiFetch<AuthTokenResponse & { message?: string }>(
          '/auth/register/parent-child',
          {
            method: 'POST',
            body: JSON.stringify({
              fullName,
              email,
              phone,
              password,
              relation,
              studentCode,
              studentDob,
              brnLast4,
            }),
          },
        );
        setSuccessMsg(
          res.message ||
            (isBn
              ? 'রেজিস্ট্রেশন সম্পন্ন! অফিস ভেরিফিকেশনের পর আপনার সন্তান যুক্ত হবে।'
              : 'Account created! Your child link is pending office verification.'),
        );
        setTimeout(() => router.push(`/${locale}${res.me.defaultDashboard}`), 1500);
      } else {
        const res = await apiFetch<AuthTokenResponse>('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ fullName, email, phone, password, preferredLocale: locale }),
        });
        router.push(`/${locale}${res.me.defaultDashboard}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-lg rounded-3xl border surface p-6 shadow-soft sm:p-8">
      <div className="text-center">
        <h1 className="text-2xl font-extrabold">
          {isBn ? 'নতুন অ্যাকাউন্ট রেজিস্ট্রেশন' : 'Create Your Account'}
        </h1>
        <p className="mt-1 text-xs text-muted">
          {isBn
            ? 'অ্যাডমিন ছাড়া সবাই ইমেইল অথবা মোবাইল নম্বর দিয়ে রেজিস্ট্রেশন করতে পারবেন।'
            : 'Register with either Email or Phone. Admin accounts cannot self-register.'}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-1.5 rounded-2xl border surface-muted p-1">
        {[
          { key: 'claim', icon: Ticket, label: isBn ? 'Claim Code' : 'Claim Code' },
          { key: 'child_info', icon: ShieldCheck, label: isBn ? 'সন্তানের তথ্য' : 'Child Info' },
          { key: 'general', icon: UserPlus, label: isBn ? 'সাধারণ' : 'General' },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setMode(tab.key as RegMode);
              setError('');
            }}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] font-bold transition sm:text-xs ${
              mode === tab.key ? 'surface bg-white shadow-sm dark:bg-slate-800' : 'text-muted'
            }`}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2.5 text-xs font-medium text-brand-800 dark:border-brand-900 dark:bg-brand-950/40 dark:text-brand-300">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {isBn ? 'পূর্ণ নাম' : 'Full Name'}
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={isBn ? 'মো. করিম রহমান' : 'Md. Karim Rahman'}
            className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              {isBn ? 'মোবাইল নম্বর (ঐচ্ছিক যদি ইমেইল দেন)' : 'Phone (or Email)'}
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              {isBn ? 'ইমেইল (ঐচ্ছিক যদি ফোন দেন)' : 'Email (or Phone)'}
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="parent@example.com"
              className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">
            {isBn ? 'পাসওয়ার্ড (ন্যূনতম ৬ অক্ষর)' : 'Password (min 6 chars)'}
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
          />
        </div>

        {mode !== 'general' && (
          <div>
            <label className="mb-1 block text-xs font-semibold">
              {isBn ? 'সন্তানের সাথে সম্পর্ক' : 'Relation to Student'}
            </label>
            <select
              value={relation}
              onChange={(e) => setRelation(e.target.value as GuardianRelation)}
              className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
            >
              <option value="FATHER">{isBn ? 'বাবা (Father)' : 'Father'}</option>
              <option value="MOTHER">{isBn ? 'মা (Mother)' : 'Mother'}</option>
              <option value="LOCAL_GUARDIAN">
                {isBn ? 'স্থানীয় অভিভাবক (Local Guardian)' : 'Local Guardian'}
              </option>
            </select>
          </div>
        )}

        {mode === 'claim' && (
          <div>
            <label className="mb-1 block text-xs font-semibold">
              {isBn ? 'Admission Claim Code (রসিদে প্রিন্ট করা)' : 'Admission Claim Code'}
            </label>
            <input
              type="text"
              required
              value={claimCode}
              onChange={(e) => setClaimCode(e.target.value.toUpperCase())}
              placeholder="AIS-DEMO-2027"
              className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm font-mono uppercase outline-none focus:border-brand-500"
            />
          </div>
        )}

        {mode === 'child_info' && (
          <div className="space-y-3 rounded-2xl border surface-muted p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {isBn ? 'Student ID' : 'Student ID'}
                </label>
                <input
                  type="text"
                  required
                  value={studentCode}
                  onChange={(e) => setStudentCode(e.target.value.toUpperCase())}
                  placeholder="AIS-2027-EV-001"
                  className="w-full rounded-xl border surface px-3 py-2 text-sm uppercase outline-none focus:border-brand-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">
                  {isBn ? 'সন্তানের জন্ম তারিখ' : 'Student Date of Birth'}
                </label>
                <input
                  type="date"
                  required
                  value={studentDob}
                  onChange={(e) => setStudentDob(e.target.value)}
                  className="w-full rounded-xl border surface px-3 py-2 text-sm outline-none focus:border-brand-500"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {isBn ? 'জন্ম নিবন্ধন (BRN) শেষ ৪ ডিজিট' : 'Birth Reg (BRN) Last 4 Digits'}
              </label>
              <input
                type="text"
                maxLength={4}
                inputMode="numeric"
                value={brnLast4}
                onChange={(e) => setBrnLast4(e.target.value.replace(/\D/g, ''))}
                placeholder="8901"
                className="w-full rounded-xl border surface px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isBn ? 'রেজিস্ট্রেশন সম্পন্ন করুন' : 'Complete Registration'}
        </button>
      </form>

      <div className="mt-6 border-t pt-4 text-center text-xs text-muted dark:border-slate-800">
        {isBn ? 'আগে থেকেই অ্যাকাউন্ট আছে?' : 'Already have an account?'}{' '}
        <Link href={`/${locale}/login`} className="font-bold text-brand-600 hover:underline">
          {isBn ? 'লগইন করুন' : 'Sign in'}
        </Link>
      </div>
    </div>
  );
}
