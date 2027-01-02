'use client';

import { useEffect, useMemo, useState, use } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Calendar,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  Eye,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  Mail,
  MapPin,
  NotebookPen,
  Phone,
  QrCode,
  Receipt,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { Avatar } from '@/components/avatar';
import { NavLink } from '@/components/nav-link';

type TabKey =
  | 'overview'
  | 'attendance'
  | 'homework'
  | 'routine'
  | 'exams'
  | 'fees'
  | 'safety'
  | 'notices';

interface PaymentItem {
  id: string;
  receiptNo: string;
  amount: number;
  method: string;
  txReference: string | null;
  paidAt: string;
}

interface InvoiceItem {
  id: string;
  invoiceNo: string;
  title: string;
  billingPeriod: string;
  amountDue: number;
  discount: number;
  amountPaid: number;
  balance: number;
  dueDate: string | null;
  status: string;
  payments?: PaymentItem[];
}

interface RoutineSlot {
  id: string;
  dayOfWeek: 'SUN' | 'MON' | 'TUE' | 'WED' | 'THU';
  startTime: string;
  endTime: string;
  roomNumber: string | null;
  subject: { nameEn: string; nameBn: string; code: string };
  teacher: { fullName: string };
}

interface RubricEntry {
  id: string;
  handwriting: string;
  rhymes: string;
  speaking: string;
  manners: string;
  hygiene: string;
  art: string;
  participation: string;
  teacherNote: string | null;
  exam: { id: string; nameEn: string; nameBn: string };
}

interface ChildOverview {
  studentId: string;
  studentCode: string;
  nameEn: string;
  nameBn: string;
  photoUrl?: string | null;
  bloodGroup?: string | null;
  relation?: string;
  canManageStudentLogin?: boolean;
  canPayFees?: boolean;
  canViewResults?: boolean;
  version: { code: string; nameEn: string; nameBn: string } | null;
  shift?: { code: string; nameEn: string; nameBn: string; startTime: string; endTime: string } | null;
  classLevel: { code?: string; nameEn: string; nameBn: string; isEarlyYears?: boolean } | null;
  section: { name: string; roomNumber?: string | null } | null;
  rollNumber: number | null;
  classTeacher?: {
    fullName: string;
    phone: string | null;
    email: string | null;
    photoUrl: string | null;
    designation: string | null;
  } | null;
  portalControl: { isLoginEnabled: boolean; allowedModules: string[]; lastLoginAt?: string | null } | null;
  authorizedPickups: Array<{
    id: string;
    fullName: string;
    relation: string;
    phone: string;
    photoUrl?: string | null;
    qrToken: string;
  }>;
  attendance: {
    counts: { PRESENT: number; ABSENT: number; LATE: number; LEAVE: number };
    recent?: Array<{ id: string; date: string; status: 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE'; remark?: string | null }>;
    totalDays?: number;
    rate?: number;
  };
  invoices: InvoiceItem[];
  feeSummary?: {
    totalBilled: number;
    totalDiscount: number;
    totalPaid: number;
    totalDue: number;
  };
  reports: Array<{
    examId: string;
    examNameEn: string;
    examNameBn: string;
    averageGpa: number;
    subjects: Array<{
      subjectNameEn: string;
      subjectNameBn: string;
      writtenMarks?: number;
      oralMarks?: number;
      ctMarks?: number;
      totalMarks: number;
      fullMarks?: number;
      grade: string;
      gpa: number;
    }>;
  }>;
  rubrics?: RubricEntry[];
  homework: Array<{
    id: string;
    titleEn: string;
    titleBn: string;
    bodyEn: string;
    bodyBn: string;
    dueDate: string | null;
    createdAt?: string;
    subject?: { nameEn: string; nameBn: string; code: string } | null;
    author?: { fullName: string } | null;
  }>;
  routine?: RoutineSlot[];
}

interface NoticeItem {
  id: string;
  slug?: string;
  titleEn: string;
  titleBn: string;
  bodyEn?: string;
  bodyBn?: string;
  isPinned?: boolean;
  publishedAt: string | null;
}

interface ExamItem {
  id: string;
  nameEn: string;
  nameBn: string;
  termCode: string;
  startDate: string | null;
  endDate: string | null;
  isPublished: boolean;
}

interface HolidayItem {
  id: string;
  titleEn: string;
  titleBn: string;
  holidayType: string;
  startDate: string;
  endDate: string;
}

interface CampusInfo {
  nameEn: string;
  nameBn: string;
  phone: string | null;
  email: string | null;
  addressEn: string | null;
  addressBn: string | null;
}

const SCHOOL_DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU'] as const;
const DAY_LABELS: Record<string, { en: string; bn: string }> = {
  SUN: { en: 'Sunday', bn: 'রবিবার' },
  MON: { en: 'Monday', bn: 'সোমবার' },
  TUE: { en: 'Tuesday', bn: 'মঙ্গলবার' },
  WED: { en: 'Wednesday', bn: 'বুধবার' },
  THU: { en: 'Thursday', bn: 'বৃহস্পতিবার' },
};

const RUBRIC_LABEL: Record<string, { en: string; bn: string; cls: string }> = {
  EXCELLENT: { en: 'Excellent', bn: 'চমৎকার', cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' },
  VERY_GOOD: { en: 'Very Good', bn: 'খুব ভালো', cls: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300' },
  GOOD: { en: 'Good', bn: 'ভালো', cls: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' },
  NEEDS_PRACTICE: { en: 'Needs Practice', bn: 'অনুশীলন প্রয়োজন', cls: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300' },
};

function getDhakaTodayDay(): { code: string; isWeekend: boolean } {
  const short = new Date().toLocaleDateString('en-US', { weekday: 'short', timeZone: 'Asia/Dhaka' }).toUpperCase();
  if (short === 'FRI' || short === 'SAT') return { code: 'SUN', isWeekend: true };
  if (['SUN', 'MON', 'TUE', 'WED', 'THU'].includes(short)) return { code: short, isWeekend: false };
  return { code: 'SUN', isWeekend: false };
}

export default function ParentDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [children, setChildren] = useState<ChildOverview[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [exams, setExams] = useState<ExamItem[]>([]);
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);
  const [campus, setCampus] = useState<CampusInfo | null>(null);
  const [selectedId, setSelectedId] = useState('');
  const [tab, setTab] = useState<TabKey>('overview');
  const [expandedInvId, setExpandedInvId] = useState<string | null>(null);
  const [viewingNotice, setViewingNotice] = useState<NoticeItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const todayInfo = useMemo(() => getDhakaTodayDay(), []);

  useEffect(() => {
    setError('');
    apiFetch<{
      children: ChildOverview[];
      notices: NoticeItem[];
      exams?: ExamItem[];
      holidays?: HolidayItem[];
      campus?: CampusInfo | null;
    }>('/erp/portal/parent-overview')
      .then((d) => {
        setChildren(d.children || []);
        setNotices(d.notices || []);
        setExams(d.exams || []);
        setHolidays(d.holidays || []);
        setCampus(d.campus || null);
        if (d.children?.[0]) setSelectedId(d.children[0].studentId);
      })
      .catch((err) =>
        setError(
          err instanceof Error
            ? err.message
            : isBn
              ? 'তথ্য লোড করা যায়নি।'
              : 'Could not load parent dashboard data.',
        ),
      )
      .finally(() => setLoading(false));
  }, [isBn]);

  const active = children.find((c) => c.studentId === selectedId) ?? children[0];

  const examRoutineNotice = useMemo(
    () =>
      notices.find((n) => /exam.*routine|পরীক্ষার রুটিন/i.test(`${n.titleEn} ${n.titleBn}`)) || null,
    [notices],
  );

  const fmtDate = (iso: string | null | undefined, long = false) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString(isBn ? 'bn-BD' : 'en-GB', {
      day: '2-digit',
      month: long ? 'long' : 'short',
      year: 'numeric',
      timeZone: 'Asia/Dhaka',
    });
  };

  const fmtMoney = (n: number) => `৳ ${Math.round(n || 0).toLocaleString(isBn ? 'bn-BD' : 'en-US')}`;

  if (loading) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
        <p className="text-sm font-medium text-muted">
          {isBn ? 'সন্তানের লাইভ তথ্য লোড হচ্ছে...' : 'Loading your child’s live dashboard...'}
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
        {error}
      </div>
    );
  }

  const tabs: Array<{ key: TabKey; label: string; icon: typeof LayoutDashboard; badge?: string | number }> = [
    { key: 'overview', label: isBn ? 'এক নজরে' : 'Overview', icon: LayoutDashboard },
    { key: 'attendance', label: isBn ? 'হাজিরা' : 'Attendance', icon: CalendarCheck, badge: active?.attendance.rate != null ? `${active.attendance.rate}%` : undefined },
    { key: 'homework', label: isBn ? 'প্রতিদিনের কাজ' : 'Daily Tasks', icon: NotebookPen, badge: active?.homework.length || undefined },
    { key: 'routine', label: isBn ? 'ক্লাস রুটিন' : 'Class Routine', icon: Clock },
    { key: 'exams', label: isBn ? 'পরীক্ষা ও রেজাল্ট' : 'Exams & Results', icon: Award },
    {
      key: 'fees',
      label: isBn ? 'ফি ও রসিদ' : 'Fees & Receipts',
      icon: Wallet,
      badge: active?.feeSummary && active.feeSummary.totalDue > 0 ? (isBn ? 'বকেয়া' : 'DUE') : undefined,
    },
    { key: 'safety', label: isBn ? 'পিকআপ ও সেফটি' : 'Pickup & Safety', icon: QrCode },
    { key: 'notices', label: isBn ? 'নোটিশ ও ছুটি' : 'Notices & Holidays', icon: Bell, badge: notices.length || undefined },
  ];

  const feeSummary = active?.feeSummary ?? { totalBilled: 0, totalDiscount: 0, totalPaid: 0, totalDue: 0 };
  const netPayable = Math.max(0, feeSummary.totalBilled - feeSummary.totalDiscount);
  const feePaidPct = netPayable > 0 ? Math.min(100, Math.round((feeSummary.totalPaid / netPayable) * 100)) : 100;
  const attCounts = active?.attendance.counts ?? { PRESENT: 0, ABSENT: 0, LATE: 0, LEAVE: 0 };
  const attTotal = active?.attendance.totalDays ?? attCounts.PRESENT + attCounts.ABSENT + attCounts.LATE + attCounts.LEAVE;
  const attRate = active?.attendance.rate ?? (attTotal > 0 ? Math.round(((attCounts.PRESENT + attCounts.LATE) / attTotal) * 100) : 100);
  const todaySlots = (active?.routine ?? []).filter((s) => s.dayOfWeek === todayInfo.code);
  const nextExam = exams.find((ex) => ex.startDate && new Date(ex.startDate) >= new Date()) ?? exams[0] ?? null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            {isBn ? 'অভিভাবক ড্যাশবোর্ড' : 'Parent Dashboard'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn
              ? 'সন্তানের হাজিরা, প্রতিদিনের কাজ, ক্লাস ও পরীক্ষার রুটিন, ফি ও রসিদ — সবকিছু এক জায়গায়।'
              : 'Everything about your child’s school day — attendance, daily tasks, routines, fees & results.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <NavLink
            href={`/${locale}/portal/parent/controls`}
            spinnerClassName="h-3.5 w-3.5 animate-spin"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700 transition"
          >
            <ShieldCheck className="h-4 w-4" />
            {isBn ? 'প্যারেন্ট কন্ট্রোল' : 'Parent Controls'}
          </NavLink>
        </div>
      </div>

      {children.length === 0 ? (
        <div className="rounded-3xl border border-dashed surface p-12 text-center shadow-card">
          <Users className="mx-auto h-10 w-10 text-muted" />
          <h2 className="mt-3 text-base font-extrabold">
            {isBn ? 'এখনো কোনো সন্তান যুক্ত হয়নি' : 'No verified children linked yet'}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-muted">
            {isBn
              ? 'স্কুল অফিস থেকে পাওয়া Claim Code দিয়ে অথবা সন্তানের তথ্য দিয়ে রেজিস্ট্রেশন সম্পন্ন করুন।'
              : 'Please contact the school office with your Admission Claim Code to link your child.'}
          </p>
        </div>
      ) : (
        <>
          {/* Sibling Switcher Pills */}
          <div className="flex flex-wrap gap-2.5">
            {children.map((c) => {
              const selected = c.studentId === active?.studentId;
              return (
                <button
                  key={c.studentId}
                  type="button"
                  onClick={() => {
                    setSelectedId(c.studentId);
                    setExpandedInvId(null);
                  }}
                  className={`flex items-center gap-3 rounded-2xl border px-4 py-2.5 text-left transition ${
                    selected
                      ? 'border-brand-600 bg-brand-600 text-white shadow-md ring-2 ring-brand-500/25'
                      : 'surface hover:border-brand-400'
                  }`}
                >
                  <Avatar src={c.photoUrl} name={c.nameEn} size="sm" />
                  <div>
                    <div className="text-sm font-extrabold leading-tight">
                      {isBn ? c.nameBn : c.nameEn}
                    </div>
                    <div className={`text-[11px] font-medium ${selected ? 'text-emerald-100' : 'text-muted'}`}>
                      {c.classLevel ? (isBn ? c.classLevel.nameBn : c.classLevel.nameEn) : ''}
                      {c.section ? ` (${c.section.name})` : ''} · {c.version?.code === 'ENGLISH' ? 'EV' : 'BV'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {active && (
            <>
              {/* Hero Child Summary Card */}
              <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-800 via-brand-900 to-[#022119] p-5 text-white shadow-soft sm:p-6">
                <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
                  <div className="flex items-center gap-4">
                    <div className="shrink-0 rounded-2xl ring-2 ring-gold-400/50">
                      <Avatar src={active.photoUrl} name={active.nameEn} size="lg" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-extrabold sm:text-2xl">
                          {isBn ? active.nameBn : active.nameEn}
                        </h2>
                        <span className="rounded-full bg-gold-400/25 px-2.5 py-0.5 text-[10px] font-bold text-gold-300">
                          {active.studentCode}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-emerald-100/90">
                        <span className="inline-flex items-center gap-1 font-semibold">
                          <GraduationCap className="h-3.5 w-3.5 text-gold-300" />
                          {active.classLevel ? (isBn ? active.classLevel.nameBn : active.classLevel.nameEn) : '—'}
                          {active.section ? ` — ${active.section.name}` : ''}
                        </span>
                        {active.rollNumber != null && (
                          <span>• {isBn ? `রোল #${active.rollNumber}` : `Roll #${active.rollNumber}`}</span>
                        )}
                        {active.version && (
                          <span>• {isBn ? active.version.nameBn : active.version.nameEn}</span>
                        )}
                        {active.shift && (
                          <span>• {isBn ? active.shift.nameBn : active.shift.nameEn} ({active.shift.startTime}–{active.shift.endTime})</span>
                        )}
                        {active.bloodGroup && <span>• {active.bloodGroup}</span>}
                      </div>
                    </div>
                  </div>

                  {/* Class Teacher Contact Chip */}
                  {active.classTeacher && (
                    <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
                      <Avatar src={active.classTeacher.photoUrl} name={active.classTeacher.fullName} size="sm" />
                      <div className="min-w-0 text-xs">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-gold-300">
                          {isBn ? 'শ্রেণি শিক্ষক' : 'Class Teacher'}
                        </div>
                        <div className="truncate font-bold text-white">{active.classTeacher.fullName}</div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-emerald-100/90">
                          {active.classTeacher.phone && (
                            <a href={`tel:${active.classTeacher.phone}`} className="inline-flex items-center gap-1 hover:text-white">
                              <Phone className="h-3 w-3 text-gold-300" />
                              {active.classTeacher.phone}
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 4 At-a-Glance Clickable KPI Cards */}
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <button
                  type="button"
                  onClick={() => setTab('attendance')}
                  className="rounded-2xl border surface p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand-500"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-muted">
                    <span>{isBn ? 'হাজিরার হার' : 'Attendance Rate'}</span>
                    <CalendarCheck className="h-4 w-4 text-brand-600" />
                  </div>
                  <div className="mt-2 text-2xl font-extrabold text-brand-700 dark:text-brand-300">
                    {attRate}%
                  </div>
                  <div className="mt-1 text-[11px] text-muted">
                    {isBn
                      ? `উপস্থিত ${attCounts.PRESENT} · অনুপস্থিত ${attCounts.ABSENT} · দেরি ${attCounts.LATE}`
                      : `${attCounts.PRESENT} Present · ${attCounts.ABSENT} Absent · ${attCounts.LATE} Late`}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('fees')}
                  className="rounded-2xl border surface p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand-500"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-muted">
                    <span>{isBn ? 'ফি পরিশোধ ও বকেয়া' : 'Fees Paid & Remaining'}</span>
                    <Wallet className={`h-4 w-4 ${feeSummary.totalDue > 0 ? 'text-rose-500' : 'text-brand-600'}`} />
                  </div>
                  <div className={`mt-2 text-2xl font-extrabold ${feeSummary.totalDue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-brand-700 dark:text-brand-300'}`}>
                    {feeSummary.totalDue > 0 ? `${isBn ? 'বকেয়া' : 'Due'} ${fmtMoney(feeSummary.totalDue)}` : (isBn ? 'সম্পূর্ণ পরিশোধিত' : 'All Cleared ✓')}
                  </div>
                  <div className="mt-1 text-[11px] text-muted">
                    {isBn ? `পরিশোধিত: ${fmtMoney(feeSummary.totalPaid)} (${feePaidPct}%)` : `Paid: ${fmtMoney(feeSummary.totalPaid)} (${feePaidPct}%)`}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('homework')}
                  className="rounded-2xl border surface p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand-500"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-muted">
                    <span>{isBn ? 'প্রতিদিনের কাজ' : 'Daily Tasks / Diary'}</span>
                    <NotebookPen className="h-4 w-4 text-sky-600" />
                  </div>
                  <div className="mt-2 text-2xl font-extrabold">
                    {active.homework.length}{' '}
                    <span className="text-xs font-semibold text-muted">
                      {isBn ? 'টি কাজ' : 'tasks'}
                    </span>
                  </div>
                  <div className="mt-1 truncate text-[11px] text-muted">
                    {active.homework[0]
                      ? isBn ? active.homework[0].titleBn : active.homework[0].titleEn
                      : isBn ? 'নতুন কোনো কাজ নেই' : 'No homework posted yet'}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTab('exams')}
                  className="rounded-2xl border surface p-4 text-left shadow-card transition hover:-translate-y-0.5 hover:border-brand-500"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-muted">
                    <span>{isBn ? 'পরীক্ষা ও ফলাফল' : 'Exams & Latest Result'}</span>
                    <Award className="h-4 w-4 text-gold-500" />
                  </div>
                  <div className="mt-2 text-2xl font-extrabold text-gold-600 dark:text-gold-400">
                    {active.reports[0]
                      ? `GPA ${active.reports[0].averageGpa.toFixed(2)}`
                      : (active.rubrics?.length ?? 0) > 0
                        ? (isBn ? 'রুব্রিক প্রস্তুত' : 'Rubric Ready')
                        : nextExam?.startDate
                          ? fmtDate(nextExam.startDate)
                          : (isBn ? 'চলমান' : 'Upcoming')}
                  </div>
                  <div className="mt-1 truncate text-[11px] text-muted">
                    {nextExam
                      ? `${isBn ? nextExam.nameBn : nextExam.nameEn}${nextExam.startDate ? ` · ${fmtDate(nextExam.startDate)}` : ''}`
                      : isBn ? 'কোনো পরীক্ষার তারিখ নেই' : 'View exam routine & grades'}
                  </div>
                </button>
              </div>

              {/* Clean Tab Navigation */}
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {tabs.map((item) => {
                  const Icon = item.icon;
                  const isActive = tab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setTab(item.key)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                        isActive
                          ? 'bg-brand-700 text-white shadow-sm'
                          : 'border surface text-muted hover:border-brand-400 hover:text-brand-700 dark:hover:text-brand-300'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{item.label}</span>
                      {item.badge !== undefined && (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                            isActive
                              ? 'bg-white/20 text-white'
                              : item.badge === 'DUE' || item.badge === 'বকেয়া'
                                ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                                : 'surface-muted text-muted'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: OVERVIEW */}
              {tab === 'overview' && (
                <div className="grid gap-5 lg:grid-cols-2">
                  {/* Today's Classes Snapshot */}
                  <div className="rounded-2xl border surface p-5 shadow-card">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-base font-extrabold">
                        <Clock className="h-5 w-5 text-brand-600" />
                        {todayInfo.isWeekend
                          ? (isBn ? 'রবিবারের ক্লাসসমূহ' : 'Sunday’s Classes')
                          : (isBn ? `আজকের ক্লাস (${DAY_LABELS[todayInfo.code].bn})` : `Today’s Classes (${DAY_LABELS[todayInfo.code].en})`)}
                      </h3>
                      <button type="button" onClick={() => setTab('routine')} className="text-xs font-bold text-brand-700 hover:underline dark:text-brand-400">
                        {isBn ? 'সম্পূর্ণ রুটিন →' : 'Full Routine →'}
                      </button>
                    </div>
                    {todayInfo.isWeekend && (
                      <div className="mt-2 inline-block rounded-full bg-gold-400/20 px-2.5 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-400">
                        {isBn ? 'শুক্র–শনি সাপ্তাহিক ছুটি · পরবর্তী দিনের রুটিন' : 'Fri–Sat Weekend · Showing Next School Day'}
                      </div>
                    )}
                    <div className="mt-3 space-y-2">
                      {todaySlots.length === 0 ? (
                        <p className="text-xs text-muted">{isBn ? 'রুটিন এখনো প্রকাশ হয়নি।' : 'No class routine published yet.'}</p>
                      ) : (
                        todaySlots.map((slot) => (
                          <div key={slot.id} className="flex items-center justify-between gap-3 rounded-xl surface-muted px-3.5 py-2.5 text-xs">
                            <div className="min-w-0">
                              <div className="font-bold">{isBn ? slot.subject.nameBn : slot.subject.nameEn}</div>
                              <div className="truncate text-[11px] text-muted">
                                {slot.teacher.fullName}{slot.roomNumber ? ` · ${isBn ? 'রুম' : 'Room'} ${slot.roomNumber}` : ''}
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

                  {/* Fee Given vs Remaining Visual Card */}
                  <div className="rounded-2xl border surface p-5 shadow-card">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-base font-extrabold">
                        <Wallet className="h-5 w-5 text-brand-600" />
                        {isBn ? 'ফি হিসাব (পরিশোধিত ও বকেয়া)' : 'Fee Given & Remaining'}
                      </h3>
                      <button type="button" onClick={() => setTab('fees')} className="text-xs font-bold text-brand-700 hover:underline dark:text-brand-400">
                        {isBn ? 'সব রসিদ →' : 'All Receipts →'}
                      </button>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                      <div className="rounded-xl surface-muted p-3">
                        <div className="text-[10px] font-bold uppercase text-muted">{isBn ? 'মোট বিল' : 'Total Fee'}</div>
                        <div className="mt-1 text-sm font-extrabold sm:text-base">{fmtMoney(netPayable)}</div>
                      </div>
                      <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40">
                        <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">{isBn ? 'পরিশোধিত' : 'Paid'}</div>
                        <div className="mt-1 text-sm font-extrabold text-emerald-700 dark:text-emerald-300 sm:text-base">{fmtMoney(feeSummary.totalPaid)}</div>
                      </div>
                      <div className={`rounded-xl p-3 ${feeSummary.totalDue > 0 ? 'bg-rose-50 dark:bg-rose-950/40' : 'bg-brand-50 dark:bg-brand-950/40'}`}>
                        <div className={`text-[10px] font-bold uppercase ${feeSummary.totalDue > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-brand-700 dark:text-brand-300'}`}>
                          {isBn ? 'বাকি' : 'Remaining'}
                        </div>
                        <div className={`mt-1 text-sm font-extrabold sm:text-base ${feeSummary.totalDue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-brand-700 dark:text-brand-300'}`}>
                          {fmtMoney(feeSummary.totalDue)}
                        </div>
                      </div>
                    </div>
                    <div className="mt-4">
                      <div className="mb-1 flex justify-between text-[11px] font-bold">
                        <span className="text-muted">{isBn ? 'পরিশোধের অগ্রগতি' : 'Payment Progress'}</span>
                        <span className="text-brand-700 dark:text-brand-300">{feePaidPct}%</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-brand-600 to-emerald-400 transition-all"
                          style={{ width: `${feePaidPct}%` }}
                        />
                      </div>
                    </div>
                    <div className="mt-4 space-y-1.5">
                      {active.invoices.slice(0, 3).map((inv) => (
                        <div key={inv.id} className="flex items-center justify-between text-xs">
                          <span className="truncate text-muted">{inv.title}</span>
                          <span className={`shrink-0 font-bold ${inv.balance > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                            {inv.balance > 0 ? `${isBn ? 'বাকি' : 'Due'} ${fmtMoney(inv.balance)}` : `${isBn ? 'পরিশোধিত' : 'Paid'} ✓`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Recent Daily Tasks */}
                  <div className="rounded-2xl border surface p-5 shadow-card">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-base font-extrabold">
                        <NotebookPen className="h-5 w-5 text-brand-600" />
                        {isBn ? 'সাম্প্রতিক প্রতিদিনের কাজ' : 'Latest Daily Tasks'}
                      </h3>
                      <button type="button" onClick={() => setTab('homework')} className="text-xs font-bold text-brand-700 hover:underline dark:text-brand-400">
                        {isBn ? 'সব দেখুন →' : 'See all →'}
                      </button>
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {active.homework.length === 0 ? (
                        <p className="text-xs text-muted">{isBn ? 'কোনো হোমওয়ার্ক নেই।' : 'No homework posted yet.'}</p>
                      ) : (
                        active.homework.slice(0, 3).map((hw) => (
                          <div key={hw.id} className="rounded-xl border surface-muted p-3">
                            <div className="flex flex-wrap items-center justify-between gap-1">
                              <span className="text-xs font-extrabold">{isBn ? hw.titleBn : hw.titleEn}</span>
                              {hw.dueDate && (
                                <span className="rounded-full bg-gold-400/20 px-2 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-400">
                                  {isBn ? `জমা: ${fmtDate(hw.dueDate)}` : `Due: ${fmtDate(hw.dueDate)}`}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 line-clamp-2 text-[11px] text-muted">{isBn ? hw.bodyBn : hw.bodyEn}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Pinned Notices & School Support */}
                  <div className="space-y-4">
                    <div className="rounded-2xl border surface p-5 shadow-card">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="flex items-center gap-2 text-base font-extrabold">
                          <Bell className="h-5 w-5 text-brand-600" />
                          {isBn ? 'গুরুত্বপূর্ণ নোটিশ' : 'Latest School Notices'}
                        </h3>
                        <button type="button" onClick={() => setTab('notices')} className="text-xs font-bold text-brand-700 hover:underline dark:text-brand-400">
                          {isBn ? 'সব নোটিশ →' : 'View all →'}
                        </button>
                      </div>
                      <div className="mt-3 space-y-2">
                        {notices.slice(0, 3).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => setViewingNotice(n)}
                            className="flex w-full items-center justify-between gap-2 rounded-xl surface-muted px-3.5 py-2.5 text-left text-xs transition hover:border-brand-400 hover:bg-brand-50/50 dark:hover:bg-brand-950/30"
                          >
                            <span className="truncate font-bold">{isBn ? n.titleBn : n.titleEn}</span>
                            <Eye className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                          </button>
                        ))}
                      </div>
                    </div>

                    {campus && (
                      <div className="rounded-2xl border surface-muted p-4 text-xs">
                        <div className="font-extrabold text-brand-800 dark:text-brand-300">
                          {isBn ? 'স্কুল অফিস ও যোগাযোগ' : 'School Office & Contact'}
                        </div>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-muted">
                          {campus.phone && (
                            <a href={`tel:${campus.phone}`} className="inline-flex items-center gap-1 font-semibold hover:text-brand-700">
                              <Phone className="h-3 w-3 text-brand-600" /> {campus.phone}
                            </a>
                          )}
                          {campus.email && (
                            <a href={`mailto:${campus.email}`} className="inline-flex items-center gap-1 font-semibold hover:text-brand-700">
                              <Mail className="h-3 w-3 text-brand-600" /> {campus.email}
                            </a>
                          )}
                          {(campus.addressEn || campus.addressBn) && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-brand-600" /> {isBn ? campus.addressBn : campus.addressEn}
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: ATTENDANCE */}
              {tab === 'attendance' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border surface p-5 shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-base font-extrabold">
                        <CalendarCheck className="h-5 w-5 text-brand-600" />
                        {isBn ? 'উপস্থিতির বিস্তারিত (সর্বশেষ ৩০ কার্যদিবস)' : 'Attendance Summary (Last 30 Records)'}
                      </h3>
                      <span className="rounded-full bg-brand-100 px-3 py-1 text-xs font-extrabold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                        {attRate}% {isBn ? 'উপস্থিতি' : 'Attendance'}
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
                      <div className="rounded-2xl bg-brand-50 p-4 dark:bg-brand-950/40"><div className="text-2xl font-extrabold text-brand-700 dark:text-brand-300">{attCounts.PRESENT}</div><div className="text-xs font-bold text-muted">{isBn ? 'উপস্থিত' : 'Present'}</div></div>
                      <div className="rounded-2xl bg-rose-50 p-4 dark:bg-rose-950/40"><div className="text-2xl font-extrabold text-rose-600">{attCounts.ABSENT}</div><div className="text-xs font-bold text-muted">{isBn ? 'অনুপস্থিত' : 'Absent'}</div></div>
                      <div className="rounded-2xl bg-amber-50 p-4 dark:bg-amber-950/40"><div className="text-2xl font-extrabold text-amber-600">{attCounts.LATE}</div><div className="text-xs font-bold text-muted">{isBn ? 'দেরি' : 'Late'}</div></div>
                      <div className="rounded-2xl bg-sky-50 p-4 dark:bg-sky-950/40"><div className="text-2xl font-extrabold text-sky-600">{attCounts.LEAVE}</div><div className="text-xs font-bold text-muted">{isBn ? 'ছুটি' : 'Leave'}</div></div>
                    </div>

                    <div className="mt-6">
                      <h4 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-muted">
                        {isBn ? 'তারিখ অনুযায়ী উপস্থিতির রেকর্ড' : 'Day-by-Day Attendance Log'}
                      </h4>
                      {(active.attendance.recent ?? []).length === 0 ? (
                        <p className="text-xs text-muted">{isBn ? 'কোনো হাজিরা রেকর্ড পাওয়া যায়নি।' : 'No attendance records yet.'}</p>
                      ) : (
                        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {(active.attendance.recent ?? []).map((r) => (
                            <div key={r.id} className="flex items-center justify-between rounded-xl border surface-muted px-3.5 py-2.5 text-xs">
                              <span className="font-semibold">{fmtDate(r.date)}</span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                  r.status === 'PRESENT'
                                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                    : r.status === 'ABSENT'
                                      ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                      : r.status === 'LATE'
                                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                        : 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                                }`}
                              >
                                {r.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: DAILY TASKS / HOMEWORK */}
              {tab === 'homework' && (
                <div className="space-y-3">
                  {active.homework.length === 0 ? (
                    <div className="rounded-2xl border surface p-10 text-center text-sm text-muted">
                      {isBn ? 'এখনো কোনো হোমওয়ার্ক দেওয়া হয়নি।' : 'No daily tasks or homework posted yet.'}
                    </div>
                  ) : (
                    active.homework.map((hw) => (
                      <div key={hw.id} className="rounded-2xl border surface p-5 shadow-card">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {hw.subject && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-bold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                                <BookOpen className="h-3 w-3" />
                                {isBn ? hw.subject.nameBn : hw.subject.nameEn}
                              </span>
                            )}
                            {hw.dueDate && (
                              <span className="rounded-full bg-gold-400/20 px-2.5 py-0.5 text-[11px] font-bold text-gold-600 dark:text-gold-400">
                                {isBn ? `জমা দেওয়ার তারিখ: ${fmtDate(hw.dueDate)}` : `Due: ${fmtDate(hw.dueDate)}`}
                              </span>
                            )}
                          </div>
                          {hw.author?.fullName && (
                            <span className="text-[11px] font-medium text-muted">{hw.author.fullName}</span>
                          )}
                        </div>
                        <h3 className="mt-2.5 text-base font-extrabold">{isBn ? hw.titleBn : hw.titleEn}</h3>
                        <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-muted">
                          {isBn ? hw.bodyBn : hw.bodyEn}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* TAB 4: CLASS ROUTINE */}
              {tab === 'routine' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="flex items-center gap-2 text-base font-extrabold">
                      <Clock className="h-5 w-5 text-brand-600" />
                      {isBn ? 'সাপ্তাহিক ক্লাস রুটিন' : 'Weekly Class Routine'}
                    </h3>
                    <span className="rounded-full bg-gold-400/20 px-3 py-1 text-[11px] font-bold text-gold-600 dark:text-gold-400">
                      {isBn ? 'সাপ্তাহিক ছুটি: শুক্র ও শনি' : 'Weekly Weekend: Fri & Sat'}
                    </span>
                  </div>
                  <div className="grid gap-4 md:grid-cols-5">
                    {SCHOOL_DAYS.map((day) => {
                      const isToday = !todayInfo.isWeekend && todayInfo.code === day;
                      const slots = (active.routine ?? []).filter((s) => s.dayOfWeek === day);
                      return (
                        <div
                          key={day}
                          className={`rounded-2xl border p-4 shadow-card ${
                            isToday ? 'border-brand-500 ring-2 ring-brand-500/20 surface' : 'surface'
                          }`}
                        >
                          <div className="mb-3 flex items-center justify-between border-b pb-2 dark:border-slate-800">
                            <span className="text-xs font-extrabold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                              {isBn ? DAY_LABELS[day].bn : DAY_LABELS[day].en}
                            </span>
                            {isToday && (
                              <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[9px] font-bold text-white">
                                {isBn ? 'আজ' : 'TODAY'}
                              </span>
                            )}
                          </div>
                          <div className="space-y-2">
                            {slots.length === 0 ? (
                              <p className="text-[11px] text-muted">{isBn ? 'কোনো ক্লাস নেই' : 'No classes'}</p>
                            ) : (
                              slots.map((slot) => (
                                <div key={slot.id} className="rounded-xl surface-muted p-2.5 text-xs">
                                  <div className="font-mono text-[10px] font-bold text-brand-700 dark:text-brand-300">
                                    {slot.startTime}–{slot.endTime}
                                  </div>
                                  <div className="mt-0.5 font-bold">{isBn ? slot.subject.nameBn : slot.subject.nameEn}</div>
                                  <div className="text-[10px] text-muted">
                                    {slot.teacher.fullName}{slot.roomNumber ? ` · ${isBn ? 'রুম' : 'Rm'} ${slot.roomNumber}` : ''}
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 5: EXAMS & RESULTS */}
              {tab === 'exams' && (
                <div className="space-y-5">
                  {/* Upcoming Exam Dates & Full Exam Routine Notice */}
                  <div className="rounded-2xl border surface p-5 shadow-card">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2 text-base font-extrabold">
                        <CalendarClock className="h-5 w-5 text-brand-600" />
                        {isBn ? 'পরীক্ষার সময়সূচি ও রুটিন' : 'Exam Schedule & Routine'}
                      </h3>
                      {examRoutineNotice && (
                        <button
                          type="button"
                          onClick={() => setViewingNotice(examRoutineNotice)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {isBn ? 'পূর্ণাঙ্গ পরীক্ষার রুটিন দেখুন' : 'View Full Exam Routine'}
                        </button>
                      )}
                    </div>
                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      {exams.map((ex) => (
                        <div key={ex.id} className="rounded-2xl border surface-muted p-4 text-xs">
                          <div className="flex items-center justify-between gap-1">
                            <span className="rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-bold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                              {ex.termCode.replace(/_/g, ' ')}
                            </span>
                            <span className={`text-[10px] font-bold ${ex.isPublished ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                              {ex.isPublished ? (isBn ? 'ফলাফল প্রকাশিত' : 'Published') : (isBn ? 'আসন্ন' : 'Upcoming')}
                            </span>
                          </div>
                          <div className="mt-2 font-extrabold">{isBn ? ex.nameBn : ex.nameEn}</div>
                          <div className="mt-1 font-mono text-[11px] text-muted">
                            {ex.startDate ? fmtDate(ex.startDate) : (isBn ? 'তারিখ নির্ধারণ হয়নি' : 'Date TBA')}
                            {ex.endDate ? ` → ${fmtDate(ex.endDate)}` : ''}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Published GPA 5.0 Results */}
                  {active.reports.length > 0 && (
                    <div className="space-y-4">
                      {active.reports.map((rep) => (
                        <div key={rep.examId} className="rounded-2xl border surface p-5 shadow-card">
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3 dark:border-slate-800">
                            <h3 className="flex items-center gap-2 text-base font-extrabold">
                              <Award className="h-5 w-5 text-gold-500" />
                              {isBn ? rep.examNameBn : rep.examNameEn}
                            </h3>
                            <span className="rounded-full bg-brand-600 px-3.5 py-1 text-xs font-extrabold text-white">
                              GPA {rep.averageGpa.toFixed(2)}
                            </span>
                          </div>
                          <div className="mt-3 overflow-x-auto">
                            <table className="w-full text-left text-xs sm:text-sm">
                              <thead className="surface-muted text-[11px] uppercase tracking-wider text-muted">
                                <tr>
                                  <th className="px-3 py-2">{isBn ? 'বিষয়' : 'Subject'}</th>
                                  <th className="px-3 py-2 text-center">{isBn ? 'প্রাপ্ত নম্বর' : 'Marks'}</th>
                                  <th className="px-3 py-2 text-center">{isBn ? 'গ্রেড' : 'Grade'}</th>
                                  <th className="px-3 py-2 text-right">GPA</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y dark:divide-slate-800">
                                {rep.subjects.map((s) => (
                                  <tr key={s.subjectNameEn}>
                                    <td className="px-3 py-2.5 font-semibold">{isBn ? s.subjectNameBn : s.subjectNameEn}</td>
                                    <td className="px-3 py-2.5 text-center font-bold">{s.totalMarks}</td>
                                    <td className="px-3 py-2.5 text-center">
                                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${s.grade === 'F' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' : 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300'}`}>
                                        {s.grade}
                                      </span>
                                    </td>
                                    <td className="px-3 py-2.5 text-right font-bold">{s.gpa.toFixed(2)}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Play–KG Competency Rubric Evaluation */}
                  {(active.rubrics ?? []).length > 0 && (
                    <div className="space-y-4">
                      {(active.rubrics ?? []).map((rb) => (
                        <div key={rb.id} className="rounded-2xl border surface p-5 shadow-card">
                          <h3 className="flex items-center gap-2 text-base font-extrabold">
                            <Sparkles className="h-5 w-5 text-gold-500" />
                            {isBn ? `${rb.exam.nameBn} — মূল্যায়ন রুব্রিক` : `${rb.exam.nameEn} — Early-Years Rubric`}
                          </h3>
                          <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                            {(
                              [
                                ['handwriting', isBn ? 'হাতের লেখা' : 'Handwriting'],
                                ['rhymes', isBn ? 'ছড়া ও আবৃত্তি' : 'Rhymes'],
                                ['speaking', isBn ? 'কথা বলার দক্ষতা' : 'Speaking'],
                                ['manners', isBn ? 'আচরণ ও শিষ্টাচার' : 'Manners'],
                                ['hygiene', isBn ? 'পরিচ্ছন্নতা' : 'Hygiene'],
                                ['art', isBn ? 'ছবি আঁকা' : 'Art & Craft'],
                                ['participation', isBn ? 'অংশগ্রহণ' : 'Participation'],
                              ] as const
                            ).map(([k, lbl]) => {
                              const val = rb[k];
                              const info = RUBRIC_LABEL[val] || { en: val, bn: val, cls: 'surface-muted' };
                              return (
                                <div key={k} className="flex items-center justify-between rounded-xl border surface-muted px-3 py-2 text-xs">
                                  <span className="font-semibold text-muted">{lbl}</span>
                                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${info.cls}`}>
                                    {isBn ? info.bn : info.en}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                          {rb.teacherNote && (
                            <div className="mt-3 rounded-xl border border-brand-200 bg-brand-50/50 p-3 text-xs dark:border-brand-900 dark:bg-brand-950/30">
                              <strong className="text-brand-700 dark:text-brand-300">
                                {isBn ? 'শিক্ষকের মন্তব্য:' : 'Teacher’s Note:'}
                              </strong>{' '}
                              {rb.teacherNote}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {active.reports.length === 0 && (active.rubrics ?? []).length === 0 && (
                    <div className="rounded-2xl border surface p-8 text-center text-xs text-muted">
                      {isBn ? 'এখনো কোনো প্রকাশিত রেজাল্ট নেই।' : 'No published exam results yet.'}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 6: FEES & RECEIPTS */}
              {tab === 'fees' && (
                <div className="space-y-4">
                  {/* Totals Summary */}
                  <div className="grid gap-3 sm:grid-cols-4">
                    <div className="rounded-2xl border surface p-4 shadow-card">
                      <div className="text-[11px] font-bold uppercase text-muted">{isBn ? 'মোট ফি বিল' : 'Total Billed'}</div>
                      <div className="mt-1 text-xl font-extrabold">{fmtMoney(feeSummary.totalBilled)}</div>
                    </div>
                    <div className="rounded-2xl border surface p-4 shadow-card">
                      <div className="text-[11px] font-bold uppercase text-muted">{isBn ? 'ছাড় / স্কলারশিপ' : 'Discount'}</div>
                      <div className="mt-1 text-xl font-extrabold text-sky-600 dark:text-sky-400">{fmtMoney(feeSummary.totalDiscount)}</div>
                    </div>
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-card dark:border-emerald-900 dark:bg-emerald-950/40">
                      <div className="text-[11px] font-bold uppercase text-emerald-700 dark:text-emerald-300">{isBn ? 'পরিশোধিত (জমা)' : 'Fee Given (Paid)'}</div>
                      <div className="mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-300">{fmtMoney(feeSummary.totalPaid)}</div>
                    </div>
                    <div className={`rounded-2xl border p-4 shadow-card ${feeSummary.totalDue > 0 ? 'border-rose-200 bg-rose-50/70 dark:border-rose-900 dark:bg-rose-950/40' : 'surface'}`}>
                      <div className={`text-[11px] font-bold uppercase ${feeSummary.totalDue > 0 ? 'text-rose-700 dark:text-rose-300' : 'text-muted'}`}>
                        {isBn ? 'বকেয়া (বাকি)' : 'Remaining Due'}
                      </div>
                      <div className={`mt-1 text-xl font-extrabold ${feeSummary.totalDue > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-brand-700 dark:text-brand-300'}`}>
                        {fmtMoney(feeSummary.totalDue)}
                      </div>
                    </div>
                  </div>

                  {/* Invoice List with Expandable Receipts */}
                  <div className="space-y-2.5">
                    {active.invoices.length === 0 ? (
                      <div className="rounded-2xl border surface p-10 text-center text-sm text-muted">
                        {isBn ? 'কোনো ফি ইনভয়েস পাওয়া যায়নি।' : 'No invoices found yet.'}
                      </div>
                    ) : (
                      active.invoices.map((inv) => {
                        const isOpen = expandedInvId === inv.id;
                        const payments = inv.payments ?? [];
                        return (
                          <div key={inv.id} className="overflow-hidden rounded-2xl border surface shadow-card">
                            <button
                              type="button"
                              onClick={() => setExpandedInvId(isOpen ? null : inv.id)}
                              className="flex w-full flex-col justify-between gap-3 p-4 text-left sm:flex-row sm:items-center hover:bg-brand-50/30 dark:hover:bg-brand-950/20 transition"
                            >
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-bold text-sm">{inv.title}</span>
                                  <span
                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                      inv.status === 'PAID'
                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                        : inv.status === 'PARTIAL'
                                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                                    }`}
                                  >
                                    {inv.status}
                                  </span>
                                </div>
                                <div className="mt-1 font-mono text-[11px] text-muted">
                                  {inv.invoiceNo}
                                  {inv.dueDate ? ` · ${isBn ? 'শেষ তারিখ' : 'Due'}: ${fmtDate(inv.dueDate)}` : ''}
                                </div>
                              </div>
                              <div className="flex items-center gap-4 text-right text-xs">
                                <div>
                                  <div className="text-muted">{isBn ? 'পরিশোধিত' : 'Paid'}</div>
                                  <div className="font-extrabold text-emerald-700 dark:text-emerald-300">{fmtMoney(inv.amountPaid)}</div>
                                </div>
                                <div>
                                  <div className="text-muted">{isBn ? 'বাকি' : 'Due'}</div>
                                  <div className={`font-extrabold ${inv.balance > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-muted'}`}>{fmtMoney(inv.balance)}</div>
                                </div>
                                <ChevronDown className={`h-4 w-4 shrink-0 text-muted transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                              </div>
                            </button>

                            {isOpen && (
                              <div className="border-t surface-muted px-4 py-3 text-xs dark:border-slate-800">
                                {payments.length === 0 ? (
                                  <div className="text-muted">
                                    {isBn ? 'এই ইনভয়েসের এখনো কোনো পেমেন্ট রসিদ নেই।' : 'No payment receipts recorded for this invoice yet.'}
                                  </div>
                                ) : (
                                  <div className="space-y-2">
                                    <div className="font-bold text-brand-700 dark:text-brand-300 flex items-center gap-1.5">
                                      <Receipt className="h-3.5 w-3.5" />
                                      {isBn ? 'পেমেন্ট রসিদ তালিকা' : 'Payment Receipts'}
                                    </div>
                                    {payments.map((p, idx) => (
                                      <div key={p.id || p.receiptNo || idx} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border surface px-3 py-2">
                                        <div>
                                          <span className="font-mono font-bold">{p.receiptNo}</span>
                                          <span className="ml-2 text-muted">{p.method}{p.txReference ? ` · ${p.txReference}` : ''}</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                          <span className="text-muted">{fmtDate(p.paidAt)}</span>
                                          <span className="font-extrabold text-emerald-700 dark:text-emerald-300">{fmtMoney(p.amount)}</span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {/* TAB 7: PICKUP & SAFETY */}
              {tab === 'safety' && (
                <div className="grid gap-5 lg:grid-cols-2">
                  <div className="rounded-2xl border surface p-5 shadow-card">
                    <h3 className="flex items-center gap-2 text-base font-extrabold">
                      <QrCode className="h-5 w-5 text-brand-600" />
                      {isBn ? 'অনুমোদিত পিকআপ পাস (গেট যাচাই)' : 'Authorized Pickup Passes'}
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      {isBn ? 'ছুটির সময় গেট অফিসারকে এই টোকেন কোডটি দেখান।' : 'Show this QR token code to the gate supervisor at dismissal.'}
                    </p>
                    <div className="mt-4 space-y-2.5">
                      {active.authorizedPickups.length === 0 ? (
                        <p className="text-xs text-muted">{isBn ? 'কোনো পিকআপ পাস ইস্যু করা হয়নি।' : 'No pickup pass issued yet.'}</p>
                      ) : (
                        active.authorizedPickups.map((p) => (
                          <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border surface-muted p-3.5 text-xs">
                            <div className="flex items-center gap-3">
                              <Avatar src={p.photoUrl} name={p.fullName} size="md" />
                              <div>
                                <div className="font-extrabold">{p.fullName}</div>
                                <div className="text-muted">{p.relation} · {p.phone}</div>
                              </div>
                            </div>
                            <span className="rounded-xl bg-brand-900 px-3 py-1.5 font-mono text-xs font-bold text-gold-300">
                              {p.qrToken}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl border surface p-5 shadow-card">
                    <h3 className="flex items-center gap-2 text-base font-extrabold">
                      <ShieldCheck className="h-5 w-5 text-brand-600" />
                      {isBn ? 'কিডস পোর্টাল নিরাপত্তা নিয়ন্ত্রণ' : 'Kids Portal Safety Status'}
                    </h3>
                    <div className="mt-4 rounded-2xl border surface-muted p-4 space-y-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-muted">{isBn ? 'শিক্ষার্থী লগইন অবস্থা' : 'Student PIN Login'}</span>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-bold ${active.portalControl?.isLoginEnabled ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'}`}>
                          <CheckCircle2 className="h-3 w-3" />
                          {active.portalControl?.isLoginEnabled ? (isBn ? 'চালু আছে' : 'Enabled') : (isBn ? 'বন্ধ আছে' : 'Disabled')}
                        </span>
                      </div>
                      <div className="text-muted">
                        {isBn ? 'আইডি:' : 'Student ID:'}{' '}
                        <span className="font-mono font-bold text-slate-900 dark:text-slate-100">{active.studentCode}</span>
                      </div>
                      <NavLink
                        href={`/${locale}/portal/parent/controls`}
                        spinnerClassName="h-3.5 w-3.5 animate-spin"
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700 transition"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        {isBn ? 'PIN ও মডিউল পরিবর্তন করুন' : 'Manage PIN & Allowed Modules'}
                      </NavLink>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 8: NOTICES & HOLIDAYS */}
              {tab === 'notices' && (
                <div className="grid gap-5 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-7">
                    <h3 className="flex items-center gap-2 text-base font-extrabold">
                      <Bell className="h-5 w-5 text-brand-600" />
                      {isBn ? 'স্কুল নোটিশ ও ঘোষণা' : 'School Announcements'}
                    </h3>
                    {notices.map((n) => (
                      <div key={n.id} className="rounded-2xl border surface p-4 shadow-card">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-muted">{fmtDate(n.publishedAt)}</span>
                          {n.isPinned && (
                            <span className="rounded-full bg-gold-400/20 px-2 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-400">
                              Pinned
                            </span>
                          )}
                        </div>
                        <h4 className="mt-1.5 text-sm font-extrabold">{isBn ? n.titleBn : n.titleEn}</h4>
                        {(n.bodyEn || n.bodyBn) && (
                          <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-muted">
                            {isBn ? n.bodyBn : n.bodyEn}
                          </p>
                        )}
                        <button
                          type="button"
                          onClick={() => setViewingNotice(n)}
                          className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-brand-700 hover:underline dark:text-brand-400"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          {isBn ? 'বিস্তারিত পড়ুন' : 'Read full notice'}
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-3 lg:col-span-5">
                    <h3 className="flex items-center gap-2 text-base font-extrabold">
                      <Calendar className="h-5 w-5 text-brand-600" />
                      {isBn ? '২০২৭ ছুটির ক্যালেন্ডার' : '2027 Holiday Calendar'}
                    </h3>
                    <div className="space-y-2">
                      {holidays.map((h) => (
                        <div key={h.id} className="flex items-center justify-between gap-2 rounded-2xl border surface px-4 py-3 text-xs shadow-card">
                          <div className="min-w-0">
                            <div className="truncate font-bold">{isBn ? h.titleBn : h.titleEn}</div>
                            <div className="font-mono text-[11px] text-muted">
                              {fmtDate(h.startDate)}{h.endDate !== h.startDate ? ` → ${fmtDate(h.endDate)}` : ''}
                            </div>
                          </div>
                          <span className="shrink-0 rounded-full surface-muted px-2 py-0.5 text-[10px] font-bold">
                            {h.holidayType}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* Full Notice / Exam Routine Modal */}
      {viewingNotice && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-muted">{fmtDate(viewingNotice.publishedAt, true)}</div>
                <h2 className="mt-1 text-lg font-extrabold leading-snug sm:text-xl">
                  {isBn ? viewingNotice.titleBn : viewingNotice.titleEn}
                </h2>
              </div>
              <button type="button" onClick={() => setViewingNotice(null)} className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="rounded-2xl border surface-muted p-4 text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-200">
              {(isBn ? viewingNotice.bodyBn : viewingNotice.bodyEn) || '—'}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setViewingNotice(null)}
                className="rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700"
              >
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
