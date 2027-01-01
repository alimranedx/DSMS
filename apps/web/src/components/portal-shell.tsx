'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Award,
  Bell,
  BookOpen,
  CalendarCheck,
  ChevronDown,
  ClipboardList,
  GraduationCap,
  KeyRound,
  Landmark,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserCog,
  UserPlus,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { Locale, MenuTreeNode } from '@ais/shared';
import { getMessages } from '@ais/shared';
import { useAuth } from './auth-provider';
import { ThemeToggle } from './theme-toggle';
import { LangToggle } from './lang-toggle';
import { NotificationBell } from './notification-bell';
import { Avatar } from './avatar';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Award,
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  Landmark,
  LayoutDashboard,
  NotebookPen,
  UserCog,
  Users,
  Wallet,
  ShieldCheck,
  Sparkles,
  GraduationCap,
  UserCheck,
  UserPlus,
  Lock,
  KeyRound,
};

function MenuIcon({ name, className }: { name: string | null; className?: string }) {
  const Icon = (name && ICON_MAP[name]) || LayoutDashboard;
  return <Icon className={className} />;
}

export function PortalShell({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const { me, loading, logout, switchRole } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const pathname = usePathname() || '';
  const router = useRouter();
  const t = getMessages(locale);

  // Clear route transition indicator as soon as the new page arrives
  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  // Safety timeout if navigation is cancelled or returns same path
  useEffect(() => {
    if (!pendingHref) return;
    const timer = setTimeout(() => setPendingHref(null), 10000);
    return () => clearTimeout(timer);
  }, [pendingHref]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-200 border-t-brand-600" />
          <p className="text-sm text-muted">
            {locale === 'bn' ? 'লোড হচ্ছে...' : 'Loading workspace...'}
          </p>
        </div>
      </div>
    );
  }

  if (!me) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border surface p-8 text-center shadow-soft">
          <GraduationCap className="mx-auto h-10 w-10 text-brand-600" />
          <h1 className="mt-4 text-xl font-bold">
            {locale === 'bn' ? 'লগইন প্রয়োজন' : 'Sign in required'}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {locale === 'bn'
              ? 'পোর্টালে প্রবেশ করতে আপনার অ্যাকাউন্টে লগইন করুন।'
              : 'Please sign in to access your school portal workspace.'}
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href={`/${locale}/login`}
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              {t.nav.portalLogin}
            </Link>
            <Link
              href={`/${locale}`}
              className="rounded-xl border surface px-5 py-2.5 text-sm font-semibold"
            >
              {t.nav.home}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const nodeHasActiveRoute = (node: MenuTreeNode): boolean => {
    const href = node.route ? `/${locale}${node.route}` : null;
    if (href && pathname === href) return true;
    return Boolean(node.children?.some((child) => nodeHasActiveRoute(child)));
  };

  const renderMenuNode = (node: MenuTreeNode) => {
    const label = locale === 'bn' ? node.labelBn : node.labelEn;
    const hasChildren = node.children && node.children.length > 0;

    if (hasChildren) {
      const hasActiveChild = nodeHasActiveRoute(node);
      const expanded = openGroups[node.code] ?? hasActiveChild;
      return (
        <div key={node.id} className="space-y-1">
          <button
            type="button"
            onClick={() => setOpenGroups((p) => ({ ...p, [node.code]: !expanded }))}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              hasActiveChild
                ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/50 dark:text-brand-300'
                : 'text-muted hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-brand-950/40 dark:hover:text-brand-300'
            }`}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              <MenuIcon name={node.icon} className="h-4 w-4 shrink-0" />
              <span className="truncate">{label}</span>
            </span>
            <ChevronDown
              className={`h-4 w-4 shrink-0 transition-transform ${expanded ? 'rotate-180' : ''}`}
            />
          </button>
          {expanded && (
            <div className="ml-4 space-y-1 border-l pl-3 dark:border-slate-800">
              {node.children.map((child) => renderMenuNode(child))}
            </div>
          )}
        </div>
      );
    }

    const href = node.route ? `/${locale}${node.route}` : `/${locale}/portal`;
    const active = pathname === href;
    const isPending = pendingHref === href && !active;
    return (
      <Link
        key={node.id}
        href={href}
        onClick={() => {
          setSidebarOpen(false);
          if (!active) setPendingHref(href);
        }}
        className={`flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
          active
            ? 'bg-brand-600 text-white shadow-sm'
            : isPending
              ? 'bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300'
              : 'text-muted hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-brand-950/40 dark:hover:text-brand-300'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {isPending ? (
            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-brand-600 dark:text-brand-400" />
          ) : (
            <MenuIcon name={node.icon} className="h-4 w-4 shrink-0" />
          )}
          <span className="truncate">{label}</span>
        </span>
      </Link>
    );
  };

  const sidebarContent = (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between border-b px-4 dark:border-slate-800">
        <Link href={`/${locale}`} className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <GraduationCap className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-bold">AIS Portal</div>
            <div className="text-[11px] text-muted">
              {locale === 'bn' ? me.activeRole.nameBn : me.activeRole.nameEn}
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Role Switcher for multi-role users */}
      {me.availableRoles.length > 1 && (
        <div className="shrink-0 border-b p-3 dark:border-slate-800">
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-muted">
            {t.portal.switchRole}
          </label>
          <select
            value={me.activeRole.code}
            onChange={async (e) => {
              const updated = await switchRole(e.target.value);
              if (updated) router.push(`/${locale}${updated.defaultDashboard}`);
            }}
            className="w-full rounded-xl border surface px-3 py-2 text-xs font-semibold outline-none focus:border-brand-500"
          >
            {me.availableRoles.map((r) => (
              <option key={r.code} value={r.code}>
                {locale === 'bn' ? r.nameBn : r.nameEn}
              </option>
            ))}
          </select>
        </div>
      )}

      <nav className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain p-3">
        {me.menuTree.map((node) => renderMenuNode(node))}
      </nav>

      <div className="shrink-0 border-t p-3 dark:border-slate-800">
        <Link
          href={`/${locale}/portal/profile`}
          onClick={() => {
            setSidebarOpen(false);
            const target = `/${locale}/portal/profile`;
            if (pathname !== target) setPendingHref(target);
          }}
          className="mb-2 flex items-center gap-2.5 rounded-xl border surface-muted p-2.5 text-slate-900 transition hover:border-brand-400 hover:ring-2 hover:ring-brand-500/20 dark:text-slate-100"
        >
          <Avatar src={me.user.photoUrl} name={me.user.fullName} size="sm" />
          <div className="min-w-0 flex-1">
            <div className="truncate text-xs font-bold text-slate-900 dark:text-slate-100">{me.user.fullName}</div>
            <div className="truncate text-[11px] text-slate-600 dark:text-slate-400">
              {me.user.email || me.user.phone || me.user.accountType}
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={async () => {
            await logout();
            router.push(`/${locale}/login`);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border surface px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30 transition"
        >
          <LogOut className="h-3.5 w-3.5" />
          {t.portal.logout}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden w-[272px] shrink-0 border-r surface lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-hidden">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 !m-0 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] overflow-hidden border-r surface shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-stone-200/90 bg-white/95 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-[#0b1320]/95 sm:px-6">
          {/* Instant top loading bar during page transitions */}
          {pendingHref && (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 overflow-hidden bg-brand-100 dark:bg-brand-950">
              <div className="h-full w-1/2 animate-[pulse_0.8s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-brand-500 via-gold-400 to-brand-600" />
            </div>
          )}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border surface lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="text-sm font-semibold sm:text-base">{t.schoolName}</div>
          </div>
          <div className="flex items-center gap-2">
            <LangToggle locale={locale} />
            <ThemeToggle />
            <NotificationBell locale={locale} />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
