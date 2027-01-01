'use client';

import { Printer } from 'lucide-react';

export function NoticePrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-1.5 rounded-xl border surface px-4 py-2 text-xs font-bold hover:border-brand-500 transition print:hidden"
    >
      <Printer className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
