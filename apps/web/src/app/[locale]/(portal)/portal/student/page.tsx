'use client';

import { useEffect, useState, use } from 'react';
import { Award, Bell, BookOpen, Sparkles, Star } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { Avatar } from '@/components/avatar';

interface StudentOverview {
  student: {
    studentCode: string;
    nameEn: string;
    nameBn: string;
    photoUrl?: string | null;
    classLevel: { nameEn: string; nameBn: string } | null;
    section: { name: string } | null;
  };
  allowedModules: string[];
  homework: Array<{ id: string; titleEn: string; titleBn: string; bodyEn: string; bodyBn: string }>;
  attendance: { counts: { PRESENT: number; ABSENT: number; LATE: number; LEAVE: number } } | null;
  reports: Array<{ examId: string; examNameEn: string; examNameBn: string; averageGpa: number }>;
  notices: Array<{ id: string; titleEn: string; titleBn: string }>;
}

export default function StudentKidsDashboard({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const [data, setData] = useState<StudentOverview | null>(null);

  useEffect(() => {
    apiFetch<StudentOverview>('/erp/portal/student-overview').then(setData).catch(() => {});
  }, []);

  if (!data) {
    return <div className="p-8 text-center text-sm text-muted">Loading your learning corner...</div>;
  }

  const allow = (m: string) => data.allowedModules.includes(m);

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start gap-4 rounded-3xl bg-gradient-to-r from-brand-600 via-emerald-500 to-teal-500 p-6 text-white shadow-soft sm:flex-row sm:items-center sm:p-8">
        <Avatar src={data.student.photoUrl} name={data.student.nameEn} size="xl" className="ring-4 ring-white/40" />
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/90">
            <Sparkles className="h-4 w-4 text-gold-400" />
            {isBn ? 'নিরাপদ স্টুডেন্ট পোর্টাল (প্যারেন্ট কন্ট্রোলড)' : 'Safe Kids Portal (Parent Controlled)'}
          </div>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            {isBn ? `হ্যালো, ${data.student.nameBn}!` : `Hi, ${data.student.nameEn}!`}
          </h1>
          <p className="mt-1 text-sm text-white/90">
            {data.student.classLevel ? (isBn ? data.student.classLevel.nameBn : data.student.classLevel.nameEn) : ''} · {data.student.section?.name}
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {allow('ATTENDANCE_BADGES') && data.attendance && (
          <div className="rounded-3xl border surface p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <Star className="h-5 w-5 fill-gold-400 text-gold-500" />
              {isBn ? 'আমার উপস্থিতির স্টার' : 'My Attendance Stars'}
            </h2>
            <div className="mt-3 text-4xl font-black text-brand-700 dark:text-brand-300">
              ⭐ {data.attendance.counts.PRESENT}
            </div>
            <p className="mt-1 text-xs text-muted">
              {isBn ? 'নিয়মিত স্কুলে আসার জন্য অভিনন্দন!' : 'Days present — keep shining!'}
            </p>
          </div>
        )}

        {allow('RESULTS') && (
          <div className="rounded-3xl border surface p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <Award className="h-5 w-5 text-brand-600" />
              {isBn ? 'আমার রেজাল্ট' : 'My Published Results'}
            </h2>
            {data.reports.length === 0 ? (
              <p className="mt-3 text-xs text-muted">No published results yet.</p>
            ) : (
              <div className="mt-3 space-y-2">
                {data.reports.map((r) => (
                  <div key={r.examId} className="flex items-center justify-between rounded-xl surface-muted p-3 text-sm font-bold">
                    <span>{isBn ? r.examNameBn : r.examNameEn}</span>
                    <span className="rounded-full bg-brand-600 px-3 py-0.5 text-xs text-white">GPA {r.averageGpa.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {allow('HOMEWORK') && (
          <div className="rounded-3xl border surface p-6 shadow-card md:col-span-2">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <BookOpen className="h-5 w-5 text-sky-600" />
              {isBn ? 'আজকের হোমওয়ার্ক' : 'My Homework'}
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {data.homework.map((hw) => (
                <div key={hw.id} className="rounded-2xl border surface-muted p-4">
                  <div className="text-sm font-extrabold">{isBn ? hw.titleBn : hw.titleEn}</div>
                  <div className="mt-1 text-xs text-muted">{isBn ? hw.bodyBn : hw.bodyEn}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {allow('NOTICES') && (
          <div className="rounded-3xl border surface p-6 shadow-card md:col-span-2">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <Bell className="h-5 w-5 text-gold-500" />
              {isBn ? 'স্কুল ঘোষণা' : 'School Announcements'}
            </h2>
            <div className="mt-3 space-y-2">
              {data.notices.map((n) => (
                <div key={n.id} className="rounded-xl surface-muted p-3 text-sm font-bold">
                  {isBn ? n.titleBn : n.titleEn}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
