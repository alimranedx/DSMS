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
      className="inline-flex h-9 items-center rounded-xl border surface px-3 text-xs font-semibold hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400 transition"
    >
      {locale === 'en' ? 'বাংলা' : 'EN'}
    </Link>
  );
}
