'use client';

import { useEffect, useRef, useState } from 'react';
import { NavLink } from './nav-link';
import {
  Bell,
  CalendarClock,
  CheckCircle2,
  Megaphone,
  UserCheck,
  UserPlus,
  Wallet,
} from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

interface NotificationItem {
  id: string;
  type: 'PARENT_REQUEST' | 'INQUIRY' | 'LEAVE' | 'FEE_DUE' | 'NOTICE';
  titleEn: string;
  titleBn: string;
  subtitleEn: string;
  subtitleBn: string;
  href: string;
  count?: number;
  createdAt?: string;
}

interface NotificationsPayload {
  badgeCount: number;
  totalItems: number;
  items: NotificationItem[];
}

const ICON_MAP: Record<NotificationItem['type'], { Icon: typeof Bell; cls: string }> = {
  PARENT_REQUEST: { Icon: UserCheck, cls: 'bg-sky-500/10 text-sky-600 dark:text-sky-400' },
  INQUIRY: { Icon: UserPlus, cls: 'bg-brand-600/10 text-brand-700 dark:text-brand-300' },
  LEAVE: { Icon: CalendarClock, cls: 'bg-purple-500/10 text-purple-600 dark:text-purple-400' },
  FEE_DUE: { Icon: Wallet, cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
  NOTICE: { Icon: Megaphone, cls: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' },
};

export function NotificationBell({ locale }: { locale: Locale }) {
  const isBn = locale === 'bn';
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<NotificationsPayload>({ badgeCount: 0, totalItems: 0, items: [] });
  const ref = useRef<HTMLDivElement>(null);

  const load = () => {
    apiFetch<NotificationsPayload>('/erp/notifications')
      .then(setData)
      .catch(() => {});
  };

  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => {
          const next = !open;
          setOpen(next);
          if (next) load();
        }}
        aria-label={isBn ? 'নোটিফিকেশন দেখুন' : 'View notifications'}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border surface text-muted hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400 transition"
      >
        <Bell className="h-4 w-4" />
        {data.badgeCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-extrabold text-white shadow-sm">
            {data.badgeCount > 99 ? '99+' : data.badgeCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border surface shadow-2xl sm:w-96 z-50">
          <div className="flex items-center justify-between border-b px-4 py-3 dark:border-slate-800">
            <div>
              <div className="text-sm font-extrabold">
                {isBn ? 'নোটিফিকেশন ও অ্যালার্ট' : 'Notifications'}
              </div>
              <div className="text-[11px] text-muted">
                {data.badgeCount > 0
                  ? isBn
                    ? `${data.badgeCount}টি কাজ অপেক্ষমাণ`
                    : `${data.badgeCount} actionable item(s)`
                  : isBn
                    ? 'কোনো জরুরি কাজ নেই'
                    : 'All caught up'}
              </div>
            </div>
            {data.badgeCount > 0 && (
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                {data.badgeCount} {isBn ? 'নতুন' : 'NEW'}
              </span>
            )}
          </div>

          <div className="max-h-96 divide-y overflow-y-auto dark:divide-slate-800">
            {data.items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 p-8 text-center text-xs text-muted">
                <CheckCircle2 className="h-6 w-6 text-brand-500" />
                {isBn ? 'কোনো নতুন নোটিফিকেশন নেই।' : 'No notifications right now.'}
              </div>
            ) : (
              data.items.map((item) => {
                const { Icon, cls } = ICON_MAP[item.type] || ICON_MAP.NOTICE;
                return (
                  <NavLink
                    key={item.id}
                    href={`/${locale}${item.href}`}
                    onClick={() => setOpen(false)}
                    spinnerClassName="h-3.5 w-3.5 shrink-0 animate-spin text-brand-600"
                    className="flex items-start gap-3 px-4 py-3 hover:bg-brand-50/50 dark:hover:bg-brand-950/30 transition"
                  >
                    <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${cls}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-extrabold">
                        {isBn ? item.titleBn : item.titleEn}
                      </div>
                      <div className="mt-0.5 text-[11px] text-muted">
                        {isBn ? item.subtitleBn : item.subtitleEn}
                      </div>
                    </div>
                  </NavLink>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
