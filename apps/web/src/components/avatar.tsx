'use client';

import { useEffect, useState } from 'react';
import { resolveMediaUrl } from '@/lib/api';

const HONORIFIC_RE = /^(dr|mr|mrs|ms|miss|md|prof|engr|adv|haji|alhaj|syed|sk|sheikh)\.?$/i;

function getInitials(name: string): string {
  const cleaned = (name || '?').replace(/\([^)]*\)/g, '').trim();
  const rawParts = cleaned
    .split(/\s+/)
    .map((p) => p.replace(/[^a-zA-Z\u0980-\u09FF0-9]/g, ''))
    .filter(Boolean);
  const meaningful = rawParts.filter((p) => !HONORIFIC_RE.test(p));
  const parts = meaningful.length > 0 ? meaningful : rawParts;
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function Avatar({
  src,
  name,
  size = 'md',
  className = '',
}: {
  src?: string | null;
  name: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const fullSrc = resolveMediaUrl(src);

  useEffect(() => {
    setFailed(false);
  }, [fullSrc]);

  const sizes: Record<string, string> = {
    xs: 'h-7 w-7 text-[10px]',
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-16 w-16 text-lg',
    xl: 'h-24 w-24 text-2xl',
  };

  if (fullSrc && !failed) {
    return (
      <img
        src={fullSrc}
        alt={name}
        onError={() => setFailed(true)}
        className={`shrink-0 rounded-full object-cover object-top ring-1 ring-black/10 dark:ring-white/10 ${sizes[size]} ${className}`}
      />
    );
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-extrabold text-brand-800 dark:bg-brand-950 dark:text-brand-200 ${sizes[size]} ${className}`}
    >
      {getInitials(name)}
    </span>
  );
}
