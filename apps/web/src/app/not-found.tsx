'use client';

import { useEffect, useState } from 'react';
import { ArrowLeft, Compass, Home, LayoutDashboard } from 'lucide-react';
import { NavLink } from '@/components/nav-link';

export default function RootNotFound() {
  const [isBn, setIsBn] = useState(false);

  useEffect(() => {
    setIsBn(window.location.pathname.startsWith('/bn'));
  }, []);

  const locale = isBn ? 'bn' : 'en';

  return (
    <div className="flex min-h-screen items-center justify-center bg-[rgb(var(--bg))] px-4 py-12">
      <div className="w-full max-w-lg rounded-[2rem] border surface p-8 text-center shadow-soft sm:p-10">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600/10 text-brand-700 dark:text-brand-300">
          <Compass className="h-8 w-8" />
        </span>

        <div className="mt-5 text-xs font-extrabold uppercase tracking-[0.2em] text-gold-600 dark:text-gold-400">
          {isBn ? 'ত্রুটি ৪০৪' : 'Error 404'}
        </div>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {isBn ? 'পৃষ্ঠাটি খুঁজে পাওয়া যায়নি' : 'Page Not Found'}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-muted">
          {isBn
            ? 'আপনি যে পৃষ্ঠাটি খুঁজছেন সেটি সরানো হয়েছে, মুছে ফেলা হয়েছে অথবা ঠিকানাটি সঠিক নয়।'
            : 'The page you are looking for may have been moved, removed, or the address might be incorrect.'}
        </p>

        <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
          <NavLink
            href={`/${locale}`}
            spinnerClassName="h-4 w-4 animate-spin"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700 transition"
          >
            <Home className="h-4 w-4" />
            {isBn ? 'হোমপেজে যান' : 'Go to Home'}
          </NavLink>
          <NavLink
            href={`/${locale}/login`}
            spinnerClassName="h-4 w-4 animate-spin"
            className="inline-flex items-center justify-center gap-2 rounded-xl border surface px-5 py-2.5 text-sm font-bold hover:border-brand-500 transition"
          >
            <LayoutDashboard className="h-4 w-4" />
            {isBn ? 'পোর্টাল লগইন' : 'Portal Login'}
          </NavLink>
        </div>

        <button
          type="button"
          onClick={() => window.history.back()}
          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-brand-700 dark:hover:text-brand-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isBn ? 'আগের পৃষ্ঠায় ফিরে যান' : 'Go back to previous page'}
        </button>
      </div>
    </div>
  );
}
