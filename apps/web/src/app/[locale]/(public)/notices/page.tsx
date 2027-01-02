import { NavLink } from '@/components/nav-link';
import type { Metadata } from 'next';
import { ArrowLeft, Bell } from 'lucide-react';
import type { Locale } from '@ais/shared';
import {
  PublicNoticesList,
  type PublicNoticeItem,
} from '@/components/public-notices-list';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

async function getAllPublicNotices(): Promise<PublicNoticeItem[]> {
  try {
    const res = await fetch(`${API_URL}/public/notices?limit=100`, {
      next: { revalidate: 15 },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return [];
    return (await res.json()) as PublicNoticeItem[];
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const isBn = raw === 'bn';
  return {
    title: isBn
      ? 'সকল ঘোষণা ও নোটিশ | অ্যাডভান্স ইন্টারন্যাশনাল স্কুল'
      : 'All Announcements & Notices | Advance International School',
    description: isBn
      ? 'অ্যাডভান্স ইন্টারন্যাশনাল স্কুলের সকল প্রকাশিত নোটিশ, পরীক্ষার সময়সূচি ও জরুরি ঘোষণা।'
      : 'Browse all published notices, schedules, events, and updates from Advance International School.',
    alternates: {
      languages: {
        en: '/en/notices',
        bn: '/bn/notices',
      },
    },
  };
}

export default async function PublicNoticesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const notices = await getAllPublicNotices();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <NavLink
        href={`/${locale}#notices`}
        spinnerPlacement="start"
        spinnerClassName="h-3.5 w-3.5 shrink-0 animate-spin"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline dark:text-brand-400"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {isBn ? 'হোমপেজে ফিরে যান' : 'Back to home'}
      </NavLink>

      <div className="mt-4 mb-10">
        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-brand-700 dark:text-brand-400">
          <Bell className="h-3.5 w-3.5" />
          {isBn ? 'লাইভ নোটিশ বোর্ড' : 'Live Notice Board'}
        </span>
        <h1
          className={`mt-1 text-3xl font-bold sm:text-4xl ${
            isBn ? 'font-bn' : 'font-display'
          }`}
        >
          {isBn ? 'সকল ঘোষণা ও নোটিশ' : 'All Announcements'}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
          {isBn
            ? 'স্কুলের সকল প্রকাশিত নোটিশ, অনুষ্ঠান সূচি ও অভিভাবক নির্দেশিকা এক জায়গায় পড়ুন।'
            : 'Read every published school circular, event schedule, and parent guideline in one place.'}
        </p>
      </div>

      <PublicNoticesList locale={locale} notices={notices} />
    </div>
  );
}
