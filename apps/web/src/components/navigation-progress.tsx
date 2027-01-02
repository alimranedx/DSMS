'use client';

import {
  Suspense,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

interface NavigationProgressContextValue {
  pendingHref: string | null;
  isNavigating: boolean;
  isHrefPending: (href: string) => boolean;
  startNavigation: (href?: string) => void;
  clearNavigation: () => void;
}

const NavigationProgressContext = createContext<NavigationProgressContextValue>({
  pendingHref: null,
  isNavigating: false,
  isHrefPending: () => false,
  startNavigation: () => {},
  clearNavigation: () => {},
});

function normalizeHref(rawHref: string): string {
  try {
    const url = new URL(rawHref, window.location.origin);
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return rawHref;
  }
}

function shouldTrackAnchor(anchor: HTMLAnchorElement, event: MouseEvent): string | null {
  if (event.defaultPrevented || event.button !== 0) return null;
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  if (anchor.hasAttribute('download') || anchor.hasAttribute('data-no-progress')) return null;

  const targetAttr = anchor.getAttribute('target');
  if (targetAttr && targetAttr.toLowerCase() !== '_self') return null;

  const rawHref = anchor.getAttribute('href');
  if (!rawHref || rawHref.startsWith('#')) return null;
  if (/^(mailto:|tel:|javascript:)/i.test(rawHref)) return null;

  let nextUrl: URL;
  try {
    nextUrl = new URL(anchor.href, window.location.href);
  } catch {
    return null;
  }

  if (nextUrl.origin !== window.location.origin) return null;

  const samePath = nextUrl.pathname === window.location.pathname;
  const sameSearch = nextUrl.search === window.location.search;

  // Same-page hash jump (e.g. /en -> /en#versions) or clicking exact current URL
  if (samePath && sameSearch) return null;

  return `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`;
}

function RouteChangeWatcher({ onRouteChange }: { onRouteChange: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const searchKey = searchParams?.toString() || '';

  useEffect(() => {
    onRouteChange();
  }, [pathname, searchKey, onRouteChange]);

  return null;
}

export function NavigationProgressProvider({ children }: { children: React.ReactNode }) {
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [showPill, setShowPill] = useState(false);
  const [localeIsBn, setLocaleIsBn] = useState(false);
  const pathname = usePathname() || '';

  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pillTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setLocaleIsBn(/^\/bn(\/|$)/.test(pathname));
  }, [pathname]);

  const clearTimers = useCallback(() => {
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (pillTimerRef.current) {
      clearTimeout(pillTimerRef.current);
      pillTimerRef.current = null;
    }
  }, []);

  const clearNavigation = useCallback(() => {
    clearTimers();
    setIsNavigating(false);
    setPendingHref(null);
    setShowPill(false);
  }, [clearTimers]);

  const startNavigation = useCallback(
    (href?: string) => {
      clearTimers();
      const normalized = href ? normalizeHref(href) : null;
      if (normalized) {
        try {
          const nextUrl = new URL(normalized, window.location.origin);
          if (
            nextUrl.pathname === window.location.pathname &&
            nextUrl.search === window.location.search
          ) {
            return;
          }
        } catch {
          // Proceed if href cannot be parsed
        }
      }

      setPendingHref(normalized);
      setIsNavigating(true);
      setShowPill(false);

      // Show a floating pill only if navigation takes longer than 180ms (prevents flash on instant transitions)
      pillTimerRef.current = setTimeout(() => {
        setShowPill(true);
      }, 180);

      // Safety fallback so indicator can never get stuck
      safetyTimerRef.current = setTimeout(() => {
        clearNavigation();
      }, 12000);
    },
    [clearTimers, clearNavigation],
  );

  // Listen for clicks on any internal <a href="..."> across the whole app
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const anchor = target?.closest?.('a');
      if (!anchor) return;
      const nextHref = shouldTrackAnchor(anchor, event);
      if (!nextHref) return;
      startNavigation(nextHref);
    };

    const handlePopState = () => clearNavigation();
    const handleHashChange = () => clearNavigation();

    document.addEventListener('click', handleClick, false);
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handleHashChange);

    return () => {
      document.removeEventListener('click', handleClick, false);
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handleHashChange);
      clearTimers();
    };
  }, [startNavigation, clearNavigation, clearTimers]);

  const isHrefPending = useCallback(
    (href: string) => {
      if (!isNavigating || !pendingHref) return false;
      const normalized = normalizeHref(href);
      return pendingHref === normalized;
    },
    [isNavigating, pendingHref],
  );

  const value = useMemo(
    () => ({
      pendingHref,
      isNavigating,
      isHrefPending,
      startNavigation,
      clearNavigation,
    }),
    [pendingHref, isNavigating, isHrefPending, startNavigation, clearNavigation],
  );

  return (
    <NavigationProgressContext.Provider value={value}>
      <Suspense fallback={null}>
        <RouteChangeWatcher onRouteChange={clearNavigation} />
      </Suspense>

      {isNavigating && (
        <div
          role="progressbar"
          aria-label={localeIsBn ? 'পেজ লোড হচ্ছে' : 'Loading page'}
          aria-busy="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] overflow-hidden bg-brand-200/60 dark:bg-brand-950/80 print:hidden"
        >
          <div className="h-full w-2/5 animate-nav-progress rounded-full bg-gradient-to-r from-brand-500 via-gold-400 to-brand-700 shadow-[0_0_8px_rgba(16,185,129,0.55)]" />
        </div>
      )}

      {isNavigating && showPill && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 print:hidden"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/95 px-4 py-2 text-xs font-bold text-brand-800 shadow-lg backdrop-blur-md dark:border-brand-800 dark:bg-slate-900/95 dark:text-brand-200">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-600 dark:text-brand-400" />
            <span>{localeIsBn ? 'পেজ লোড হচ্ছে...' : 'Loading page...'}</span>
          </div>
        </div>
      )}

      {children}
    </NavigationProgressContext.Provider>
  );
}

export function useNavigationProgress() {
  return useContext(NavigationProgressContext);
}
