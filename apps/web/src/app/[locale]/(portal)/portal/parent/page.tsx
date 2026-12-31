'use client';

import { use } from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, Users } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { useAuth } from '@/components/auth-provider';

export default function ParentDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { me } = useAuth();
  const children = me?.linkedChildren ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            {isBn ? 'অভিভাবক ড্যাশবোর্ড' : 'Parent Dashboard'}
          </h1>
          <p className="text-sm text-muted">
            {isBn
              ? 'আপনার ভেরিফায়েড সন্তানদের তালিকা এবং স্টুডেন্ট পোর্টাল নিয়ন্ত্রণ।'
              : 'View your verified children across Bangla & English Version.'}
          </p>
        </div>
        <Link
          href={`/${locale}/portal/parent/controls`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
        >
          <ShieldCheck className="h-4 w-4" />
          {isBn ? 'প্যারেন্ট কন্ট্রোল' : 'Parent Controls'}
        </Link>
      </div>

      {children.length === 0 ? (
        <div className="rounded-2xl border surface p-10 text-center">
          <Users className="mx-auto h-8 w-8 text-muted" />
          <p className="mt-3 text-sm font-semibold">
            {isBn
              ? 'এখনো কোনো সন্তান ভেরিফায়েড লিংক হয়নি।'
              : 'No verified children are linked to your account yet.'}
          </p>
          <p className="mt-1 text-xs text-muted">
            {isBn
              ? 'অফিস ভেরিফিকেশন সম্পন্ন হলে এখানে আপনার সন্তানদের তথ্য দেখা যাবে।'
              : 'Once the school office approves your request, your children will appear here.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {children.map((child) => (
            <div key={child.studentId} className="rounded-2xl border surface p-6 shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold">
                    {isBn ? child.nameBn : child.nameEn}
                  </h2>
                  <div className="font-mono text-xs text-muted">{child.studentCode}</div>
                </div>
                <span className="rounded-full bg-brand-100 px-3 py-1 text-[11px] font-bold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                  {child.version}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                <div className="rounded-xl surface-muted p-3">
                  <div className="text-muted">{isBn ? 'শ্রেণি' : 'Class'}</div>
                  <div className="font-bold">
                    {isBn ? child.classNameBn : child.classNameEn} ({child.sectionName})
                  </div>
                </div>
                <div className="rounded-xl surface-muted p-3">
                  <div className="text-muted">{isBn ? 'রোল নম্বর' : 'Roll'}</div>
                  <div className="font-bold">{child.rollNumber ?? '—'}</div>
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs dark:border-slate-800">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Sparkles className="h-3.5 w-3.5 text-gold-500" />
                  {child.portalControl?.isLoginEnabled
                    ? isBn
                      ? 'স্টুডেন্ট পোর্টাল চালু'
                      : 'Kid Portal Enabled'
                    : isBn
                      ? 'স্টুডেন্ট পোর্টাল বন্ধ'
                      : 'Kid Portal Disabled'}
                </span>
                <Link
                  href={`/${locale}/portal/parent/controls`}
                  className="font-bold text-brand-600 hover:underline"
                >
                  {isBn ? 'নিয়ন্ত্রণ করুন →' : 'Manage →'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
