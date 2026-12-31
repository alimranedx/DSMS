import type { Metadata } from 'next';
import type { Locale } from '@ais/shared';
import { getMessages } from '@ais/shared';
import { PublicNavbar } from '@/components/public-navbar';
import Link from 'next/link';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const t = getMessages(locale);

  return {
    title: t.schoolName,
    description: t.hero.subtitle,
    alternates: {
      canonical: `/${locale}`,
      languages: { en: '/en', bn: '/bn' },
    },
    openGraph: {
      title: `${t.schoolName} — ${t.tagline}`,
      description: t.hero.subtitle,
      type: 'website',
      locale: locale === 'bn' ? 'bn_BD' : 'en_US',
    },
  };
}

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const t = getMessages(locale);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'School',
    name: 'Advance International School',
    alternateName: 'অ্যাডভান্স ইন্টারন্যাশনাল স্কুল',
    description: t.hero.subtitle,
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Dhaka',
      addressCountry: 'BD',
    },
    openingHours: 'Su-Th 08:00-16:00',
  };

  return (
    <div className={`flex min-h-screen flex-col ${locale === 'bn' ? 'font-bn' : 'font-sans'}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicNavbar locale={locale} />
      <main className="flex-1">{children}</main>
      <footer className="border-t surface py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div>
            <div className="font-bold">{t.schoolName}</div>
            <div className="text-xs text-muted">
              {locale === 'bn'
                ? 'সাপ্তাহিক ছুটি: শুক্রবার ও শনিবার · ঢাকা, বাংলাদেশ'
                : 'Weekend: Friday & Saturday · Dhaka, Bangladesh'}
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs font-medium text-muted">
            <Link href={`/${locale}/admission`} className="hover:text-brand-600">
              {t.nav.admission}
            </Link>
            <Link href={`/${locale}/contact`} className="hover:text-brand-600">
              {t.nav.contact}
            </Link>
            <Link href={`/${locale}/login`} className="hover:text-brand-600">
              {t.nav.portalLogin}
            </Link>
            <Link href={`/${locale}/register`} className="hover:text-brand-600">
              {t.nav.parentRegister}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
