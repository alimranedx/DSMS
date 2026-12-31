'use client';

import { useState } from 'react';
import Link from 'next/link';
import { GraduationCap, Menu, X } from 'lucide-react';
import { getMessages, type Locale } from '@ais/shared';
import { ThemeToggle } from './theme-toggle';
import { LangToggle } from './lang-toggle';

export function PublicNavbar({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const t = getMessages(locale);

  const navLinks = [
    { href: `/${locale}`, label: t.nav.home },
    { href: `/${locale}#versions`, label: t.nav.academics },
    { href: `/${locale}/admission`, label: t.nav.admission },
    { href: `/${locale}#notices`, label: t.nav.notices },
    { href: `/${locale}/contact`, label: t.nav.contact },
  ];

  return (
    <header className="sticky top-0 z-40 border-b surface/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href={`/${locale}`} className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-bold tracking-tight sm:text-base">{t.schoolName}</div>
            <div className="hidden text-[11px] text-muted sm:block">{t.tagline}</div>
          </div>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-muted hover:text-brand-600 dark:hover:text-brand-400 transition"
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
            className="rounded-xl border surface px-3.5 py-2 text-xs font-semibold hover:border-brand-500 transition"
          >
            {t.nav.portalLogin}
          </Link>
          <Link
            href={`/${locale}/register`}
            className="rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-brand-700 transition"
          >
            {t.nav.parentRegister}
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
                className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-brand-50 dark:hover:bg-brand-950/50 transition"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link
              href={`/${locale}/login`}
              onClick={() => setOpen(false)}
              className="rounded-xl border surface px-3 py-2.5 text-center text-sm font-semibold"
            >
              {t.nav.portalLogin}
            </Link>
            <Link
              href={`/${locale}/register`}
              onClick={() => setOpen(false)}
              className="rounded-xl bg-brand-600 px-3 py-2.5 text-center text-sm font-semibold text-white"
            >
              {t.nav.parentRegister}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
