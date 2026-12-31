'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import {
  Award,
  Bell,
  BookOpen,
  CalendarCheck,
  ClipboardList,
  KeyRound,
  Landmark,
  NotebookPen,
  UserCheck,
  UserCog,
  Users,
  Wallet,
} from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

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

export default function AdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const [summary, setSummary] = useState<Summary | null>(null);

  useEffect(() => {
    apiFetch<Summary>('/erp/dashboard/summary')
      .then(setSummary)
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

  const shortcuts = [
    { href: '/portal/admin/students', icon: Users, title: isBn ? 'শিক্ষার্থী ও নতুন ভর্তি' : 'Students & Admission', desc: isBn ? 'অটো আইডি ও Claim Code তৈরি' : 'Admit students & print Claim Codes' },
    { href: '/portal/attendance', icon: CalendarCheck, title: isBn ? 'দৈনিক হাজিরা' : 'Daily Attendance', desc: isBn ? 'এক ট্যাপে সেকশন হাজিরা' : 'One-tap section roll call' },
    { href: '/portal/diary', icon: NotebookPen, title: isBn ? 'ডিজিটাল ডায়েরি' : 'Homework / Diary', desc: isBn ? 'বিষয়ভিত্তিক প্রতিদিনের পড়া' : 'Daily homework & worksheets' },
    { href: '/portal/fees', icon: Wallet, title: isBn ? 'ফি ও মানি রসিদ' : 'Fees & Receipts', desc: isBn ? 'বিল তৈরি ও নগদ/bKash আদায়' : 'Bulk invoices & printable receipts' },
    { href: '/portal/accounts', icon: Landmark, title: isBn ? 'আয়-ব্যয় ক্যাশবুক' : 'Accounts Cashbook', desc: isBn ? 'দৈনিক আয়, ব্যয় ও ব্যালেন্স' : 'Income, expenses & live balance' },
    { href: '/portal/exams', icon: Award, title: isBn ? 'পরীক্ষা ও GPA রেজাল্ট' : 'Exams & GPA 5.0', desc: isBn ? 'মার্কস এন্ট্রি ও রিপোর্ট কার্ড' : 'Marks entry, publish & report cards' },
    { href: '/portal/admin/academics', icon: BookOpen, title: isBn ? 'একাডেমিক সেটআপ' : 'Academics Setup', desc: isBn ? 'সেকশন ও সাবজেক্ট পরিচালনা' : 'Manage sections & subjects' },
    { href: '/portal/admin/admissions', icon: ClipboardList, title: isBn ? 'ভর্তি ও ফি CMS' : 'Admissions & Fees CMS', desc: isBn ? 'পাবলিক পেজ ফি ও সুবিধা আপডেট' : 'Live public fees & facilities' },
    { href: '/portal/notices', icon: Bell, title: isBn ? 'নোটিশ বোর্ড CMS' : 'Notice Board CMS', desc: isBn ? 'পাবলিক ও পোর্টাল নোটিশ' : 'Publish SEO & portal notices' },
    { href: '/portal/hr', icon: UserCog, title: isBn ? 'শিক্ষক ও স্টাফ' : 'Staff & HR', desc: isBn ? 'টিচার/স্টাফ অ্যাকাউন্ট তৈরি' : 'Staff directory & onboarding' },
    { href: '/portal/admin/parent-requests', icon: UserCheck, title: isBn ? 'অভিভাবক ভেরিফিকেশন' : 'Parent Link Queue', desc: summary ? `${summary.pendingLinkRequests} ${isBn ? 'টি অপেক্ষমাণ' : 'pending'}` : '' },
    { href: '/portal/admin/inquiries', icon: UserCheck, title: isBn ? 'ভর্তি আবেদন CRM' : 'Admission Inquiries CRM', desc: isBn ? 'অনলাইন আবেদন → ১ ক্লিকে ভর্তি' : 'Online leads → 1-click enroll' },
    { href: '/portal/routine', icon: CalendarCheck, title: isBn ? 'ক্লাস রুটিন' : 'Class Routine Builder', desc: isBn ? 'ডাবল-বুকিং প্রোটেকশনসহ' : 'Conflict-free weekly timetable' },
    { href: '/portal/calendar', icon: CalendarCheck, title: isBn ? 'ছুটির ক্যালেন্ডার' : 'Holiday Calendar', desc: isBn ? 'শুক্র–শনি ও সরকারি/ধর্মীয় ছুটি' : 'BD Eid, Puja & govt holidays' },
    { href: '/portal/exams/rubrics', icon: Award, title: isBn ? 'প্লে–কেজি রুব্রিক' : 'Play–KG Rubrics', desc: isBn ? '৭টি দক্ষতার বর্ণনামূলক মূল্যায়ন' : '7-trait early years assessment' },
    { href: '/portal/admin/promotion', icon: Users, title: isBn ? 'বার্ষিক প্রমোশন' : 'Annual Promotion', desc: isBn ? 'ইতিহাস রেখে বাল্ক প্রমোশন' : 'Bulk promote / repeat wizard' },
    { href: '/portal/admin/documents', icon: ClipboardList, title: isBn ? 'আইডি / অ্যাডমিট / টিসি' : 'ID / Admit / TC Print', desc: isBn ? 'প্রিন্ট ও PDF ডকুমেন্ট হাব' : 'CR80 ID, Admit Card & TC' },
    { href: '/portal/hr/payroll', icon: Wallet, title: isBn ? 'ছুটি ও বেতন (ঈদ বোনাস)' : 'Leave & Payroll', desc: isBn ? 'বেতন পরিশোধ → ক্যাশবুক' : 'Eid bonus & auto expense post' },
    { href: '/portal/admin/audit-logs', icon: ClipboardList, title: isBn ? 'অডিট লগ' : 'Security Audit Logs', desc: isBn ? 'সকল পরিবর্তনের ইতিহাস' : 'Immutable mutation trail' },
    { href: '/portal/admin/roles', icon: KeyRound, title: isBn ? 'রোল ও পারমিশন (RBAC)' : 'Roles & Permissions', desc: isBn ? '১৩টি রোল ও লকড অ্যাডমিন' : 'Dynamic matrix & locked owner' },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-teal-900 p-6 text-white shadow-soft sm:p-8">
        <div className="text-xs font-bold uppercase tracking-widest text-gold-300">
          {isBn ? 'অ্যাডভান্স ইন্টারন্যাশনাল স্কুল' : 'Advance International School'} ·{' '}
          {summary?.academicYear ?? '2027'}
        </div>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
          {isBn ? 'নির্বাহী ড্যাশবোর্ড' : 'Executive School Dashboard'}
        </h1>
        <p className="mt-1 text-sm text-emerald-100/85">
          {isBn
            ? 'এক নজরে শিক্ষার্থী, হাজিরা, ফি আদায়, আয়-ব্যয় ও সকল মডিউলের লাইভ অবস্থা।'
            : 'Live overview of students, attendance, fees, accounts, exams, and security.'}
        </p>
      </div>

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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shortcuts.map((s) => (
          <Link
            key={s.href}
            href={`/${locale}${s.href}`}
            className="group rounded-2xl border surface p-5 shadow-card hover:-translate-y-0.5 hover:border-brand-500 hover:shadow-soft transition"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/10 text-brand-700 group-hover:bg-brand-600 group-hover:text-white dark:text-brand-300 transition">
              <s.icon className="h-5 w-5" />
            </span>
            <h2 className="mt-3 text-sm font-extrabold">{s.title}</h2>
            <p className="mt-1 text-xs text-muted">{s.desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
