'use client';

import { use } from 'react';
import Link from 'next/link';
import { KeyRound, ShieldCheck, UserCheck, Users } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { useAuth } from '@/components/auth-provider';

export default function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { me } = useAuth();

  const stats = [
    {
      label: isBn ? 'শ্রেণি লেভেল' : 'Class Levels',
      value: '8',
      sub: isBn ? 'প্লে – ৫ম শ্রেণি' : 'Play – Class 5',
      icon: Users,
    },
    {
      label: isBn ? 'ভার্সন' : 'Versions',
      value: '2',
      sub: isBn ? 'বাংলা ও ইংরেজি' : 'Bangla & English',
      icon: ShieldCheck,
    },
    {
      label: isBn ? 'সাপ্তাহিক ছুটি' : 'Weekend',
      value: isBn ? 'শুক্র–শনি' : 'Fri–Sat',
      sub: isBn ? 'সেটিংসে পরিবর্তনযোগ্য' : 'Configurable',
      icon: UserCheck,
    },
    {
      label: isBn ? 'কার্যকর পারমিশন' : 'Active Permissions',
      value: String(me?.effectivePermissions.length ?? 0),
      sub: isBn ? me?.activeRole.nameBn ?? '' : me?.activeRole.nameEn ?? '',
      icon: KeyRound,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">
          {isBn ? 'অ্যাডমিন ড্যাশবোর্ড' : 'Executive Dashboard'}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {isBn
            ? 'রোল, পারমিশন, অভিভাবক ভেরিফিকেশন ও স্কুলের সার্বিক নিয়ন্ত্রণ।'
            : 'Manage dynamic RBAC roles, permissions, and parent link verifications.'}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border surface p-5 shadow-card">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/10 text-brand-700 dark:text-brand-300">
              <s.icon className="h-5 w-5" />
            </span>
            <div className="mt-3 text-2xl font-extrabold">{s.value}</div>
            <div className="text-xs font-bold">{s.label}</div>
            <div className="text-[11px] text-muted">{s.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link
          href={`/${locale}/portal/admin/roles`}
          className="rounded-2xl border surface p-6 shadow-card hover:border-brand-500 transition"
        >
          <KeyRound className="h-6 w-6 text-brand-600" />
          <h2 className="mt-3 text-lg font-bold">
            {isBn ? 'রোল ও পারমিশন ম্যাট্রিক্স' : 'Roles & Permissions Matrix'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {isBn
              ? 'প্রতিটি রোলের মেনু, পেজ ও অ্যাকশন পারমিশন লাইভ পরিবর্তন করুন।'
              : 'Toggle atomic module.resource.action permissions per role in real time.'}
          </p>
        </Link>

        <Link
          href={`/${locale}/portal/admin/parent-requests`}
          className="rounded-2xl border surface p-6 shadow-card hover:border-brand-500 transition"
        >
          <UserCheck className="h-6 w-6 text-gold-500" />
          <h2 className="mt-3 text-lg font-bold">
            {isBn ? 'অভিভাবক লিংক ভেরিফিকেশন কিউ' : 'Parent Verification Queue'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {isBn
              ? 'সন্তানের তথ্য দিয়ে রেজিস্ট্রেশন করা অভিভাবকদের যাচাই ও অ্যাপ্রুভ করুন।'
              : 'Approve or reject parent self-registration requests securely.'}
          </p>
        </Link>
      </div>
    </div>
  );
}
