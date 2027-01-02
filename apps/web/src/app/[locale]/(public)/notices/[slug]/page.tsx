import { NavLink } from '@/components/nav-link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Bell, Calendar } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { NoticePrintButton } from '@/components/notice-print-button';
import type { PublicNoticeItem } from '@/components/public-notices-list';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

async function getNoticeBySlug(slug: string): Promise<PublicNoticeItem | null> {
  try {
    const res = await fetch(`${API_URL}/public/notices/${encodeURIComponent(slug)}`, {
      next: { revalidate: 15 },
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    return (await res.json()) as PublicNoticeItem;
  } catch {
    return null;
  }
}

async function getOtherNotices(excludeSlug: string): Promise<PublicNoticeItem[]> {
  try {
    const res = await fetch(`${API_URL}/public/notices?limit=4`, {
      next: { revalidate: 15 },
      signal: AbortSignal.timeout(2500),
    });
    if (!res.ok) return [];
    const list = (await res.json()) as PublicNoticeItem[];
    return list.filter((n) => n.slug !== excludeSlug).slice(0, 3);
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: raw, slug } = await params;
  const isBn = raw === 'bn';
  const notice = await getNoticeBySlug(slug);
  if (!notice) {
    return { title: isBn ? 'ঘোষণা পাওয়া যায়নি' : 'Announcement Not Found' };
  }
  const title = isBn ? notice.titleBn : notice.titleEn;
  const desc = (isBn ? notice.bodyBn : notice.bodyEn).replace(/\s+/g, ' ').slice(0, 155);
  return {
    title: `${title} | Advance International School`,
    description: desc,
    alternates: {
      languages: {
        en: `/en/notices/${slug}`,
        bn: `/bn/notices/${slug}`,
      },
    },
  };
}

export default async function PublicNoticeDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [notice, others] = await Promise.all([
    getNoticeBySlug(slug),
    getOtherNotices(slug),
  ]);

  if (!notice) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <NavLink
          href={`/${locale}/notices`}
          spinnerPlacement="start"
          spinnerClassName="h-3.5 w-3.5 shrink-0 animate-spin"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline dark:text-brand-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isBn ? 'সকল ঘোষণায় ফিরে যান' : 'Back to all announcements'}
        </NavLink>
        <NoticePrintButton label={isBn ? 'প্রিন্ট করুন' : 'Print Notice'} />
      </div>

      <article className="rounded-[2rem] border surface p-7 shadow-soft sm:p-10">
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-muted">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-600/10 px-3 py-1 font-bold text-brand-700 dark:text-brand-300">
            <Bell className="h-3 w-3" />
            {isBn ? 'অফিসিয়াল নোটিশ' : 'Official Notice'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-brand-600" />
            {notice.publishedAt
              ? new Date(notice.publishedAt).toLocaleDateString(
                  isBn ? 'bn-BD' : 'en-GB',
                  { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Dhaka' },
                )
              : isBn
                ? 'প্রকাশিত'
                : 'Published'}
          </span>
          {notice.isPinned && (
            <span className="rounded-full bg-gold-400/20 px-2.5 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-400">
              {isBn ? 'গুরুত্বপূর্ণ' : 'Pinned'}
            </span>
          )}
        </div>

        <h1
          className={`mt-5 text-2xl font-bold leading-snug sm:text-4xl ${
            isBn ? 'font-bn' : 'font-display'
          }`}
        >
          {isBn ? notice.titleBn : notice.titleEn}
        </h1>

        <div className="mt-7 border-t pt-7 text-sm leading-7 whitespace-pre-line text-slate-700 dark:border-slate-800 dark:text-slate-200 sm:text-base sm:leading-8">
          {isBn ? notice.bodyBn : notice.bodyEn}
        </div>
      </article>

      {others.length > 0 && (
        <section className="mt-12 print:hidden">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold">
              {isBn ? 'অন্যান্য সাম্প্রতিক ঘোষণা' : 'More Recent Announcements'}
            </h2>
            <NavLink
              href={`/${locale}/notices`}
              spinnerClassName="h-3.5 w-3.5 shrink-0 animate-spin"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline dark:text-brand-400"
            >
              {isBn ? 'সবগুলো দেখুন →' : 'View all →'}
            </NavLink>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {others.map((o) => (
              <NavLink
                key={o.id}
                href={`/${locale}/notices/${o.slug}`}
                spinnerPlacement="none"
                pendingClassName="border-brand-500 ring-2 ring-brand-500/20 opacity-85"
                className="group rounded-2xl border surface p-4 shadow-card hover:border-brand-400 transition"
              >
                <div className="text-[11px] text-muted">
                  {o.publishedAt
                    ? new Date(o.publishedAt).toLocaleDateString(
                        isBn ? 'bn-BD' : 'en-GB',
                        { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Asia/Dhaka' },
                      )
                    : ''}
                </div>
                <div className="mt-1.5 line-clamp-2 text-sm font-extrabold group-hover:text-brand-700 dark:group-hover:text-brand-300">
                  {isBn ? o.titleBn : o.titleEn}
                </div>
                <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 dark:text-brand-400">
                  {isBn ? 'পড়ুন' : 'Read'} <ArrowRight className="h-3 w-3" />
                </span>
              </NavLink>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
