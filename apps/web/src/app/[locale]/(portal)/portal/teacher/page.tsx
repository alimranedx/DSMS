'use client';

import { useEffect, useMemo, useState, use } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  GraduationCap,
  Loader2,
  NotebookPen,
  Sparkles,
  Users,
} from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { Avatar } from '@/components/avatar';
import { NavLink } from '@/components/nav-link';

interface TeacherOverview {
  today: string;
  profile: {
    fullName: string;
    email: string | null;
    phone: string | null;
    photoUrl: string | null;
    staffProfile: { employeeCode: string | null; designation: string | null; department: string | null } | null;
  } | null;
  stats: {
    sectionCount: number;
    totalStudents: number;
    periodsCount: number;
    homeworkCount: number;
  };
  sections: Array<{
    id: string;
    name: string;
    roomNumber: string | null;
    isClassTeacher: boolean;
    studentCount: number;
    classLevel: { nameEn: string; nameBn: string };
    version: { code: string; nameEn: string; nameBn: string };
    shift: { nameEn: string; nameBn: string };
    subjects: string[];
    todayAttendance: { PRESENT: number; ABSENT: number; LATE: number; LEAVE: number; total: number };
  }>;
  routine: Array<{
    id: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    roomNumber: string | null;
    section: { name: string; classLevel: { nameEn: string; nameBn: string }; version: { code: string } };
    subject: { nameEn: string; nameBn: string; code: string };
  }>;
  homework: Array<{
    id: string;
    titleEn: string;
    titleBn: string;
    dueDate: string | null;
    section: { name: string; classLevel: { nameEn: string; nameBn: string } };
    subject: { nameEn: string; nameBn: string } | null;
  }>;
  exams: Array<{
    id: string;
    nameEn: string;
    nameBn: string;
    termCode: string;
    startDate: string | null;
    endDate: string | null;
    isPublished: boolean;
  }>;
  notices: Array<{
    id: string;
    titleEn: string;
    titleBn: string;
    isPinned: boolean;
    publishedAt: string | null;
  }>;
}

const DAY_LABELS: Record<string, { en: string; bn: string }> = {
  SUN: { en: 'Sunday', bn: 'রবিবার' },
  MON: { en: 'Monday', bn: 'সোমবার' },
  TUE: { en: 'Tuesday', bn: 'মঙ্গলবার' },
  WED: { en: 'Wednesday', bn: 'বুধবার' },
  THU: { en: 'Thursday', bn: 'বৃহস্পতিবার' },
};

function getDhakaDay() {
  const short = new Date().toLocaleDateString('en-US', { weekday: 'short', timeZone: 'Asia/Dhaka' }).toUpperCase();
  if (short === 'FRI' || short === 'SAT') return { code: 'SUN', isWeekend: true };
  if (['SUN', 'MON', 'TUE', 'WED', 'THU'].includes(short)) return { code: short, isWeekend: false };
  return { code: 'SUN', isWeekend: false };
}

export default function TeacherDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [data, setData] = useState<TeacherOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const dayInfo = useMemo(() => getDhakaDay(), []);

  useEffect(() => {
    apiFetch<TeacherOverview>('/erp/portal/teacher-overview')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : (isBn ? 'তথ্য লোড করা যায়নি।' : 'Failed to load teacher dashboard.')))
      .finally(() => setLoading(false));
  }, [isBn]);

  if (loading) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
        <p className="text-sm font-medium text-muted">
          {isBn ? 'শিক্ষক ওয়ার্কস্পেস লোড হচ্ছে...' : 'Loading your teaching workspace...'}
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
        {error || (isBn ? 'তথ্য পাওয়া যায়নি।' : 'Could not load dashboard.')}
      </div>
    );
  }

  const todaySlots = data.routine.filter((r) => r.dayOfWeek === dayInfo.code);
  const attendedSections = data.sections.filter((s) => s.todayAttendance.total > 0).length;
  const fmtDate = (iso: string | null) =>
    iso
      ? new Date(iso).toLocaleDateString(isBn ? 'bn-BD' : 'en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Asia/Dhaka' })
      : '—';

  const quickActions = [
    { href: `/${locale}/portal/attendance`, icon: CalendarCheck, label: isBn ? 'হাজিরা নিন' : 'Take Attendance', primary: true },
    { href: `/${locale}/portal/diary`, icon: NotebookPen, label: isBn ? 'ডায়েরি / হোমওয়ার্ক' : 'Post Homework' },
    { href: `/${locale}/portal/exams`, icon: Award, label: isBn ? 'নম্বর এন্ট্রি' : 'Enter Marks' },
    { href: `/${locale}/portal/exams/rubrics`, icon: Sparkles, label: isBn ? 'প্লে–কেজি রুব্রিক' : 'KG Rubrics' },
  ];

  return (
    <div className="min-w-0 space-y-6">
      {/* Hero Banner */}
      <div className="min-w-0 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-900 to-[#022119] p-5 text-white shadow-soft sm:p-8">
        <div className="flex min-w-0 flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex min-w-0 items-center gap-4">
            <div className="shrink-0 rounded-2xl ring-2 ring-gold-400/50">
              <Avatar src={data.profile?.photoUrl} name={data.profile?.fullName || 'Teacher'} size="lg" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="break-words text-xl font-extrabold sm:text-3xl">
                  {isBn ? `স্বাগতম, ${data.profile?.fullName}` : `Welcome, ${data.profile?.fullName}`}
                </h1>
                {data.profile?.staffProfile?.employeeCode && (
                  <span className="rounded-full bg-gold-400/25 px-2.5 py-0.5 font-mono text-[10px] font-bold text-gold-300">
                    {data.profile.staffProfile.employeeCode}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-emerald-100/85 sm:text-sm">
                {data.profile?.staffProfile?.designation || (isBn ? 'শিক্ষক' : 'Teacher')}
                {data.profile?.staffProfile?.department ? ` · ${data.profile.staffProfile.department}` : ''}
                {' · '}
                {fmtDate(data.today)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {quickActions.map((qa) => (
              <NavLink
                key={qa.href}
                href={qa.href}
                spinnerClassName="h-3.5 w-3.5 animate-spin"
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  qa.primary
                    ? 'bg-gold-500 text-slate-950 hover:bg-gold-400 shadow-sm'
                    : 'border border-white/20 bg-white/10 text-white backdrop-blur hover:bg-white/20'
                }`}
              >
                <qa.icon className="h-3.5 w-3.5" />
                {qa.label}
              </NavLink>
            ))}
          </div>
        </div>
      </div>

      {/* Live KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="min-w-0 rounded-2xl border surface p-4 shadow-card">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-muted">
            <span className="truncate">{isBn ? 'মোট শিক্ষার্থী' : 'My Students'}</span>
            <Users className="h-4 w-4 shrink-0 text-brand-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold">{data.stats.totalStudents}</div>
          <div className="text-[11px] text-muted">{isBn ? `${data.stats.sectionCount} টি সেকশন` : `${data.stats.sectionCount} assigned section(s)`}</div>
        </div>

        <div className="min-w-0 rounded-2xl border surface p-4 shadow-card">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-muted">
            <span className="truncate">{isBn ? 'আজকের হাজিরা' : 'Today’s Attendance'}</span>
            <CalendarCheck className={`h-4 w-4 shrink-0 ${attendedSections > 0 ? 'text-emerald-600' : 'text-amber-500'}`} />
          </div>
          <div className="mt-2 text-2xl font-extrabold">
            {attendedSections} / {data.stats.sectionCount}
          </div>
          <div className="text-[11px] text-muted">
            {attendedSections === data.stats.sectionCount && data.stats.sectionCount > 0
              ? (isBn ? 'সব সেকশনের হাজিরা সম্পন্ন ✓' : 'All sections marked ✓')
              : (isBn ? 'হাজিরা নেওয়া বাকি আছে' : 'Pending roll call')}
          </div>
        </div>

        <div className="min-w-0 rounded-2xl border surface p-4 shadow-card">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-muted">
            <span className="truncate">{isBn ? 'আজকের পিরিয়ড' : 'Today’s Classes'}</span>
            <Clock className="h-4 w-4 shrink-0 text-sky-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold">{todaySlots.length}</div>
          <div className="text-[11px] text-muted">
            {dayInfo.isWeekend ? (isBn ? 'রবিবারের সূচি' : 'Next day (Sun)') : (isBn ? DAY_LABELS[dayInfo.code].bn : DAY_LABELS[dayInfo.code].en)}
          </div>
        </div>

        <div className="min-w-0 rounded-2xl border surface p-4 shadow-card">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-muted">
            <span className="truncate">{isBn ? 'পোস্ট করা ডায়েরি' : 'Recent Homework'}</span>
            <NotebookPen className="h-4 w-4 shrink-0 text-gold-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold">{data.stats.homeworkCount}</div>
          <div className="text-[11px] text-muted">{isBn ? 'ডিজিটাল ডায়েরিতে সক্রিয়' : 'Active in Digital Diary'}</div>
        </div>
      </div>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Today's Class Schedule */}
        <div className="min-w-0 overflow-hidden rounded-2xl border surface p-4 shadow-card sm:p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex min-w-0 items-center gap-2 text-base font-extrabold">
              <Clock className="h-5 w-5 shrink-0 text-brand-600" />
              <span className="break-words">
                {dayInfo.isWeekend
                  ? (isBn ? 'রবিবারের ক্লাস সূচি' : 'Sunday’s Class Schedule')
                  : (isBn ? `আজকের ক্লাস (${DAY_LABELS[dayInfo.code].bn})` : `Today’s Classes (${DAY_LABELS[dayInfo.code].en})`)}
              </span>
            </h2>
            <NavLink href={`/${locale}/portal/routine`} spinnerClassName="h-3 w-3 animate-spin" className="shrink-0 text-xs font-bold text-brand-700 hover:underline dark:text-brand-400">
              {isBn ? 'পূর্ণাঙ্গ রুটিন →' : 'Full Routine →'}
            </NavLink>
          </div>
          {dayInfo.isWeekend && (
            <div className="mt-2 inline-block rounded-full bg-gold-400/20 px-2.5 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-400">
              {isBn ? 'শুক্র–শনি সাপ্তাহিক ছুটি · পরবর্তী দিনের ক্লাস' : 'Fri–Sat Weekend · Showing Next School Day'}
            </div>
          )}
          <div className="mt-3 space-y-2">
            {todaySlots.length === 0 ? (
              <p className="rounded-xl surface-muted p-4 text-xs text-muted">
                {isBn ? 'আজ কোনো নির্ধারিত ক্লাস নেই।' : 'No periods scheduled for this day.'}
              </p>
            ) : (
              todaySlots.map((slot) => (
                <div key={slot.id} className="flex min-w-0 items-center justify-between gap-3 rounded-xl surface-muted px-3.5 py-3 text-xs sm:px-4">
                  <div className="min-w-0 flex-1">
                    <div className="break-words font-extrabold">
                      {isBn ? slot.subject.nameBn : slot.subject.nameEn}
                    </div>
                    <div className="truncate text-[11px] text-muted">
                      {isBn ? slot.section.classLevel.nameBn : slot.section.classLevel.nameEn} — {slot.section.name} ({slot.section.version.code === 'ENGLISH' ? 'EV' : 'BV'})
                      {slot.roomNumber ? ` · ${isBn ? 'রুম' : 'Rm'} ${slot.roomNumber}` : ''}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-lg bg-brand-600/10 px-2.5 py-1 font-mono text-[11px] font-bold text-brand-700 dark:text-brand-300">
                    {slot.startTime}–{slot.endTime}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* My Assigned Sections */}
        <div className="min-w-0 overflow-hidden rounded-2xl border surface p-4 shadow-card sm:p-5 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex min-w-0 items-center gap-2 text-base font-extrabold">
              <GraduationCap className="h-5 w-5 shrink-0 text-brand-600" />
              <span className="break-words">{isBn ? 'আমার শ্রেণি ও সেকশন' : 'My Assigned Sections'}</span>
            </h2>
            <NavLink href={`/${locale}/portal/admin/students`} spinnerClassName="h-3 w-3 animate-spin" className="shrink-0 text-xs font-bold text-brand-700 hover:underline dark:text-brand-400">
              {isBn ? 'শিক্ষার্থী →' : 'Students →'}
            </NavLink>
          </div>
          <div className="mt-3 space-y-2.5">
            {data.sections.length === 0 ? (
              <p className="rounded-xl surface-muted p-4 text-xs text-muted">
                {isBn ? 'এখনো কোনো সেকশন বরাদ্দ করা হয়নি।' : 'No sections assigned yet.'}
              </p>
            ) : (
              data.sections.map((s) => {
                const marked = s.todayAttendance.total > 0;
                return (
                  <div key={s.id} className="min-w-0 rounded-xl border surface-muted p-3.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="break-words font-extrabold">
                          {isBn ? s.classLevel.nameBn : s.classLevel.nameEn} — {s.name}
                        </div>
                        <div className="break-words text-[11px] text-muted">
                          {isBn ? s.version.nameBn : s.version.nameEn} · {s.studentCount} {isBn ? 'জন' : 'students'}
                          {s.roomNumber ? ` · ${isBn ? 'রুম' : 'Rm'} ${s.roomNumber}` : ''}
                        </div>
                      </div>
                      <span className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        marked
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}>
                        {marked && <CheckCircle2 className="h-3 w-3" />}
                        {marked ? (isBn ? 'হাজিরা সম্পন্ন' : 'Marked') : (isBn ? 'বাকি' : 'Pending')}
                      </span>
                    </div>
                    {s.isClassTeacher && (
                      <div className="mt-2 inline-block rounded-md bg-brand-600/10 px-2 py-0.5 text-[10px] font-bold text-brand-700 dark:text-brand-300">
                        {isBn ? 'শ্রেণি শিক্ষক' : 'Class Teacher'}
                      </div>
                    )}
                    {s.subjects.length > 0 && (
                      <div className="mt-1.5 break-words text-[10px] text-muted">
                        {isBn ? 'বিষয়:' : 'Subjects:'} {s.subjects.join(', ')}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Recent Homework */}
        <div className="min-w-0 overflow-hidden rounded-2xl border surface p-4 shadow-card sm:p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex min-w-0 items-center gap-2 text-base font-extrabold">
              <BookOpen className="h-5 w-5 shrink-0 text-brand-600" />
              <span className="break-words">{isBn ? 'সাম্প্রতিক হোমওয়ার্ক' : 'Recent Diary & Homework'}</span>
            </h2>
            <NavLink href={`/${locale}/portal/diary`} spinnerClassName="h-3 w-3 animate-spin" className="shrink-0 text-xs font-bold text-brand-700 hover:underline dark:text-brand-400">
              {isBn ? 'নতুন দিন →' : 'Manage →'}
            </NavLink>
          </div>
          <div className="mt-3 space-y-2">
            {data.homework.length === 0 ? (
              <p className="text-xs text-muted">{isBn ? 'কোনো হোমওয়ার্ক পোস্ট করা হয়নি।' : 'No homework posted yet.'}</p>
            ) : (
              data.homework.map((hw) => (
                <div key={hw.id} className="min-w-0 rounded-xl surface-muted p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="min-w-0 break-words font-bold">{isBn ? hw.titleBn : hw.titleEn}</span>
                    {hw.dueDate && (
                      <span className="shrink-0 rounded-full bg-gold-400/20 px-2 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-400">
                        {isBn ? 'জমা' : 'Due'}: {fmtDate(hw.dueDate)}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 break-words text-[11px] text-muted">
                    {isBn ? hw.section.classLevel.nameBn : hw.section.classLevel.nameEn} — {hw.section.name}
                    {hw.subject ? ` · ${isBn ? hw.subject.nameBn : hw.subject.nameEn}` : ''}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Exams & Staff Notices */}
        <div className="min-w-0 space-y-4 lg:col-span-6">
          <div className="min-w-0 overflow-hidden rounded-2xl border surface p-4 shadow-card sm:p-5">
            <h2 className="flex min-w-0 items-center gap-2 text-base font-extrabold">
              <CalendarClock className="h-5 w-5 shrink-0 text-brand-600" />
              <span className="break-words">{isBn ? 'আসন্ন পরীক্ষা' : 'Exams Timeline'}</span>
            </h2>
            <div className="mt-3 space-y-2">
              {data.exams.map((ex) => (
                <div key={ex.id} className="flex min-w-0 items-center justify-between gap-2 rounded-xl surface-muted px-3.5 py-2.5 text-xs">
                  <div className="min-w-0 flex-1">
                    <div className="break-words font-bold">{isBn ? ex.nameBn : ex.nameEn}</div>
                    <div className="font-mono text-[11px] text-muted">
                      {ex.startDate ? fmtDate(ex.startDate) : (isBn ? 'তারিখ নির্ধারণ হয়নি' : 'Date TBA')}
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${ex.isPublished ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'}`}>
                    {ex.isPublished ? (isBn ? 'প্রকাশিত' : 'Published') : (isBn ? 'চলমান / খসড়া' : 'Draft')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="min-w-0 overflow-hidden rounded-2xl border surface p-4 shadow-card sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex min-w-0 items-center gap-2 text-base font-extrabold">
                <Bell className="h-5 w-5 shrink-0 text-brand-600" />
                <span className="break-words">{isBn ? 'স্কুল নোটিশ' : 'Latest Notices'}</span>
              </h2>
              <NavLink href={`/${locale}/portal/notices`} spinnerClassName="h-3 w-3 animate-spin" className="shrink-0 text-xs font-bold text-brand-700 hover:underline dark:text-brand-400">
                {isBn ? 'সব দেখুন →' : 'View all →'}
              </NavLink>
            </div>
            <div className="mt-3 space-y-1.5">
              {data.notices.slice(0, 4).map((n) => (
                <div key={n.id} className="flex min-w-0 items-center justify-between gap-2 rounded-xl surface-muted px-3 py-2 text-xs">
                  <span className="min-w-0 flex-1 truncate font-semibold">{isBn ? n.titleBn : n.titleEn}</span>
                  {n.isPinned && <span className="shrink-0 rounded-full bg-gold-400/20 px-2 py-0.5 text-[9px] font-bold text-gold-600 dark:text-gold-400">Pin</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
