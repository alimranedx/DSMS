'use client';

import { useEffect, useState, use } from 'react';
import { NavLink } from '@/components/nav-link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  Bell,
  CalendarCheck,
  Landmark,
  TrendingUp,
  UserCog,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface Summary {
  academicYear: string;
  totalStudents: number;
  totalStaff: number;
  totalSections: number;
  pendingLinkRequests: number;
  attendanceToday: { present: number; absent: number };
  fees: { totalBilled: number; totalCollected: number; totalDue: number };
  accounts: { totalIncome: number; totalExpense: number; netBalance: number };
  publishedNotices: number;
  publishedExams: number;
}

interface Analytics {
  academicYear: string;
  currentYear: number;
  monthlyFinance: Array<{ month: number; labelEn: string; labelBn: string; income: number; expense: number }>;
  yearlyFinance: Array<{ labelEn: string; labelBn: string; income: number; expense: number }>;
  feeProgress: {
    totalBilled: number;
    totalCollected: number;
    totalDue: number;
    totalDiscount: number;
    collectionRate: number;
    invoiceCounts: Record<string, number>;
  };
  studentsByClass: Array<{ code: string; nameEn: string; nameBn: string; bangla: number; english: number; total: number }>;
  sectionCapacity: Array<{
    id: string;
    name: string;
    classNameEn: string;
    classNameBn: string;
    versionCode: string;
    enrolled: number;
    capacity: number;
    fillPct: number;
  }>;
  examSuccess: {
    totalEntries: number;
    evaluatedStudents: number;
    passedStudents: number;
    failedStudents: number;
    passRate: number;
    avgGpa: number;
    gradeDistribution: Array<{ grade: string; count: number }>;
  };
  attendanceToday: { present: number; absent: number; late: number; leave: number; total: number; rate: number };
  attendanceOverall: { present: number; absent: number; late: number; leave: number; total: number; rate: number };
  staffByRole: Array<{ code: string; nameEn: string; nameBn: string; count: number }>;
  admissionsPipeline: Record<string, number>;
}

const GRADE_COLORS: Record<string, string> = {
  'A+': '#059669',
  A: '#10b981',
  'A-': '#34d399',
  B: '#0ea5e9',
  C: '#f59e0b',
  D: '#fb923c',
  F: '#e11d48',
};

function ProgressBar({ pct, color = 'bg-brand-600' }: { pct: number; color?: string }) {
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
      <div
        className={`h-full rounded-full transition-all duration-500 ${color}`}
        style={{ width: `${Math.max(0, Math.min(100, pct))}%` }}
      />
    </div>
  );
}

export default function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();

  const [summary, setSummary] = useState<Summary | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [financeMode, setFinanceMode] = useState<'monthly' | 'yearly'>('monthly');

  useEffect(() => {
    Promise.all([
      apiFetch<Summary>('/erp/dashboard/summary'),
      apiFetch<Analytics>('/erp/dashboard/analytics'),
    ])
      .then(([s, a]) => {
        setSummary(s);
        setAnalytics(a);
      })
      .catch(() => {});
  }, []);

  const kpis = [
    {
      label: isBn ? 'মোট শিক্ষার্থী' : 'Active Students',
      value: summary ? String(summary.totalStudents) : '—',
      sub: summary ? `${summary.totalSections} ${isBn ? 'টি সেকশন' : 'sections'}` : '',
      icon: Users,
      tone: 'bg-brand-600/10 text-brand-700 dark:text-brand-300',
    },
    {
      label: isBn ? 'শিক্ষক ও স্টাফ' : 'Staff Members',
      value: summary ? String(summary.totalStaff) : '—',
      sub: isBn ? 'সক্রিয় অ্যাকাউন্ট' : 'Active accounts',
      icon: UserCog,
      tone: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    },
    {
      label: isBn ? 'মোট আদায়কৃত ফি' : 'Fees Collected',
      value: summary ? `৳ ${summary.fees.totalCollected.toLocaleString()}` : '—',
      sub: summary ? `${isBn ? 'বকেয়া' : 'Due'}: ৳ ${summary.fees.totalDue.toLocaleString()}` : '',
      icon: Wallet,
      tone: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    },
    {
      label: isBn ? 'নিট ক্যাশবুক ব্যালেন্স' : 'Net Balance',
      value: summary ? `৳ ${summary.accounts.netBalance.toLocaleString()}` : '—',
      sub: summary
        ? `${isBn ? 'ব্যয়' : 'Expense'}: ৳ ${summary.accounts.totalExpense.toLocaleString()}`
        : '',
      icon: Landmark,
      tone: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
    },
  ];

  const quickActions = [
    {
      show: hasPermission(PERMISSIONS.STUDENTS_PROFILE_CREATE),
      href: '/portal/admin/students',
      label: isBn ? 'নতুন শিক্ষার্থী ভর্তি' : 'Admit Student',
      icon: UserPlus,
    },
    {
      show: hasPermission(PERMISSIONS.ATTENDANCE_STUDENT_MARK),
      href: '/portal/attendance',
      label: isBn ? 'দৈনিক হাজিরা' : 'Take Attendance',
      icon: CalendarCheck,
    },
    {
      show: hasPermission(PERMISSIONS.FEES_PAYMENT_COLLECT),
      href: '/portal/fees',
      label: isBn ? 'ফি আদায়' : 'Collect Fee',
      icon: Wallet,
    },
    {
      show: hasPermission(PERMISSIONS.COMMS_NOTICE_MANAGE),
      href: '/portal/notices',
      label: isBn ? 'নোটিশ প্রকাশ' : 'Publish Notice',
      icon: Bell,
    },
  ].filter((a) => a.show);

  const financeData =
    financeMode === 'monthly'
      ? (analytics?.monthlyFinance ?? []).map((m) => ({
          label: isBn ? m.labelBn : m.labelEn,
          income: m.income,
          expense: m.expense,
        }))
      : (analytics?.yearlyFinance ?? []).map((y) => ({
          label: isBn ? y.labelBn : y.labelEn,
          income: y.income,
          expense: y.expense,
        }));

  const att =
    analytics && analytics.attendanceToday.total > 0
      ? { data: analytics.attendanceToday, isToday: true }
      : analytics
        ? { data: analytics.attendanceOverall, isToday: false }
        : null;

  const totalStaffRoles = analytics?.staffByRole.reduce((acc, r) => acc + r.count, 0) ?? 0;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-teal-900 p-6 text-white shadow-soft sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-gold-300">
              {isBn ? 'অ্যাডভান্স ইন্টারন্যাশনাল স্কুল' : 'Advance International School'} ·{' '}
              {summary?.academicYear ?? '2027'}
            </div>
            <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
              {isBn ? 'নির্বাহী ড্যাশবোর্ড ও অ্যানালিটিক্স' : 'Executive Dashboard & Analytics'}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/85">
              {isBn
                ? 'লাইভ শিক্ষার্থী সংখ্যা, পরীক্ষার সাফল্য, ফি আদায়, আয়-ব্যয় ও স্টাফ পরিসংখ্যান।'
                : 'Live analytics across enrollment, finances, exam success, attendance, and staff.'}
            </p>
          </div>

          {quickActions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {quickActions.map((qa) => (
                <NavLink
                  key={qa.href}
                  href={`/${locale}${qa.href}`}
                  spinnerClassName="h-3.5 w-3.5 shrink-0 animate-spin"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-bold text-white backdrop-blur hover:bg-white/20 transition"
                >
                  <qa.icon className="h-3.5 w-3.5 text-gold-300" />
                  {qa.label}
                </NavLink>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-2xl border surface p-5 shadow-card">
            <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${k.tone}`}>
              <k.icon className="h-5 w-5" />
            </span>
            <div className="mt-3 text-xl font-extrabold sm:text-2xl">{k.value}</div>
            <div className="text-xs font-bold">{k.label}</div>
            <div className="text-[11px] text-muted">{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Row 1: Income vs Expense Chart + Fee Collection Progress */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border surface p-5 shadow-card sm:p-6 lg:col-span-8">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <TrendingUp className="h-4 w-4 text-brand-600" />
                {isBn ? 'আয় বনাম ব্যয় রিপোর্ট' : 'Income vs Expense'}
              </h2>
              <p className="text-xs text-muted">
                {financeMode === 'monthly'
                  ? isBn
                    ? `${analytics?.currentYear ?? 2027} সালের মাসিক ক্যাশবুক প্রবাহ (৳)`
                    : `Monthly cashbook overview for ${analytics?.currentYear ?? 2027} (৳)`
                  : isBn
                    ? 'বছরভিত্তিক মোট আয় ও ব্যয় (৳)'
                    : 'Yearly cumulative income and expenses (৳)'}
              </p>
            </div>
            <div className="grid grid-cols-2 rounded-xl border surface-muted p-1">
              {(['monthly', 'yearly'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setFinanceMode(mode)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                    financeMode === mode ? 'bg-brand-600 text-white shadow-sm' : 'text-muted'
                  }`}
                >
                  {mode === 'monthly' ? (isBn ? 'মাসিক' : 'Monthly') : (isBn ? 'বার্ষিক' : 'Yearly')}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={financeData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))} />
                <Tooltip
                  formatter={(v, name) => [`৳ ${Number(v ?? 0).toLocaleString()}`, String(name || '')]}
                  contentStyle={{ borderRadius: 12, fontSize: 12, color: '#0f172a', backgroundColor: '#ffffff' }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="income" name={isBn ? 'আয়' : 'Income'} fill="#059669" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name={isBn ? 'ব্যয়' : 'Expense'} fill="#e11d48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fee Collection & Admissions Progress */}
        <div className="flex flex-col justify-between gap-5 rounded-3xl border surface p-5 shadow-card sm:p-6 lg:col-span-4">
          <div>
            <h2 className="text-base font-extrabold">
              {isBn ? 'ফি আদায়ের অগ্রগতি' : 'Fee Collection Progress'}
            </h2>
            <p className="text-xs text-muted">
              {isBn ? 'মোট বিলের তুলনায় আদায়কৃত অংশ' : 'Collected vs billed invoices'}
            </p>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-brand-700 dark:text-brand-300">
                {analytics ? `${analytics.feeProgress.collectionRate}%` : '—'}
              </span>
              <span className="text-xs font-semibold text-muted">
                ৳ {analytics?.feeProgress.totalCollected.toLocaleString() ?? 0} / ৳{' '}
                {analytics?.feeProgress.totalBilled.toLocaleString() ?? 0}
              </span>
            </div>
            <div className="mt-2">
              <ProgressBar pct={analytics?.feeProgress.collectionRate ?? 0} color="bg-brand-600" />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                { label: isBn ? 'পরিশোধিত' : 'Paid', val: analytics?.feeProgress.invoiceCounts.PAID ?? 0, cls: 'text-emerald-700 dark:text-emerald-400' },
                { label: isBn ? 'আংশিক' : 'Partial', val: analytics?.feeProgress.invoiceCounts.PARTIAL ?? 0, cls: 'text-amber-600 dark:text-amber-400' },
                { label: isBn ? 'বকেয়া' : 'Unpaid', val: analytics?.feeProgress.invoiceCounts.UNPAID ?? 0, cls: 'text-rose-600 dark:text-rose-400' },
              ].map((b) => (
                <div key={b.label} className="rounded-xl surface-muted p-2.5">
                  <div className={`text-lg font-extrabold ${b.cls}`}>{b.val}</div>
                  <div className="text-[10px] font-bold text-muted">{b.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Admissions Pipeline Mini Bars */}
          <div className="border-t pt-4 dark:border-slate-800">
            <div className="mb-2 flex items-center justify-between text-xs font-extrabold">
              <span>{isBn ? 'ভর্তি আবেদন পাইপলাইন' : 'Admissions CRM Pipeline'}</span>
              <NavLink href={`/${locale}/portal/admin/inquiries`} spinnerClassName="h-3 w-3 animate-spin" className="inline-flex items-center gap-1 text-brand-600 hover:underline">
                {isBn ? 'দেখুন →' : 'View →'}
              </NavLink>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center text-[10px]">
              {[
                { k: 'NEW', l: isBn ? 'নতুন' : 'New', c: 'bg-sky-500/15 text-sky-700 dark:text-sky-300' },
                { k: 'CONTACTED', l: isBn ? 'যোগাযোগ' : 'Called', c: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
                { k: 'INTERVIEW', l: isBn ? 'সাক্ষাৎ' : 'Interview', c: 'bg-purple-500/15 text-purple-700 dark:text-purple-300' },
                { k: 'APPROVED', l: isBn ? 'অনুমোদিত' : 'Approved', c: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
              ].map((s) => (
                <div key={s.k} className={`rounded-lg py-2 font-bold ${s.c}`}>
                  <div className="text-sm font-extrabold">{analytics?.admissionsPipeline[s.k] ?? 0}</div>
                  <div>{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Students by Class & Version + Exam Success & Grade Distribution */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border surface p-5 shadow-card sm:p-6 lg:col-span-6">
          <h2 className="flex items-center gap-2 text-base font-extrabold">
            <Users className="h-4 w-4 text-brand-600" />
            {isBn ? 'শ্রেণি ও ভার্সন অনুযায়ী শিক্ষার্থী' : 'Enrollment by Class & Version'}
          </h2>
          <p className="mb-4 text-xs text-muted">
            {isBn ? 'বাংলা ও ইংরেজি ভার্সনের তুলনামূলক চিত্র' : 'Active students split by Bangla & English Version'}
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={(analytics?.studentsByClass ?? []).map((c) => ({
                  name: isBn ? c.nameBn : c.nameEn,
                  bangla: c.bangla,
                  english: c.english,
                }))}
                margin={{ top: 8, right: 8, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, color: '#0f172a', backgroundColor: '#ffffff' }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="bangla" name={isBn ? 'বাংলা ভার্সন' : 'Bangla Version'} stackId="a" fill="#047857" radius={[0, 0, 0, 0]} />
                <Bar dataKey="english" name={isBn ? 'ইংরেজি ভার্সন' : 'English Version'} stackId="a" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border surface p-5 shadow-card sm:p-6 lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <Award className="h-4 w-4 text-gold-500" />
                {isBn ? 'পরীক্ষার সাফল্য ও গ্রেড বিশ্লেষণ' : 'School Success & Grade Distribution'}
              </h2>
              <p className="text-xs text-muted">
                {isBn ? 'প্রকাশিত পরীক্ষার ফলাফল ভিত্তিক' : 'From published exam marks'}
              </p>
            </div>
            <div className="text-right">
              <div className="text-lg font-extrabold text-brand-700 dark:text-brand-300">
                {analytics ? `${analytics.examSuccess.passRate}%` : '—'}
              </div>
              <div className="text-[10px] font-bold text-muted">
                {isBn ? 'পাশের হার' : 'Pass Rate'} · GPA {analytics?.examSuccess.avgGpa.toFixed(2) ?? '0.00'}
              </div>
            </div>
          </div>

          <div className="mb-4 space-y-1">
            <ProgressBar pct={analytics?.examSuccess.passRate ?? 0} color="bg-emerald-600" />
            <div className="flex justify-between text-[11px] text-muted">
              <span>{isBn ? 'উত্তীর্ণ' : 'Passed'}: {analytics?.examSuccess.passedStudents ?? 0}</span>
              <span>{isBn ? 'অকৃতকার্য' : 'Failed'}: {analytics?.examSuccess.failedStudents ?? 0}</span>
            </div>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.examSuccess.gradeDistribution ?? []} margin={{ top: 4, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="grade" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12, color: '#0f172a', backgroundColor: '#ffffff' }} />
                <Bar dataKey="count" name={isBn ? 'সংখ্যা' : 'Marks'} radius={[6, 6, 0, 0]}>
                  {(analytics?.examSuccess.gradeDistribution ?? []).map((entry) => (
                    <Cell key={entry.grade} fill={GRADE_COLORS[entry.grade] ?? '#059669'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Section Capacity + Attendance + Staff Composition */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Section Capacity Progress Bars */}
        <div className="rounded-3xl border surface p-5 shadow-card sm:p-6 lg:col-span-5">
          <h2 className="text-base font-extrabold">
            {isBn ? 'সেকশন আসন সক্ষমতা' : 'Section Seat Capacity'}
          </h2>
          <p className="mb-4 text-xs text-muted">
            {isBn ? 'মোট আসনের বিপরীতে বর্তমান শিক্ষার্থী' : 'Current enrollment vs max capacity'}
          </p>
          <div className="space-y-3">
            {(analytics?.sectionCapacity ?? []).map((sec) => (
              <div key={sec.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold">
                    {isBn ? sec.classNameBn : sec.classNameEn} - {sec.name}{' '}
                    <span className="text-[10px] font-semibold text-muted">({sec.versionCode === 'BANGLA' ? 'BV' : 'EV'})</span>
                  </span>
                  <span className="font-mono text-[11px] font-semibold">
                    {sec.enrolled}/{sec.capacity} ({sec.fillPct}%)
                  </span>
                </div>
                <ProgressBar
                  pct={sec.fillPct}
                  color={sec.fillPct >= 90 ? 'bg-rose-500' : sec.fillPct >= 60 ? 'bg-amber-500' : 'bg-brand-600'}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Attendance Overview */}
        <div className="rounded-3xl border surface p-5 shadow-card sm:p-6 lg:col-span-3">
          <h2 className="text-base font-extrabold">
            {isBn ? 'হাজিরার হার' : 'Attendance Rate'}
          </h2>
          <p className="text-xs text-muted">
            {att?.isToday
              ? isBn ? 'আজকের হাজিরা' : "Today's roll call"
              : isBn ? 'মোট সংরক্ষিত রেকর্ড' : 'Recorded history'}
          </p>
          <div className="mt-4 text-4xl font-extrabold text-brand-700 dark:text-brand-300">
            {att ? `${att.data.rate}%` : '—'}
          </div>
          <div className="mt-2">
            <ProgressBar pct={att?.data.rate ?? 0} color="bg-brand-600" />
          </div>
          <div className="mt-5 space-y-2 text-xs">
            {[
              { label: isBn ? 'উপস্থিত' : 'Present', val: att?.data.present ?? 0, dot: 'bg-emerald-500' },
              { label: isBn ? 'অনুপস্থিত' : 'Absent', val: att?.data.absent ?? 0, dot: 'bg-rose-500' },
              { label: isBn ? 'দেরি' : 'Late', val: att?.data.late ?? 0, dot: 'bg-amber-500' },
              { label: isBn ? 'ছুটি' : 'Leave', val: att?.data.leave ?? 0, dot: 'bg-sky-500' },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-semibold text-muted">
                  <span className={`h-2.5 w-2.5 rounded-full ${row.dot}`} />
                  {row.label}
                </span>
                <span className="font-extrabold">{row.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Staff Composition by Role */}
        <div className="rounded-3xl border surface p-5 shadow-card sm:p-6 lg:col-span-4">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-extrabold">
                {isBn ? 'স্টাফ বিন্যাস (রোল অনুযায়ী)' : 'Staff Composition by Role'}
              </h2>
              <p className="text-xs text-muted">
                {isBn ? 'সক্রিয় শিক্ষক ও কর্মকর্তা-কর্মচারী' : 'Active faculty & staff assignments'}
              </p>
            </div>
            <NavLink href={`/${locale}/portal/hr`} spinnerClassName="h-3 w-3 animate-spin" className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline">
              {isBn ? 'সব দেখুন →' : 'HR →'}
            </NavLink>
          </div>
          <div className="space-y-3">
            {(analytics?.staffByRole ?? []).map((sr) => {
              const pct = totalStaffRoles > 0 ? Math.round((sr.count / totalStaffRoles) * 100) : 0;
              return (
                <div key={sr.code} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="truncate font-semibold">{isBn ? sr.nameBn : sr.nameEn}</span>
                    <span className="font-extrabold">{sr.count}</span>
                  </div>
                  <ProgressBar pct={pct} color="bg-sky-600" />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
