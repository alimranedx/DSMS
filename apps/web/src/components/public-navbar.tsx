'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Clock, GraduationCap, Menu, Phone, Sparkles, X } from 'lucide-react';
import { getMessages, type Locale } from '@ais/shared';
import { ThemeToggle } from './theme-toggle';
import { LangToggle } from './lang-toggle';

export function PublicNavbar({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const t = getMessages(locale);
  const isBn = locale === 'bn';

  const navLinks = [
    { href: `/${locale}`, label: t.nav.home },
    { href: `/${locale}#pathways`, label: isBn ? 'পাঠ্যক্রম' : 'Pathways' },
    { href: `/${locale}#versions`, label: isBn ? 'ভার্সন' : 'Versions' },
    { href: `/${locale}/results`, label: isBn ? 'রেজাল্ট' : 'Results' },
    { href: `/${locale}#notices`, label: t.nav.notices },
    { href: `/${locale}/contact`, label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40">
      {/* Top Utility Bar */}
      <div className="bg-brand-950 text-[11px] text-emerald-100/90">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 truncate">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3 w-3 text-gold-400" />
              <span className="hidden sm:inline">
                {isBn
                  ? 'অফিস: রবি – বৃহঃ, সকাল ৮:০০ – ৪:০০ · শুক্র–শনি সাপ্তাহিক ছুটি'
                  : 'Sun – Thu, 8:00 AM – 4:00 PM · Fri–Sat Weekend'}
              </span>
              <span className="sm:hidden">
                {isBn ? 'রবি–বৃহঃ · শুক্র–শনি বন্ধ' : 'Sun–Thu · Fri–Sat Closed'}
              </span>
            </span>
            <a
              href="tel:01700000000"
              className="hidden items-center gap-1 hover:text-white md:inline-flex"
            >
              <Phone className="h-3 w-3 text-gold-400" />
              01700-000000
            </a>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/${locale}/login`}
              className="inline-flex items-center gap-1 font-semibold hover:text-white transition"
            >
              <Sparkles className="h-3 w-3 text-gold-400" />
              {isBn ? 'স্টুডেন্ট / প্যারেন্ট পোর্টাল' : 'Parent & Kid Portal'}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Sticky Glass Header */}
      <div className="border-b border-stone-200/90 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-[#0b1320]/95 shadow-sm">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href={`/${locale}`} className="flex items-center gap-3 group">
            <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-900 text-white shadow-md ring-2 ring-gold-400/30 transition group-hover:scale-105">
              <GraduationCap className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <div className="text-sm font-extrabold tracking-tight sm:text-base">
                {t.schoolName}
              </div>
              <div className="hidden text-[11px] font-medium text-muted sm:block">
                {t.tagline}
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-5 lg:flex">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[13px] font-semibold text-muted hover:text-brand-700 dark:hover:text-brand-300 transition"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-2 md:flex">
            <LangToggle locale={locale} />
            <ThemeToggle />
            <Link
              href={`/${locale}/login`}
              className="rounded-xl border surface px-3.5 py-2 text-xs font-bold hover:border-brand-500 transition"
            >
              {t.nav.portalLogin}
            </Link>
            <Link
              href={`/${locale}/admission#apply-form`}
              className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-brand-700 to-brand-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:from-brand-800 hover:to-brand-700 transition"
            >
              {isBn ? 'ভর্তি আবেদন' : 'Apply Now'}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Mobile actions */}
          <div className="flex items-center gap-2 md:hidden">
            <LangToggle locale={locale} />
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border surface"
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile slide-down drawer */}
        {open && (
          <div className="border-t surface px-4 pb-5 pt-3 md:hidden">
            <nav className="flex flex-col gap-1">
              {navLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-brand-50 dark:hover:bg-brand-950/50 transition"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Link
                href={`/${locale}/login`}
                onClick={() => setOpen(false)}
                className="rounded-xl border surface px-3 py-2.5 text-center text-sm font-bold"
              >
                {t.nav.portalLogin}
              </Link>
              <Link
                href={`/${locale}/admission#apply-form`}
                onClick={() => setOpen(false)}
                className="rounded-xl bg-brand-700 px-3 py-2.5 text-center text-sm font-bold text-white"
              >
                {isBn ? 'ভর্তি আবেদন' : 'Apply Now'}
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
