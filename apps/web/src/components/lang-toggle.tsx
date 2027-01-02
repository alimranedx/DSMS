'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { useNavigationProgress } from './navigation-progress';

export function LangToggle({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  const target: Locale = locale === 'en' ? 'bn' : 'en';
  const nextPath = pathname.replace(/^\/(en|bn)(?=\/|$)/, `/${target}`) || `/${target}`;
  const { isHrefPending, startNavigation } = useNavigationProgress();
  const pending = isHrefPending(nextPath);

  return (
    <Link
      href={nextPath}
      onClick={() => startNavigation(nextPath)}
      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 text-xs font-bold text-slate-800 shadow-sm hover:border-brand-500 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-brand-400 dark:hover:text-brand-300 transition"
    >
      {pending && <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-600 dark:text-brand-400" />}
      <span>{locale === 'en' ? 'বাংলা' : 'EN'}</span>
    </Link>
  );
}
