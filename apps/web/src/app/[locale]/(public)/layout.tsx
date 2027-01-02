import type { Metadata } from 'next';
import { NavLink } from '@/components/nav-link';
import { Clock, GraduationCap, Mail, MapPin, Phone } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { getMessages } from '@ais/shared';
import { PublicNavbar } from '@/components/public-navbar';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const t = getMessages(locale);

  return {
    title: `${t.schoolName} — ${t.tagline}`,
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
      images: ['/images/hero-campus.jpg'],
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
  const isBn = locale === 'bn';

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
    telephone: '+8801700000000',
    email: 'info@ais.edu.bd',
    openingHours: 'Su-Th 08:00-16:00',
  };

  return (
    <div className={`flex min-h-screen flex-col ${isBn ? 'font-bn' : 'font-sans'}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PublicNavbar locale={locale} />
      <main className="flex-1">{children}</main>

      {/* Rich Multi-Column International School Footer */}
      <footer className="bg-brand-950 text-emerald-100/85">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-700 text-white ring-2 ring-gold-400/40">
                <GraduationCap className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-extrabold text-white">{t.schoolName}</div>
                <div className="text-[11px] text-emerald-200/75">{t.tagline}</div>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-emerald-100/70">
              {isBn
                ? 'প্লে থেকে ৫ম শ্রেণি পর্যন্ত বাংলা ও ইংরেজি ভার্সনে নিরাপদ, আধুনিক ও আনন্দময় শিক্ষার বিশ্বস্ত প্রতিষ্ঠান।'
                : 'A trusted bilingual kindergarten and primary school nurturing confident, curious learners from Play to Class 5.'}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gold-400">
              {isBn ? 'একাডেমিক ও ভর্তি' : 'Academics & Admissions'}
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <NavLink href={`/${locale}#pathways`} spinnerClassName="h-3 w-3 animate-spin" className="inline-flex items-center gap-1.5 hover:text-white transition">
                  {isBn ? 'প্রারম্ভিক শিক্ষা (প্লে – কেজি)' : 'Early Years (Play – KG)'}
                </NavLink>
              </li>
              <li>
                <NavLink href={`/${locale}#pathways`} spinnerClassName="h-3 w-3 animate-spin" className="inline-flex items-center gap-1.5 hover:text-white transition">
                  {isBn ? 'প্রাথমিক শাখা (১ম – ৫ম শ্রেণি)' : 'Primary School (Class 1 – 5)'}
                </NavLink>
              </li>
              <li>
                <NavLink href={`/${locale}#versions`} spinnerClassName="h-3 w-3 animate-spin" className="inline-flex items-center gap-1.5 hover:text-white transition">
                  {isBn ? 'বাংলা ও ইংরেজি ভার্সন' : 'Bangla & English Version'}
                </NavLink>
              </li>
              <li>
                <NavLink href={`/${locale}/admission`} spinnerClassName="h-3 w-3 animate-spin" className="inline-flex items-center gap-1.5 hover:text-white transition">
                  {isBn ? 'ভর্তির নিয়মাবলি ও কাগজপত্র' : 'Admission Requirements'}
                </NavLink>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gold-400">
              {isBn ? 'ডিজিটাল পোর্টাল' : 'Digital Portals'}
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <NavLink href={`/${locale}/login`} spinnerClassName="h-3 w-3 animate-spin" className="inline-flex items-center gap-1.5 hover:text-white transition">
                  {isBn ? 'স্টাফ ও অ্যাডমিন লগইন' : 'Admin & Teacher Login'}
                </NavLink>
              </li>
              <li>
                <NavLink href={`/${locale}/register`} spinnerClassName="h-3 w-3 animate-spin" className="inline-flex items-center gap-1.5 hover:text-white transition">
                  {isBn ? 'অভিভাবক রেজিস্ট্রেশন (Claim Code)' : 'Parent Registration'}
                </NavLink>
              </li>
              <li>
                <NavLink href={`/${locale}/login`} spinnerClassName="h-3 w-3 animate-spin" className="inline-flex items-center gap-1.5 hover:text-white transition">
                  {isBn ? 'শিক্ষার্থী কিডস পোর্টাল (PIN)' : 'Student Kids Portal (PIN)'}
                </NavLink>
              </li>
              <li>
                <NavLink href={`/${locale}#notices`} spinnerClassName="h-3 w-3 animate-spin" className="inline-flex items-center gap-1.5 hover:text-white transition">
                  {isBn ? 'পাবলিক নোটিশ বোর্ড' : 'Public Notice Board'}
                </NavLink>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-gold-400">
              {isBn ? 'যোগাযোগ ও সময়' : 'Campus Contact'}
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-400" />
                <span>{isBn ? 'ঢাকা, বাংলাদেশ' : 'Dhaka, Bangladesh'}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-gold-400" />
                <span>01700-000000</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-gold-400" />
                <span>info@ais.edu.bd</span>
              </li>
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-400" />
                <span>
                  {isBn ? 'রবি–বৃহঃ · শুক্র–শনি বন্ধ' : 'Sun–Thu, 8:00 AM–4:00 PM (Fri–Sat Closed)'}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-emerald-900/80 py-5">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-[11px] text-emerald-200/60 sm:flex-row sm:px-6 lg:px-8">
            <span>
              © {new Date().getFullYear()} {t.schoolName}.{' '}
              {isBn ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}
            </span>
            <span>
              {isBn ? 'বাংলাদেশ · বাংলা ও ইংরেজি ভার্সন' : 'Bangladesh · Play to Class 5 · Bilingual'}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
