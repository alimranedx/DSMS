'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { NavLink } from '@/components/nav-link';

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [isBn, setIsBn] = useState(false);

  useEffect(() => {
    setIsBn(window.location.pathname.startsWith('/bn'));
    // Structured client-side error logging (can be forwarded to Sentry/Datadog in prod)
    console.error('[DSMS Error Boundary]', {
      path: window.location.pathname,
      digest: error.digest,
      message: error.message,
      timestamp: new Date().toISOString(),
    });
  }, [error]);

  const locale = isBn ? 'bn' : 'en';
  const showDetail = process.env.NODE_ENV !== 'production';

  return (
    <div className="flex min-h-[75vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-[2rem] border border-rose-200/80 surface p-8 text-center shadow-soft dark:border-rose-900/60 sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
          <AlertTriangle className="h-8 w-8" />
        </span>

        <div className="mt-5 text-xs font-extrabold uppercase tracking-[0.2em] text-rose-600 dark:text-rose-400">
          {isBn ? 'অপ্রত্যাশিত ত্রুটি' : 'Unexpected Error'}
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
          {isBn ? 'দুঃখিত, কিছু একটা সমস্যা হয়েছে' : 'Something went wrong'}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted">
          {isBn
            ? 'আমরা এই সমস্যাটি লগ করেছি। অনুগ্রহ করে আবার চেষ্টা করুন অথবা হোমপেজে ফিরে যান।'
            : 'We have logged this issue. Please try again or return to the home page.'}
        </p>

        {error.digest && (
          <div className="mt-4 inline-block rounded-lg surface-muted px-3 py-1 font-mono text-[11px] text-muted">
            {isBn ? 'রেফারেন্স কোড:' : 'Reference ID:'} {error.digest}
          </div>
        )}

        {showDetail && error.message && (
          <div className="mt-3 rounded-xl border border-rose-200/70 bg-rose-50/70 p-3 text-left font-mono text-[11px] text-rose-700 break-words dark:border-rose-900/50 dark:bg-rose-950/30 dark:text-rose-300">
            {error.message}
          </div>
        )}

        <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700 transition"
          >
            <RefreshCw className="h-4 w-4" />
            {isBn ? 'আবার চেষ্টা করুন' : 'Try Again'}
          </button>
          <NavLink
            href={`/${locale}`}
            spinnerClassName="h-4 w-4 animate-spin"
            className="inline-flex items-center justify-center gap-2 rounded-xl border surface px-5 py-2.5 text-sm font-bold hover:border-brand-500 transition"
          >
            <Home className="h-4 w-4" />
            {isBn ? 'হোমপেজ' : 'Home'}
          </NavLink>
        </div>
      </div>
    </div>
  );
}
