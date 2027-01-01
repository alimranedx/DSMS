'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { Locale } from '@ais/shared';

export function LangToggle({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  const target: Locale = locale === 'en' ? 'bn' : 'en';
  const nextPath = pathname.replace(/^\/(en|bn)(?=\/|$)/, `/${target}`);

  return (
    <Link
      href={nextPath || `/${target}`}
      className="inline-flex h-9 items-center rounded-xl border border-stone-300 bg-white px-3 text-xs font-bold text-slate-800 shadow-sm hover:border-brand-500 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-brand-400 dark:hover:text-brand-300 transition"
    >
      {locale === 'en' ? 'বাংলা' : 'EN'}
    </Link>
  );
}
