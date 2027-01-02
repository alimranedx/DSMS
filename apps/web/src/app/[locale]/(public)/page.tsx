import { NavLink } from '@/components/nav-link';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Globe2,
  HeartHandshake,
  KeyRound,
  Lock,
  Quote,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  UserCheck,
  Users,
} from 'lucide-react';
import { DEFAULT_CLASS_LEVELS, getMessages, type Locale } from '@ais/shared';
import { AcademicTabs } from '@/components/academic-tabs';

interface PublicNotice {
  id: string;
  slug: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  isPinned: boolean;
  publishedAt: string | null;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

async function getPublicNotices(): Promise<PublicNotice[]> {
  try {
    const res = await fetch(`${API_URL}/public/notices?limit=5`, {
      next: { revalidate: 15 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return [];
    return (await res.json()) as PublicNotice[];
  } catch {
    return [];
  }
}

export default async function PublicHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const t = getMessages(locale);

  const liveNotices = await getPublicNotices();
  const hasMoreNotices = liveNotices.length > 4;
  const noticesToShow: PublicNotice[] =
    liveNotices.length > 0
      ? liveNotices.slice(0, 4)
      : [
          {
            id: 'fallback-1',
            slug: 'admission-open-2027',
            titleEn: 'Admissions Open for Academic Year 2027 (Play to Class 5)',
            titleBn: '২০২৭ শিক্ষাবর্ষে ভর্তি চলছে (প্লে থেকে ৫ম শ্রেণি)',
            bodyEn:
              'Advance International School welcomes applications for both Bangla Version and English Version.',
            bodyBn:
              'অ্যাডভান্স ইন্টারন্যাশনাল স্কুলে বাংলা ও ইংরেজি উভয় ভার্সনে ভর্তি আবেদন চলছে।',
            isPinned: true,
            publishedAt: '2026-12-01T00:00:00.000Z',
          },
        ];

  const bnDigits = ['০১', '০২', '০৩', '০৪', '০৫', '০৬', '০৭', '০৮'];

  const pillars = [
    {
      icon: Globe2,
      title: isBn ? 'বাংলা ও ইংরেজি ভার্সন' : 'Dual NCTB Versions',
      desc: isBn
        ? 'একই ক্যাম্পাসে বাংলা ও ইংরেজি ভার্সনের আলাদা সেকশন ও যত্নশীল পাঠদান।'
        : 'Dedicated Bangla & English Version streams aligned to Bangladesh curriculum.',
    },
    {
      icon: ShieldCheck,
      title: isBn ? 'নিরাপদ ক্যাম্পাস ও পিকআপ' : 'Verified Child Safety',
      desc: isBn
        ? 'অনুমোদিত অভিভাবক রেজিস্ট্রি ও অফিস-ভেরিফায়েড প্যারেন্ট অ্যাকাউন্ট।'
        : 'Authorized pickup registry, Claim Codes, and strict privacy controls.',
    },
    {
      icon: Smartphone,
      title: isBn ? 'স্মার্ট ডিজিটাল পোর্টাল' : 'Smart Digital Portals',
      desc: isBn
        ? 'অভিভাবক, শিক্ষক ও শিশুদের জন্য আলাদা মোবাইল-ফ্রেন্ডলি ড্যাশবোর্ড।'
        : 'Tailored workspaces for Admin, Teachers, Parents, and Kids — mobile ready.',
    },
    {
      icon: HeartHandshake,
      title: isBn ? 'আনন্দময় প্রাথমিক শিক্ষা' : 'Whole-Child Care',
      desc: isBn
        ? 'প্লে–কেজি থেকে নৈতিকতা, সৃজনশীলতা ও আত্মবিশ্বাসী যোগাযোগ দক্ষতা গঠন।'
        : 'Balancing academics, values, creativity, and joyful early-years discovery.',
    },
  ];

  const steps = [
    {
      num: isBn ? '০১' : '01',
      title: isBn ? 'ক্যাম্পাস ভিজিট ও তথ্য' : 'Visit & Inquire',
      desc: isBn
        ? 'রবি–বৃহঃ সকাল ৮টা–৪টায় ক্যাম্পাস ঘুরে দেখুন ও ভার্সন নির্বাচন করুন।'
        : 'Tour our classrooms Sun–Thu and choose Bangla or English Version.',
    },
    {
      num: isBn ? '০২' : '02',
      title: isBn ? 'কাগজপত্র জমা দিন' : 'Submit Documents',
      desc: isBn
        ? '১৭ ডিজিটের জন্ম নিবন্ধন (BRN), অভিভাবকের NID ও ছবি জমা দিন।'
        : 'Provide 17-digit BRN, parents’ NID copies, and student photos.',
    },
    {
      num: isBn ? '০৩' : '03',
      title: isBn ? 'বন্ধুত্বপূর্ণ পরিচিতি পর্ব' : 'Friendly Meet & Greet',
      desc: isBn
        ? 'শিশুর উপযোগী আনন্দময় কথা বলা ও প্রাথমিক প্রস্তুতি যাচাই।'
        : 'A relaxed, child-friendly interaction to place your child comfortably.',
    },
    {
      num: isBn ? '০৪' : '04',
      title: isBn ? 'ভর্তি ও Claim Code গ্রহণ' : 'Enroll & Activate Portal',
      desc: isBn
        ? 'রসিদে পাওয়া One-Time Claim Code দিয়ে সাথে সাথে প্যারেন্ট পোর্টাল চালু করুন।'
        : 'Activate your Parent Portal instantly using your admission Claim Code.',
    },
  ];

  const testimonials = [
    {
      quote: isBn
        ? 'আমার দুই সন্তান দুই ভার্সনে পড়ে—একজন প্লে ইংরেজি ভার্সনে, আরেকজন ৩য় শ্রেণি বাংলা ভার্সনে। একই অভিভাবক অ্যাকাউন্ট থেকে দুজনের সব কিছু দেখা যায়!'
        : 'Both my children study here—one in Play (English Version) and one in Class 3 (Bangla Version). One parent login keeps me connected to both effortlessly.',
      author: isBn ? 'মিসেস ফারহানা আহমেদ' : 'Mrs. Farhana Ahmed',
      role: isBn ? 'অভিভাবক · প্লে ও ৩য় শ্রেণি' : 'Parent · Play & Class 3',
    },
    {
      quote: isBn
        ? 'শিক্ষকদের যত্ন, পরিচ্ছন্ন পরিবেশ এবং নিরাপদ প্যারেন্ট-কন্ট্রোলড স্টুডেন্ট পোর্টাল আমাদের দারুণ নিশ্চয়তা দিয়েছে।'
        : 'The warmth of the teachers, sunlit classrooms, and parent-controlled Kids Portal give us genuine peace of mind every single morning.',
      author: isBn ? 'জনাব তানভীর হাসান' : 'Mr. Tanvir Hasan',
      role: isBn ? 'অভিভাবক · কেজি (ইংরেজি ভার্সন)' : 'Parent · KG (English Version)',
    },
  ];

  return (
    <div className="overflow-hidden">
      {/* 1. CINEMATIC FULL-BLEED EDITORIAL HERO */}
      <section className="relative min-h-[600px] overflow-hidden bg-brand-950 text-white sm:min-h-[680px] flex items-center">
        <img
          src="/images/hero-campus.jpg"
          alt="Joyful Bangladeshi students learning with their teacher at Advance International School"
          className="absolute inset-0 h-full w-full object-cover object-center scale-[1.01]"
        />
        {/* Luxury deep-emerald directional scrim for crystal-clear contrast */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(2,33,25,0.94) 0%, rgba(3,49,38,0.82) 48%, rgba(2,33,25,0.38) 100%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#022119]/80 via-transparent to-transparent" />

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-28 pt-16 sm:px-6 sm:pb-32 sm:pt-24 lg:px-8">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-300/60 bg-black/35 px-4 py-1.5 text-xs font-bold tracking-wide text-gold-300 backdrop-blur-md">
              <span className="h-2 w-2 rounded-full bg-gold-400 animate-pulse" />
              {t.hero.badge}
            </div>

            <h1
              className={`mt-6 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl ${
                isBn ? 'font-bn' : 'font-display'
              }`}
            >
              {isBn ? (
                <>
                  প্লে থেকে <span className="text-gold-300">৫ম শ্রেণি</span> পর্যন্ত আনন্দময় ও
                  বিশ্বমানের প্রাথমিক শিক্ষা
                </>
              ) : (
                <>
                  Inspiring Young Minds from{' '}
                  <span className="italic text-gold-300">Play</span> to{' '}
                  <span className="italic text-gold-300">Class 5</span>
                </>
              )}
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-emerald-50/90 sm:text-lg">
              {t.hero.subtitle}
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <NavLink
                href={`/${locale}/admission`}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gold-500 px-7 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg hover:bg-gold-400 transition"
              >
                {isBn ? 'ভর্তির আবেদন ও তথ্য' : 'Explore Admissions'}
                <ArrowRight className="h-4 w-4" />
              </NavLink>
              <NavLink
                href={`/${locale}/login`}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-md hover:bg-white/20 transition"
              >
                {t.hero.ctaSecondary}
              </NavLink>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Floating Stats Card Strip */}
      <section className="relative z-10 mx-auto -mt-16 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-4 rounded-3xl border surface p-6 shadow-2xl shadow-brand-950/10 sm:grid-cols-4 sm:p-7">
          {[
            { val: isBn ? '৮' : '8', lbl: isBn ? 'শ্রেণি (প্লে–৫ম)' : 'Levels (Play–Class 5)' },
            { val: isBn ? '২' : '2', lbl: isBn ? 'ভার্সন (বাংলা ও ইংরেজি)' : 'Bangla & English Versions' },
            { val: isBn ? '২' : '2', lbl: isBn ? 'দৈনিক শিফট (প্রভাতি/দিবা)' : 'Morning & Day Shifts' },
            { val: isBn ? 'শুক্র–শনি' : 'Fri–Sat', lbl: isBn ? 'সাপ্তাহিক ছুটি' : 'Weekly Weekend' },
          ].map((stat, i) => (
            <div
              key={stat.lbl}
              className={`text-center sm:text-left ${
                i !== 0 ? 'sm:border-l sm:pl-6 dark:border-slate-800' : ''
              }`}
            >
              <div
                className={`text-2xl font-extrabold text-brand-800 dark:text-brand-300 sm:text-3xl ${
                  isBn ? 'font-bn' : 'font-display'
                }`}
              >
                {stat.val}
              </div>
              <div className="mt-1 text-xs font-semibold text-muted">{stat.lbl}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. PRINCIPAL'S WELCOME LETTER */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="relative mx-auto w-full max-w-md lg:col-span-5">
            <div className="absolute -bottom-4 -right-4 h-full w-full rounded-[2rem] bg-gradient-to-br from-gold-400/35 to-brand-600/25" />
            <div className="relative overflow-hidden rounded-[2rem] border-4 border-white shadow-xl dark:border-slate-800">
              <img
                src="/images/principal-welcome.jpg"
                alt="Principal of Advance International School"
                className="aspect-[3/4] w-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-brand-700 dark:text-brand-400">
              <span className="h-px w-8 bg-gold-500" />
              {isBn ? 'অধ্যক্ষের বাণী' : 'Principal’s Welcome'}
            </span>
            <h2
              className={`mt-3 text-3xl font-bold leading-tight sm:text-4xl ${
                isBn ? 'font-bn' : 'font-display'
              }`}
            >
              {isBn
                ? '“প্রতিটি শিশুই একটি অনন্য সম্ভাবনা—আমাদের দায়িত্ব তাকে ভালোবাসা ও যত্নে গড়ে তোলা।”'
                : '“Every child arrives with natural wonder — our promise is to nurture it with care, values, and excellence.”'}
            </h2>
            <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
              {isBn
                ? 'অ্যাডভান্স ইন্টারন্যাশনাল স্কুলে আমরা বিশ্বাস করি, প্রাথমিক শিক্ষা শুধু পরীক্ষার নম্বর নয়; এটি শিশুর আত্মবিশ্বাস, নৈতিকতা, ভাষা দক্ষতা ও সৃজনশীল চিন্তার ভিত্তি। বাংলা ও ইংরেজি—উভয় ভার্সনেই অভিজ্ঞ শিক্ষকমণ্ডলী ও আধুনিক ডিজিটাল অভিভাবক সংযোগের মাধ্যমে প্রতিটি শিক্ষার্থীর অগ্রগতি যত্নের সাথে অনুসরণ করা হয়।'
                : 'At Advance International School, we believe primary education is far more than memorizing lessons. Across both our Bangla and English Version classrooms, we pair warm personal attention and strong Bangladeshi values with a transparent, modern digital platform that keeps every family connected.'}
            </p>

            <div className="mt-8 flex items-center gap-4 border-t pt-6 dark:border-slate-800">
              <div>
                <div className={`text-lg font-bold ${isBn ? 'font-bn' : 'font-display'}`}>
                  {isBn ? 'প্রধান শিক্ষক / অধ্যক্ষ' : 'Principal & Head of School'}
                </div>
                <div className="text-xs font-semibold text-muted">
                  {t.schoolName} · {isBn ? 'ঢাকা, বাংলাদেশ' : 'Dhaka, Bangladesh'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. INTERACTIVE ACADEMIC & VERSION EXPLORER */}
      <section id="pathways" className="border-y surface-muted py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-700 dark:text-brand-400">
              {isBn ? 'শিক্ষা স্তর ও ভার্সন' : 'Academic Pathways & Versions'}
            </span>
            <h2
              className={`mt-2 text-3xl font-bold tracking-tight sm:text-4xl ${
                isBn ? 'font-bn' : 'font-display'
              }`}
            >
              {isBn
                ? 'আপনার সন্তানের জন্য সঠিক বিভাগ নির্বাচন করুন'
                : 'Explore Every Stage & Language Stream'}
            </h2>
          </div>

          <AcademicTabs locale={locale} />

          {/* 8-Level Journey Strip */}
          <div id="versions" className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
            {DEFAULT_CLASS_LEVELS.map((cls, idx) => (
              <div
                key={cls.code}
                className="rounded-2xl border surface p-3.5 text-center shadow-sm hover:-translate-y-0.5 hover:border-brand-500 transition"
              >
                <div className="text-[10px] font-bold text-gold-600 dark:text-gold-400">
                  {isBn ? bnDigits[idx] : `0${idx + 1}`}
                </div>
                <div className="mt-0.5 text-sm font-extrabold">
                  {isBn ? cls.nameBn : cls.nameEn}
                </div>
                <div className="mt-0.5 text-[10px] text-muted">
                  {cls.isEarlyYears
                    ? isBn
                      ? 'প্রারম্ভিক'
                      : 'Early Years'
                    : isBn
                      ? 'প্রাথমিক'
                      : 'Primary'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CORE PILLARS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p) => (
            <div
              key={p.title}
              className="group rounded-3xl border surface p-6 shadow-card hover:-translate-y-1 hover:border-brand-400 hover:shadow-soft transition duration-200"
            >
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600/10 text-brand-700 group-hover:bg-brand-600 group-hover:text-white dark:text-brand-300 transition">
                <p.icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 text-base font-extrabold">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. CAMPUS LIFE BENTO GALLERY MOSAIC */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-700 dark:text-brand-400">
              {isBn ? 'ক্যাম্পাস জীবন' : 'Life at AIS'}
            </span>
            <h2 className={`mt-1 text-3xl font-bold sm:text-4xl ${isBn ? 'font-bn' : 'font-display'}`}>
              {isBn ? 'আমাদের আনন্দময় মুহূর্তগুলো' : 'Moments of Joy & Learning'}
            </h2>
          </div>
          <NavLink
            href={`/${locale}/admission`}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline dark:text-brand-400"
          >
            {isBn ? 'ক্যাম্পাস ভিজিটের আবেদন →' : 'Schedule a visit →'}
          </NavLink>
        </div>

        <div className="grid gap-4 md:grid-cols-12">
          <div className="group relative overflow-hidden rounded-3xl md:col-span-7">
            <img
              src="/images/campus-art.jpg"
              alt="Creative art and painting session at Advance International School"
              className="aspect-[16/10] h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 text-white">
              <div className="text-xs font-bold text-gold-300">
                {isBn ? 'সৃজনশীলতা' : 'Art & Creativity'}
              </div>
              <div className="text-sm font-bold">
                {isBn ? 'রঙ, ছবি আঁকা ও আনন্দময় দলগত কাজ' : 'Expressive art studios & joyful teamwork'}
              </div>
            </div>
          </div>

          <div className="grid gap-4 md:col-span-5">
            <div className="group relative overflow-hidden rounded-3xl">
              <img
                src="/images/early-years.jpg"
                alt="Early years discovery corner"
                className="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 text-xs font-bold text-white">
                {isBn ? 'প্লে ও নার্সারি কর্নার' : 'Play & Nursery Discovery'}
              </div>
            </div>
            <div className="group relative overflow-hidden rounded-3xl">
              <img
                src="/images/primary-classroom.jpg"
                alt="Engaged primary classroom"
                className="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 text-xs font-bold text-white">
                {isBn ? 'প্রাথমিক শ্রেণিকক্ষ (১ম–৫ম)' : 'Interactive Primary Classrooms'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CONNECTED DIGITAL ECOSYSTEM (Dark Emerald Feature Showcase) */}
      <section id="portals" className="bg-brand-950 py-20 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500/20 px-3 py-1 text-[11px] font-bold text-gold-300">
                <Sparkles className="h-3 w-3" />
                {isBn ? 'ডিজিটাল স্কুল ইকোসিস্টেম' : 'Connected School Platform'}
              </span>
              <h2
                className={`mt-4 text-3xl font-bold leading-tight sm:text-4xl ${
                  isBn ? 'font-bn' : 'font-display'
                }`}
              >
                {isBn
                  ? 'প্রতিটি অভিভাবক, শিক্ষক ও শিক্ষার্থীর জন্য স্মার্ট ওয়ার্কস্পেস'
                  : 'Seamless Connectivity for Every Family & Educator'}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-emerald-100/80 sm:text-base">
                {isBn
                  ? 'ইমেইল অথবা মোবাইল নম্বর দিয়ে লগইন, ডায়নামিক RBAC রোল কন্ট্রোল এবং অভিভাবক-নিয়ন্ত্রিত স্টুডেন্ট পোর্টাল—সবকিছু এক জায়গায়।'
                  : 'Email or phone sign-in for families and staff, dynamic RBAC security, and a safe parent-controlled Kids Portal — built for web today and React Native mobile next.'}
              </p>

              {/* Stylized Mini Preview Card */}
              <div className="mt-8 rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between text-xs text-emerald-100/80">
                  <span className="font-bold text-white">
                    {isBn ? 'অভিভাবক প্রিভিউ' : 'Parent Portal Snapshot'}
                  </span>
                  <span className="rounded-full bg-brand-500/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200">
                    {isBn ? 'ভেরিফায়েড' : 'Verified'}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl bg-brand-900/70 p-3">
                    <div className="font-bold text-white">{isBn ? 'আয়ান রহমান' : 'Ayaan Rahman'}</div>
                    <div className="text-emerald-200/85">{isBn ? 'প্লে · ইংরেজি ভার্সন' : 'Play · English Version'}</div>
                  </div>
                  <div className="rounded-2xl bg-brand-900/70 p-3">
                    <div className="font-bold text-white">{isBn ? 'তাসনিম রহমান' : 'Tasnim Rahman'}</div>
                    <div className="text-emerald-200/85">{isBn ? '৩য় শ্রেণি · বাংলা ভার্সন' : 'Class 3 · Bangla Version'}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
              {[
                {
                  icon: Lock,
                  title: isBn ? 'অ্যাডমিন ও RBAC' : 'Admin & Dynamic RBAC',
                  desc: isBn
                    ? '১৩টি রোল, ৬৭+ পারমিশন, লকড সুপার অ্যাডমিন ও অডিট লগ।'
                    : '13 roles, 67+ atomic permissions, locked owner role & full audit trail.',
                  href: `/${locale}/login`,
                },
                {
                  icon: BookOpen,
                  title: isBn ? 'শিক্ষক ওয়ার্কস্পেস' : 'Teacher Workspace',
                  desc: isBn
                    ? 'নিজ সেকশনের হাজিরা, ডায়েরি ও মার্কস এন্ট্রি।'
                    : 'Scoped strictly to assigned sections, diary & marks entry.',
                  href: `/${locale}/login`,
                },
                {
                  icon: Users,
                  title: isBn ? 'অভিভাবক পোর্টাল' : 'Parent Portal',
                  desc: isBn
                    ? 'Claim Code ও একাধিক সন্তান এক অ্যাকাউন্টে।'
                    : 'Instant Claim Code linking & multi-child sibling switching.',
                  href: `/${locale}/register`,
                },
                {
                  icon: KeyRound,
                  title: isBn ? 'কিডস পোর্টাল (PIN)' : 'Kids Portal (PIN)',
                  desc: isBn
                    ? 'অভিভাবক-নিয়ন্ত্রিত নিরাপদ ও রঙিন পড়াশোনার জগৎ।'
                    : 'Parent-controlled, ad-free learning corner for Play–Class 5.',
                  href: `/${locale}/login`,
                },
              ].map((card) => (
                <NavLink
                  key={card.title}
                  href={card.href}
                  spinnerPlacement="none"
                  pendingClassName="border-gold-400/70 bg-white/15 ring-2 ring-gold-400/30"
                  className="group rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur hover:border-gold-400/50 hover:bg-white/10 transition"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gold-500 text-slate-950">
                    <card.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-extrabold text-white">{card.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/75">{card.desc}</p>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-bold text-gold-300 group-hover:translate-x-1 transition">
                    {isBn ? 'প্রবেশ করুন' : 'Open Portal'} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. ADMISSIONS JOURNEY */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-extrabold uppercase tracking-widest text-brand-700 dark:text-brand-400">
            {isBn ? 'ভর্তি প্রক্রিয়া' : 'Admissions Journey'}
          </span>
          <h2 className={`mt-2 text-3xl font-bold sm:text-4xl ${isBn ? 'font-bn' : 'font-display'}`}>
            {isBn ? 'সহজ ৪ ধাপে ভর্তি সম্পন্ন করুন' : 'Four Simple Steps to Join AIS'}
          </h2>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <div key={s.num} className="rounded-3xl border surface p-6 shadow-card">
              <div
                className={`text-4xl font-bold text-gold-500/45 ${
                  isBn ? 'font-bn' : 'font-display'
                }`}
              >
                {s.num}
              </div>
              <h3 className="mt-2 text-base font-extrabold">{s.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8. LIVE PUBLIC NOTICES */}
      <section id="notices" className="border-y surface-muted py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-brand-700 dark:text-brand-400">
                <Bell className="h-3.5 w-3.5" />
                {isBn ? 'লাইভ নোটিশ বোর্ড' : 'Live Notice Board'}
              </span>
              <h2 className={`mt-1 text-3xl font-bold ${isBn ? 'font-bn' : 'font-display'}`}>
                {isBn ? 'সাম্প্রতিক ঘোষণা' : 'Latest Announcements'}
              </h2>
            </div>
            <NavLink
              href={`/${locale}/admission`}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline dark:text-brand-400"
            >
              {isBn ? 'ভর্তি নির্দেশিকা দেখুন →' : 'View admission details →'}
            </NavLink>
          </div>

          <div
            className={`mt-8 grid gap-5 ${
              noticesToShow.length === 1 ? 'md:grid-cols-1' : 'md:grid-cols-2'
            }`}
          >
            {noticesToShow.map((n) => (
              <div
                key={n.id}
                className="group flex flex-col justify-between rounded-3xl border surface p-6 shadow-card transition hover:-translate-y-0.5 hover:border-brand-400"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-muted">
                    <Calendar className="h-3.5 w-3.5 text-brand-600" />
                    <span>
                      {n.publishedAt
                        ? new Date(n.publishedAt).toLocaleDateString(
                            isBn ? 'bn-BD' : 'en-GB',
                            { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Dhaka' },
                          )
                        : isBn
                          ? 'নোটিশ'
                          : 'Announcement'}
                    </span>
                    {n.isPinned && (
                      <span className="rounded-full bg-gold-400/20 px-2.5 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-400">
                        {isBn ? 'গুরুত্বপূর্ণ' : 'Pinned'}
                      </span>
                    )}
                  </div>
                  <NavLink href={`/${locale}/notices/${n.slug}`} spinnerPlacement="none" className="block">
                    <h3 className="mt-3 text-lg font-extrabold group-hover:text-brand-700 dark:group-hover:text-brand-300 transition">
                      {isBn ? n.titleBn : n.titleEn}
                    </h3>
                  </NavLink>
                  <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-muted">
                    {isBn ? n.bodyBn : n.bodyEn}
                  </p>
                </div>

                <div className="mt-4 pt-2">
                  <NavLink
                    href={`/${locale}/notices/${n.slug}`}
                    spinnerClassName="h-3.5 w-3.5 shrink-0 animate-spin"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline dark:text-brand-400"
                  >
                    {isBn ? 'বিস্তারিত দেখুন' : 'View details'}
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </NavLink>
                </div>
              </div>
            ))}
          </div>

          {hasMoreNotices && (
            <div className="mt-8 text-center">
              <NavLink
                href={`/${locale}/notices`}
                className="inline-flex items-center gap-2 rounded-2xl border border-brand-600/30 bg-white px-6 py-3 text-sm font-bold text-brand-700 shadow-sm hover:border-brand-600 hover:bg-brand-600 hover:text-white dark:bg-slate-900 dark:text-brand-300 dark:hover:bg-brand-600 dark:hover:text-white transition"
              >
                {isBn ? 'সকল ঘোষণা দেখুন' : 'View all announcements'}
                <ArrowRight className="h-4 w-4" />
              </NavLink>
            </div>
          )}
        </div>
      </section>

      {/* 9. PARENT VOICES */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {testimonials.map((tm) => (
            <div key={tm.author} className="rounded-3xl border surface p-7 shadow-card sm:p-10">
              <div className="flex items-center justify-between">
                <Quote className="h-8 w-8 text-gold-500/70" />
                <div className="flex gap-0.5 text-gold-400">
                  {[0, 1, 2, 3, 4].map((s) => (
                    <Star key={s} className="h-4 w-4 fill-gold-400" />
                  ))}
                </div>
              </div>
              <p className="mt-4 text-base font-medium leading-relaxed sm:text-lg">
                “{tm.quote}”
              </p>
              <div className="mt-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600/15 font-extrabold text-brand-700 dark:text-brand-300">
                  <UserCheck className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-sm font-bold">{tm.author}</div>
                  <div className="text-xs text-muted">{tm.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 10. FINAL LUXURY CTA BANNER */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand-800 via-brand-900 to-[#022119] px-6 py-14 text-center text-white shadow-2xl sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold-400/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-emerald-400/15 blur-3xl" />
          <ClipboardCheck className="mx-auto h-10 w-10 text-gold-400" />
          <h2
            className={`mx-auto mt-4 max-w-2xl text-3xl font-bold sm:text-4xl ${
              isBn ? 'font-bn' : 'font-display'
            }`}
          >
            {isBn
              ? '২০২৭ শিক্ষাবর্ষে আপনার সন্তানের আসন নিশ্চিত করুন'
              : 'Begin Your Child’s Journey at Advance International School'}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-emerald-100/85 sm:text-base">
            {isBn
              ? 'ভর্তির তথ্য জানুন অথবা অভিভাবক অ্যাকাউন্ট তৈরি করে ডিজিটাল পোর্টালে যুক্ত হন।'
              : 'Explore admissions for Play to Class 5 (Bangla & English Version) or activate your Parent Portal today.'}
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <NavLink
              href={`/${locale}/admission`}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gold-500 px-8 py-3.5 text-sm font-extrabold text-slate-950 hover:bg-gold-400 transition"
            >
              {isBn ? 'ভর্তি নির্দেশিকা' : 'Admission Guide'}
              <ArrowRight className="h-4 w-4" />
            </NavLink>
            <NavLink
              href={`/${locale}/register`}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-white/60 bg-white px-8 py-3.5 text-sm font-extrabold text-brand-950 shadow-lg hover:bg-emerald-50 transition"
            >
              {t.nav.parentRegister}
            </NavLink>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-5 text-xs text-emerald-100/75">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-gold-400" />
              {isBn ? 'প্লে থেকে ৫ম শ্রেণি' : 'Play to Class 5'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-gold-400" />
              {isBn ? 'বাংলা ও ইংরেজি ভার্সন' : 'Bangla & English Version'}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
