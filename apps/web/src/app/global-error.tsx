'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[DSMS Global Fatal Error]', {
      digest: error.digest,
      message: error.message,
      timestamp: new Date().toISOString(),
    });
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-stone-50 p-4 font-sans text-slate-900">
        <div className="w-full max-w-md rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold">Application Error</h1>
          <p className="mt-2 text-sm text-slate-600">
            A critical error occurred while loading the application. Please refresh or try again.
          </p>
          {error.digest && (
            <div className="mt-3 inline-block rounded bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-600">
              Ref: {error.digest}
            </div>
          )}
          <div className="mt-6 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              <RefreshCw className="h-4 w-4" />
              Reload
            </button>
            <a
              href="/en"
              className="inline-flex items-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Home
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}
