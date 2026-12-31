'use client';

import { use } from 'react';
import Link from 'next/link';
import { Award, CalendarCheck, NotebookPen, Users } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { useAuth } from '@/components/auth-provider';

export default function TeacherDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { me } = useAuth();

  const cards = [
    {
      href: `/${locale}/portal/attendance`,
      icon: CalendarCheck,
      title: isBn ? 'দৈনিক হাজিরা' : 'Daily Attendance',
      desc: isBn ? 'নির্ধারিত সেকশনের আজকের উপস্থিতি নিন।' : 'Take today’s roll call for your section.',
    },
    {
      href: `/${locale}/portal/diary`,
      icon: NotebookPen,
      title: isBn ? 'ডিজিটাল ডায়েরি ও হোমওয়ার্ক' : 'Digital Diary & Homework',
      desc: isBn ? 'প্রতিদিনের পড়া ও ওয়ার্কশিট পোস্ট করুন।' : 'Post daily homework for parents & kids.',
    },
    {
      href: `/${locale}/portal/exams`,
      icon: Award,
      title: isBn ? 'নম্বর / GPA এন্ট্রি' : 'Marks & GPA Entry',
      desc: isBn ? 'পরীক্ষার নম্বর এন্ট্রি ও অটো GPA হিসাব।' : 'Enter written, oral & CT marks with auto GPA.',
    },
    {
      href: `/${locale}/portal/admin/students`,
      icon: Users,
      title: isBn ? 'শিক্ষার্থী তালিকা' : 'Student Directory',
      desc: isBn
        ? `সক্রিয় পারমিশন: ${me?.effectivePermissions.length ?? 0} টি`
        : `Active permissions: ${me?.effectivePermissions.length ?? 0}`,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-brand-800 to-teal-900 p-6 text-white shadow-soft sm:p-8">
        <h1 className="text-2xl font-extrabold sm:text-3xl">
          {isBn ? `স্বাগতম, ${me?.user.fullName ?? 'শিক্ষক'}` : `Welcome, ${me?.user.fullName ?? 'Teacher'}`}
        </h1>
        <p className="mt-1 text-sm text-emerald-100/85">
          {isBn
            ? 'শিক্ষক ওয়ার্কস্পেস · আপনার নির্ধারিত শ্রেণি ও বিষয়ের কার্যক্রম।'
            : 'Teacher Workspace · Strictly scoped to your assigned classes and subjects.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <Link key={c.title} href={c.href} className="group rounded-2xl border surface p-6 shadow-card hover:border-brand-500 hover:shadow-soft transition">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600/10 text-brand-700 group-hover:bg-brand-600 group-hover:text-white dark:text-brand-300 transition">
              <c.icon className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-base font-bold">{c.title}</h2>
            <p className="mt-1 text-sm text-muted">{c.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
