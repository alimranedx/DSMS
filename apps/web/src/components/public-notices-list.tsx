'use client';

import { useMemo, useState } from 'react';
import { NavLink } from './nav-link';
import { ArrowRight, Calendar, Search } from 'lucide-react';
import type { Locale } from '@ais/shared';

export interface PublicNoticeItem {
  id: string;
  slug: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  isPinned: boolean;
  publishedAt: string | null;
}

export function PublicNoticesList({
  locale,
  notices,
}: {
  locale: Locale;
  notices: PublicNoticeItem[];
}) {
  const isBn = locale === 'bn';
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'ALL' | 'PINNED'>('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return notices.filter((n) => {
      if (filter === 'PINNED' && !n.isPinned) return false;
      if (!q) return true;
      return (
        n.titleEn.toLowerCase().includes(q) ||
        n.titleBn.toLowerCase().includes(q) ||
        n.bodyEn.toLowerCase().includes(q) ||
        n.bodyBn.toLowerCase().includes(q)
      );
    });
  }, [notices, query, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              isBn ? 'নোটিশ বা ঘোষণা খুঁজুন...' : 'Search announcements...'
            }
            className="w-full rounded-2xl border surface py-2.5 pl-10 pr-4 text-sm outline-none focus:border-brand-500"
          />
        </div>
        <div className="flex gap-2">
          {(['ALL', 'PINNED'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-2xl px-4 py-2 text-xs font-bold transition ${
                filter === tab
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'border surface text-muted hover:border-brand-500'
              }`}
            >
              {tab === 'ALL'
                ? isBn
                  ? `সকল (${notices.length})`
                  : `All (${notices.length})`
                : isBn
                  ? `গুরুত্বপূর্ণ (${notices.filter((n) => n.isPinned).length})`
                  : `Pinned (${notices.filter((n) => n.isPinned).length})`}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border surface p-10 text-center text-sm text-muted">
          {isBn
            ? 'কোনো ঘোষণা খুঁজে পাওয়া যায়নি।'
            : 'No announcements matched your search.'}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {filtered.map((n) => (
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
                  <h2 className="mt-3 text-lg font-extrabold group-hover:text-brand-700 dark:group-hover:text-brand-300 transition">
                    {isBn ? n.titleBn : n.titleEn}
                  </h2>
                </NavLink>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">
                  {isBn ? n.bodyBn : n.bodyEn}
                </p>
              </div>

              <div className="mt-5 pt-2">
                <NavLink
                  href={`/${locale}/notices/${n.slug}`}
                  spinnerClassName="h-3.5 w-3.5 shrink-0 animate-spin"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-700 hover:underline dark:text-brand-400"
                >
                  {isBn ? 'সম্পূর্ণ ঘোষণা পড়ুন' : 'Read full announcement'}
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </NavLink>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
