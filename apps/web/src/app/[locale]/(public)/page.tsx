import Link from 'next/link';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  Globe2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
} from 'lucide-react';
import { DEFAULT_CLASS_LEVELS, getMessages, type Locale } from '@ais/shared';

export default async function PublicHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const t = getMessages(locale);

  const highlights = [
    {
      icon: Globe2,
      title: locale === 'bn' ? 'বাংলা ও ইংরেজি ভার্সন' : 'Dual Version Excellence',
      desc:
        locale === 'bn'
          ? 'একই ক্যাম্পাসে এনসিটিবি অনুমোদিত বাংলা ও ইংরেজি ভার্সন।'
          : 'NCTB-aligned Bangla and English Version streams under one roof.',
    },
    {
      icon: ShieldCheck,
      title: locale === 'bn' ? 'নিরাপদ ও প্যারেন্ট-কন্ট্রোলড' : 'Child Safety & RBAC',
      desc:
        locale === 'bn'
          ? 'অভিভাবকের অনুমোদন ছাড়া কোনো সন্তানের ডেটা বা লগইন অ্যাক্সেস নেই।'
          : 'Verified pickup registry, parent-controlled student portal, and strict privacy.',
    },
    {
      icon: Smartphone,
      title: locale === 'bn' ? 'মোবাইল ফ্রেন্ডলি ও অ্যাপ রেডি' : 'Mobile-First & App Ready',
      desc:
        locale === 'bn'
          ? 'ফোন, ট্যাব বা কম্পিউটার—সব ডিভাইসে লাইট ও ডার্ক থিমে ব্যবহারযোগ্য।'
          : 'Smooth experience on every device with Light & Dark themes and upcoming mobile app.',
    },
  ];

  const sampleNotices = [
    {
      title:
        locale === 'bn'
          ? '২০২৭ শিক্ষাবর্ষে ভর্তি চলছে (প্লে থেকে ৫ম শ্রেণি)'
          : 'Admissions Open for Academic Year 2027 (Play to Class 5)',
      date: locale === 'bn' ? 'ডিসেম্বর ২০২৬' : 'December 2026',
      pinned: true,
    },
    {
      title:
        locale === 'bn'
          ? 'সাপ্তাহিক ছুটি: প্রতি শুক্রবার ও শনিবার'
          : 'Weekly Weekend Schedule: Friday & Saturday',
      date: locale === 'bn' ? 'একাডেমিক তথ্য' : 'Academic Info',
      pinned: false,
    },
  ];

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-gradient-to-br from-brand-50 via-white to-amber-50/60 dark:from-brand-950/50 dark:via-slate-950 dark:to-slate-900">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:items-center lg:px-8">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-100/70 px-3.5 py-1.5 text-xs font-semibold text-brand-800 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-300">
              <Sparkles className="h-3.5 w-3.5 text-gold-500" />
              {t.hero.badge}
            </span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              {t.hero.title}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              {t.hero.subtitle}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/${locale}/admission`}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-brand-600 px-6 py-3.5 text-sm font-bold text-white shadow-soft hover:bg-brand-700 transition"
              >
                {t.hero.ctaPrimary}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/${locale}/login`}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border surface px-6 py-3.5 text-sm font-bold hover:border-brand-500 transition"
              >
                {t.hero.ctaSecondary}
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-muted">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-600" />
                {locale === 'bn' ? 'প্লে – ৫ম শ্রেণি (৮টি লেভেল)' : 'Play – Class 5 (8 Levels)'}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-600" />
                {locale === 'bn' ? 'ইমেইল অথবা ফোনে লগইন' : 'Email or Phone Login'}
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-brand-600" />
                {locale === 'bn' ? 'লাইট ও ডার্ক থিম' : 'Light & Dark Theme'}
              </span>
            </div>
          </div>

          {/* Right Feature Card */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl border surface p-6 shadow-soft sm:p-8">
              <div className="mb-5 flex items-center justify-between">
                <div className="text-sm font-bold">
                  {locale === 'bn' ? 'ডিজিটাল পোর্টাল প্রবেশাধিকার' : 'Smart Digital Portals'}
                </div>
                <span className="rounded-full bg-gold-400/20 px-2.5 py-1 text-[11px] font-bold text-gold-600 dark:text-gold-400">
                  2027
                </span>
              </div>
              <div className="space-y-3">
                {[
                  {
                    icon: Users,
                    title: locale === 'bn' ? 'অভিভাবক পোর্টাল' : 'Parent Portal',
                    sub:
                      locale === 'bn'
                        ? 'হোমওয়ার্ক, হাজিরা, রেজাল্ট ও প্যারেন্ট কন্ট্রোল'
                        : 'Attendance, diary, results & kid portal control',
                  },
                  {
                    icon: Sparkles,
                    title: locale === 'bn' ? 'শিক্ষার্থী পোর্টাল (Play–5)' : 'Kids Portal (Play–5)',
                    sub:
                      locale === 'bn'
                        ? 'পিন লগইনসহ নিরাপদ ও সহজ পড়াশোনার জগৎ'
                        : 'PIN-protected, parent-controlled learning corner',
                  },
                  {
                    icon: BookOpen,
                    title: locale === 'bn' ? 'শিক্ষক ও অ্যাডমিন পোর্টাল' : 'Staff & Admin Portal',
                    sub:
                      locale === 'bn'
                        ? 'ডায়নামিক RBAC রোল ও পারমিশন ম্যানেজমেন্ট'
                        : 'Dynamic RBAC roles, scopes & verification queue',
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl border surface-muted p-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600/10 text-brand-700 dark:text-brand-300">
                      <item.icon className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="text-sm font-bold">{item.title}</div>
                      <div className="text-xs text-muted">{item.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
              <Link
                href={`/${locale}/register`}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-900 px-4 py-3 text-xs font-bold text-white hover:bg-brand-800 dark:bg-brand-600 dark:hover:bg-brand-500 transition"
              >
                {t.nav.parentRegister}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Versions & Classes */}
      <section id="versions" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {locale === 'bn' ? 'বাংলা ও ইংরেজি ভার্সন' : 'Bangla & English Version'}
          </h2>
          <p className="mt-3 text-sm text-muted sm:text-base">
            {locale === 'bn'
              ? 'প্লে থেকে ৫ম শ্রেণি পর্যন্ত প্রতিটি স্তরে যত্নশীল ও আনন্দময় পাঠদান।'
              : 'Structured, joyful learning across 8 levels from Play to Class 5.'}
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border surface p-6 shadow-card sm:p-8">
            <span className="inline-block rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
              {locale === 'bn' ? 'মাধ্যম ১' : 'Stream 1'}
            </span>
            <h3 className="mt-3 text-xl font-bold">{t.versions.banglaTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{t.versions.banglaDesc}</p>
          </div>
          <div className="rounded-3xl border surface p-6 shadow-card sm:p-8">
            <span className="inline-block rounded-full bg-gold-400/20 px-3 py-1 text-xs font-bold text-gold-600 dark:text-gold-400">
              {locale === 'bn' ? 'মাধ্যম ২' : 'Stream 2'}
            </span>
            <h3 className="mt-3 text-xl font-bold">{t.versions.englishTitle}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{t.versions.englishDesc}</p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {DEFAULT_CLASS_LEVELS.map((cls) => (
            <div
              key={cls.code}
              className="rounded-2xl border surface p-4 text-center shadow-card hover:border-brand-500 transition"
            >
              <div className="text-sm font-extrabold">
                {locale === 'bn' ? cls.nameBn : cls.nameEn}
              </div>
              <div className="mt-1 text-[11px] text-muted">
                {cls.isEarlyYears
                  ? locale === 'bn'
                    ? 'প্রারম্ভিক'
                    : 'Early Years'
                  : locale === 'bn'
                    ? 'প্রাথমিক'
                    : 'Primary'}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Highlights */}
      <section className="border-y surface-muted py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          {highlights.map((h) => (
            <div key={h.title} className="rounded-2xl border surface p-6 shadow-card">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white">
                <h.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-base font-bold">{h.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{h.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Public Notices */}
      <section id="notices" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold">
            <Bell className="h-6 w-6 text-brand-600" />
            {locale === 'bn' ? 'সাম্প্রতিক নোটিশ' : 'Latest Notices'}
          </h2>
          <Link
            href={`/${locale}/admission`}
            className="text-sm font-semibold text-brand-600 hover:underline"
          >
            {locale === 'bn' ? 'ভর্তি তথ্য →' : 'Admission info →'}
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {sampleNotices.map((n) => (
            <div key={n.title} className="rounded-2xl border surface p-5 shadow-card">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted">
                <Calendar className="h-3.5 w-3.5" />
                {n.date}
                {n.pinned && (
                  <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                    {locale === 'bn' ? 'গুরুত্বপূর্ণ' : 'Pinned'}
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-base font-bold">{n.title}</h3>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
