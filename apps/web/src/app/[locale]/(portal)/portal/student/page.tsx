'use client';

import { useEffect, useMemo, useState, use } from 'react';
import { Award, Bell, BookOpen, Clock, Loader2, Sparkles, Star } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { Avatar } from '@/components/avatar';

interface StudentOverview {
  student: {
    studentCode: string;
    nameEn: string;
    nameBn: string;
    photoUrl?: string | null;
    rollNumber?: number | null;
    classLevel: { nameEn: string; nameBn: string } | null;
    section: { name: string } | null;
    version?: { code: string; nameEn: string; nameBn: string } | null;
  };
  allowedModules: string[];
  homework: Array<{
    id: string;
    titleEn: string;
    titleBn: string;
    bodyEn: string;
    bodyBn: string;
    dueDate?: string | null;
    subject?: { nameEn: string; nameBn: string } | null;
  }>;
  attendance: { counts: { PRESENT: number; ABSENT: number; LATE: number; LEAVE: number } } | null;
  reports: Array<{ examId: string; examNameEn: string; examNameBn: string; averageGpa: number }>;
  notices: Array<{ id: string; titleEn: string; titleBn: string }>;
  routine?: Array<{
    id: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    roomNumber: string | null;
    subject: { nameEn: string; nameBn: string };
    teacher: { fullName: string };
  }>;
}

function getDhakaDay() {
  const short = new Date().toLocaleDateString('en-US', { weekday: 'short', timeZone: 'Asia/Dhaka' }).toUpperCase();
  if (short === 'FRI' || short === 'SAT') return { code: 'SUN', isWeekend: true };
  if (['SUN', 'MON', 'TUE', 'WED', 'THU'].includes(short)) return { code: short, isWeekend: false };
  return { code: 'SUN', isWeekend: false };
}

export default function StudentKidsDashboard({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const [data, setData] = useState<StudentOverview | null>(null);
  const [error, setError] = useState('');
  const dayInfo = useMemo(() => getDhakaDay(), []);

  useEffect(() => {
    apiFetch<StudentOverview>('/erp/portal/student-overview')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : (isBn ? 'তথ্য লোড করা যায়নি।' : 'Could not load your learning corner.')));
  }, [isBn]);

  if (error) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
        {error}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
        <p className="text-sm font-medium text-muted">
          {isBn ? 'তোমার ক্লাসরুম লোড হচ্ছে...' : 'Loading your learning corner...'}
        </p>
      </div>
    );
  }

  const allow = (m: string) => data.allowedModules.includes(m);
  const todaySlots = (data.routine ?? []).filter((r) => r.dayOfWeek === dayInfo.code);

  const fmtDate = (iso?: string | null) =>
    iso
      ? new Date(iso).toLocaleDateString(isBn ? 'bn-BD' : 'en-GB', { day: '2-digit', month: 'short', timeZone: 'Asia/Dhaka' })
      : '';

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start gap-4 rounded-3xl bg-gradient-to-r from-brand-600 via-emerald-500 to-teal-500 p-6 text-white shadow-soft sm:flex-row sm:items-center sm:p-8">
        <Avatar src={data.student.photoUrl} name={data.student.nameEn} size="xl" className="ring-4 ring-white/40" />
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/90">
            <Sparkles className="h-4 w-4 text-gold-300" />
            {isBn ? 'নিরাপদ স্টুডেন্ট পোর্টাল (প্যারেন্ট কন্ট্রোলড)' : 'Safe Kids Portal (Parent Controlled)'}
          </div>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            {isBn ? `হ্যালো, ${data.student.nameBn}!` : `Hi, ${data.student.nameEn}!`}
          </h1>
          <p className="mt-1 text-sm text-white/90">
            {data.student.classLevel ? (isBn ? data.student.classLevel.nameBn : data.student.classLevel.nameEn) : ''}
            {data.student.section ? ` · ${data.student.section.name}` : ''}
            {data.student.rollNumber != null ? ` · ${isBn ? `রোল #${data.student.rollNumber}` : `Roll #${data.student.rollNumber}`}` : ''}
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
              <p className="mt-3 text-xs text-muted">
                {isBn ? 'এখনো কোনো ফলাফল প্রকাশিত হয়নি।' : 'No published results yet.'}
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {data.reports.map((r) => (
                  <div key={r.examId} className="flex items-center justify-between gap-2 rounded-xl surface-muted p-3 text-sm font-bold">
                    <span className="truncate">{isBn ? r.examNameBn : r.examNameEn}</span>
                    <span className="shrink-0 rounded-full bg-brand-600 px-3 py-0.5 text-xs text-white">
                      GPA {r.averageGpa.toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {todaySlots.length > 0 && (
          <div className="rounded-3xl border surface p-6 shadow-card md:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <Clock className="h-5 w-5 text-brand-600" />
                {dayInfo.isWeekend ? (isBn ? 'রবিবারের ক্লাস' : 'Sunday’s Classes') : (isBn ? 'আজকের ক্লাস' : 'Today’s Classes')}
              </h2>
              {dayInfo.isWeekend && (
                <span className="rounded-full bg-gold-400/20 px-2.5 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-400">
                  {isBn ? 'শুক্র–শনি ছুটি' : 'Fri–Sat Weekend'}
                </span>
              )}
            </div>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {todaySlots.map((slot) => (
                <div key={slot.id} className="rounded-2xl border surface-muted p-3 text-xs">
                  <div className="font-mono text-[10px] font-bold text-brand-700 dark:text-brand-300">
                    {slot.startTime}–{slot.endTime}
                  </div>
                  <div className="mt-1 font-extrabold">{isBn ? slot.subject.nameBn : slot.subject.nameEn}</div>
                  <div className="truncate text-[10px] text-muted">{slot.teacher.fullName}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {allow('HOMEWORK') && (
          <div className="rounded-3xl border surface p-6 shadow-card md:col-span-2">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <BookOpen className="h-5 w-5 text-sky-600" />
              {isBn ? 'আজকের হোমওয়ার্ক' : 'My Homework'}
            </h2>
            {data.homework.length === 0 ? (
              <p className="mt-3 text-xs text-muted">
                {isBn ? 'আজ কোনো হোমওয়ার্ক নেই — আনন্দে থাকো!' : 'No homework right now — great job!'}
              </p>
            ) : (
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {data.homework.map((hw) => (
                  <div key={hw.id} className="rounded-2xl border surface-muted p-4">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      {hw.subject && (
                        <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                          {isBn ? hw.subject.nameBn : hw.subject.nameEn}
                        </span>
                      )}
                      {hw.dueDate && (
                        <span className="text-[10px] font-bold text-gold-600 dark:text-gold-400">
                          {isBn ? `জমা: ${fmtDate(hw.dueDate)}` : `Due: ${fmtDate(hw.dueDate)}`}
                        </span>
                      )}
                    </div>
                    <div className="mt-1.5 text-sm font-extrabold">{isBn ? hw.titleBn : hw.titleEn}</div>
                    <div className="mt-1 text-xs text-muted">{isBn ? hw.bodyBn : hw.bodyEn}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {allow('NOTICES') && (
          <div className="rounded-3xl border surface p-6 shadow-card md:col-span-2">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <Bell className="h-5 w-5 text-gold-500" />
              {isBn ? 'স্কুল ঘোষণা' : 'School Announcements'}
            </h2>
            <div className="mt-3 space-y-2">
              {data.notices.length === 0 ? (
                <p className="text-xs text-muted">{isBn ? 'কোনো ঘোষণা নেই।' : 'No announcements yet.'}</p>
              ) : (
                data.notices.map((n) => (
                  <div key={n.id} className="rounded-xl surface-muted p-3 text-sm font-bold">
                    {isBn ? n.titleBn : n.titleEn}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
