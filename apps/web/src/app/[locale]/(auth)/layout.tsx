import type { Metadata } from 'next';
import Link from 'next/link';
import { GraduationCap } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { ThemeToggle } from '@/components/theme-toggle';
import { LangToggle } from '@/components/lang-toggle';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AuthLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-brand-50 via-white to-amber-50/40 dark:from-brand-950/40 dark:via-slate-950 dark:to-slate-900">
      <header className="flex h-16 items-center justify-between px-4 sm:px-8">
        <Link href={`/${locale}`} className="flex items-center gap-2 font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="hidden sm:inline">Advance International School</span>
        </Link>
        <div className="flex items-center gap-2">
          <LangToggle locale={locale} />
          <ThemeToggle />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center p-4">{children}</main>
    </div>
  );
}
