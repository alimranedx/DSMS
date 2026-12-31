'use client';

import { use } from 'react';
import { BookOpen, CalendarCheck, ClipboardList, Users } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { useAuth } from '@/components/auth-provider';

export default function TeacherDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { me } = useAuth();

  const cards = [
    {
      icon: CalendarCheck,
      title: isBn ? 'দৈনিক হাজিরা' : 'Daily Attendance',
      desc: isBn ? 'নির্ধারিত সেকশনের আজকের উপস্থিতি নিন (Phase 1)' : 'Take today’s roll call for your assigned section (Phase 1)',
    },
    {
      icon: BookOpen,
      title: isBn ? 'ডিজিটাল ডায়েরি ও হোমওয়ার্ক' : 'Digital Diary & Homework',
      desc: isBn ? 'প্রতিদিনের পড়া ও ওয়ার্কশিট পোস্ট করুন (Phase 1)' : 'Post daily homework and worksheets for parents & kids (Phase 1)',
    },
    {
      icon: ClipboardList,
      title: isBn ? 'নম্বর / KG রুব্রিক এন্ট্রি' : 'Marks & KG Rubrics',
      desc: isBn ? 'পরীক্ষার নম্বর ও মূল্যায়ন এন্ট্রি করুন (Phase 3)' : 'Enter term marks or early-years rubric evaluations (Phase 3)',
    },
    {
      icon: Users,
      title: isBn ? 'আমার স্কোপ ও পারমিশন' : 'My Assigned Scope',
      desc: isBn
        ? `সক্রিয় পারমিশন: ${me?.effectivePermissions.length ?? 0} টি (শুধু নির্ধারিত সেকশন)`
        : `Active permissions: ${me?.effectivePermissions.length ?? 0} (scoped to assigned sections)`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold sm:text-3xl">
          {isBn ? `স্বাগতম, ${me?.user.fullName ?? 'শিক্ষক'}` : `Welcome, ${me?.user.fullName ?? 'Teacher'}`}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {isBn
            ? 'শিক্ষক ওয়ার্কস্পেস · আপনার নির্ধারিত শ্রেণি ও বিষয়ের কার্যক্রম।'
            : 'Teacher Workspace · Strictly scoped to your assigned classes and subjects.'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {cards.map((c) => (
          <div key={c.title} className="rounded-2xl border surface p-6 shadow-card">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600/10 text-brand-700 dark:text-brand-300">
              <c.icon className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-base font-bold">{c.title}</h2>
            <p className="mt-1 text-sm text-muted">{c.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
