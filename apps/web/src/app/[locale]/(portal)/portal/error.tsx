'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, LayoutDashboard, RefreshCw } from 'lucide-react';
import { NavLink } from '@/components/nav-link';

export default function PortalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [isBn, setIsBn] = useState(false);

  useEffect(() => {
    setIsBn(window.location.pathname.startsWith('/bn'));
    console.error('[DSMS Portal Error]', {
      path: window.location.pathname,
      digest: error.digest,
      message: error.message,
      timestamp: new Date().toISOString(),
    });
  }, [error]);

  const locale = isBn ? 'bn' : 'en';

  return (
    <div className="mx-auto my-12 max-w-lg rounded-3xl border border-rose-200/80 surface p-8 text-center shadow-card dark:border-rose-900/60">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
        <AlertTriangle className="h-7 w-7" />
      </span>
      <h2 className="mt-4 text-xl font-extrabold">
        {isBn ? 'এই পোর্টাল পেজটি লোড করা যায়নি' : 'Could not load this portal page'}
      </h2>
      <p className="mt-2 text-sm text-muted">
        {isBn
          ? 'সমস্যাটি রেকর্ড করা হয়েছে। পুনরায় চেষ্টা করুন অথবা ড্যাশবোর্ডে ফিরে যান।'
          : 'This issue has been logged. Please retry or return to the portal dashboard.'}
      </p>
      {error.digest && (
        <div className="mt-3 inline-block rounded-lg surface-muted px-3 py-1 font-mono text-[11px] text-muted">
          Ref: {error.digest}
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          onClick={() => reset()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700 transition"
        >
          <RefreshCw className="h-4 w-4" />
          {isBn ? 'আবার চেষ্টা করুন' : 'Retry'}
        </button>
        <NavLink
          href={`/${locale}/portal`}
          spinnerClassName="h-3.5 w-3.5 animate-spin"
          className="inline-flex items-center gap-1.5 rounded-xl border surface px-5 py-2.5 text-xs font-bold hover:border-brand-500 transition"
        >
          <LayoutDashboard className="h-4 w-4" />
          {isBn ? 'ড্যাশবোর্ড' : 'Dashboard'}
        </NavLink>
      </div>
    </div>
  );
}
