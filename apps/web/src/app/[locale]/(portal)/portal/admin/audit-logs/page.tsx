'use client';

import { useEffect, useState, use } from 'react';
import { ClipboardList } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

interface LogRow {
  id: string;
  action: string;
  targetType: string;
  targetId: string | null;
  createdAt: string;
  actor: { fullName: string; email: string | null; phone: string | null } | null;
}

export default function AuditLogsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const [logs, setLogs] = useState<LogRow[]>([]);

  useEffect(() => {
    apiFetch<LogRow[]>('/rbac/audit-logs?limit=100').then(setLogs).catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <ClipboardList className="h-6 w-6 text-brand-600" />
          {isBn ? 'সিকিউরিটি অডিট লগ' : 'Security Audit Logs'}
        </h1>
        <p className="text-xs text-muted sm:text-sm">
          {isBn ? 'সকল সংবেদনশীল কাজের অপরিবর্তনীয় রেকর্ড।' : 'Immutable history of RBAC, admissions, payments, voids, and exam publishes.'}
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border surface shadow-card">
        <table className="w-full text-left text-xs">
          <thead className="surface-muted uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Actor</th>
              <th className="px-4 py-3">Action</th>
              <th className="px-4 py-3">Target</th>
            </tr>
          </thead>
          <tbody className="divide-y dark:divide-slate-800">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="px-4 py-3 font-mono text-[11px] text-muted">{new Date(l.createdAt).toLocaleString()}</td>
                <td className="px-4 py-3 font-semibold">{l.actor?.fullName ?? 'System'}</td>
                <td className="px-4 py-3"><span className="rounded-full surface-muted px-2.5 py-0.5 font-mono text-[10px] font-bold">{l.action}</span></td>
                <td className="px-4 py-3 font-mono text-[11px] text-muted">{l.targetType}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
