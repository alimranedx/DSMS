'use client';

import { useEffect, useId, useState } from 'react';
import Link, { type LinkProps } from 'next/link';
import { usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useNavigationProgress } from './navigation-progress';

export interface NavLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>,
    LinkProps {
  /** Where to render the loading spinner when this link is clicked */
  spinnerPlacement?: 'start' | 'end' | 'none';
  spinnerClassName?: string;
  /** Optional class applied while this link is actively navigating */
  pendingClassName?: string;
}

/**
 * Drop-in replacement for next/link that shows an immediate inline spinner
 * on the exact link/button clicked and triggers the global top progress bar.
 */
export function NavLink({
  href,
  children,
  onClick,
  className = '',
  spinnerPlacement = 'end',
  spinnerClassName = 'h-4 w-4 shrink-0 animate-spin',
  pendingClassName = 'opacity-90 pointer-events-none',
  ...rest
}: NavLinkProps) {
  const id = useId();
  const pathname = usePathname() || '';
  const { isNavigating, startNavigation } = useNavigationProgress();
  const [clicked, setClicked] = useState(false);

  useEffect(() => {
    if (!isNavigating && clicked) {
      setClicked(false);
    }
  }, [isNavigating, clicked]);

  const hrefStr = typeof href === 'string' ? href : href.pathname || '';
  const pending = clicked && isNavigating;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (rest.target && rest.target !== '_self') return;

    if (hrefStr && !hrefStr.startsWith('#') && !/^(mailto:|tel:|javascript:)/i.test(hrefStr)) {
      try {
        const nextUrl = new URL(hrefStr, window.location.origin);
        const samePath = nextUrl.pathname === pathname;
        const sameSearch = nextUrl.search === window.location.search;
        if (nextUrl.origin === window.location.origin && !(samePath && sameSearch)) {
          setClicked(true);
          startNavigation(`${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`);
        }
      } catch {
        setClicked(true);
        startNavigation(hrefStr);
      }
    }
  };

  const spinner =
    pending && spinnerPlacement !== 'none' ? (
      <Loader2 data-nav-spinner={id} className={spinnerClassName} />
    ) : null;

  return (
    <Link
      href={href}
      onClick={handleClick}
      aria-busy={pending || undefined}
      className={`${className} ${pending ? pendingClassName : ''}`.trim()}
      {...rest}
    >
      {spinnerPlacement === 'start' && spinner}
      {children}
      {spinnerPlacement === 'end' && spinner}
    </Link>
  );
}
