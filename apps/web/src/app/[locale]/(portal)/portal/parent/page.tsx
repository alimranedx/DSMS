'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import {
  Award,
  Bell,
  CalendarCheck,
  NotebookPen,
  QrCode,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { Avatar } from '@/components/avatar';

interface ChildOverview {
  studentId: string;
  studentCode: string;
  nameEn: string;
  nameBn: string;
  photoUrl?: string | null;
  version: { code: string; nameEn: string; nameBn: string } | null;
  classLevel: { nameEn: string; nameBn: string } | null;
  section: { name: string } | null;
  rollNumber: number | null;
  portalControl: { isLoginEnabled: boolean; allowedModules: string[] } | null;
  authorizedPickups: Array<{ id: string; fullName: string; relation: string; phone: string; photoUrl?: string | null; qrToken: string }>;
  attendance: { counts: { PRESENT: number; ABSENT: number; LATE: number; LEAVE: number } };
  invoices: Array<{ id: string; invoiceNo: string; title: string; balance: number; amountPaid: number; status: string }>;
  reports: Array<{
    examId: string;
    examNameEn: string;
    examNameBn: string;
    averageGpa: number;
    subjects: Array<{ subjectNameEn: string; subjectNameBn: string; totalMarks: number; grade: string; gpa: number }>;
  }>;
  homework: Array<{ id: string; titleEn: string; titleBn: string; bodyEn: string; bodyBn: string; dueDate: string | null }>;
}

interface NoticeItem {
  id: string;
  titleEn: string;
  titleBn: string;
  publishedAt: string | null;
}

export default function ParentDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [children, setChildren] = useState<ChildOverview[]>([]);
  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ children: ChildOverview[]; notices: NoticeItem[] }>('/erp/portal/parent-overview')
      .then((d) => {
        setChildren(d.children);
        setNotices(d.notices);
        if (d.children[0]) setSelectedId(d.children[0].studentId);
      })
      .finally(() => setLoading(false));
  }, []);

  const active = children.find((c) => c.studentId === selectedId) ?? children[0];

  if (loading) {
    return <div className="p-8 text-center text-sm text-muted">Loading live child records...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            {isBn ? 'অভিভাবক ড্যাশবোর্ড' : 'Parent Dashboard'}
          </h1>
          <p className="text-sm text-muted">
            {isBn
              ? 'সন্তানের হাজিরা, হোমওয়ার্ক, ফি বকেয়া, রেজাল্ট ও পিকআপ পাস — সবকিছু লাইভ।'
              : 'Live attendance, homework, fees, published GPA 5.0 results & pickup passes.'}
          </p>
        </div>
        <Link
          href={`/${locale}/portal/parent/controls`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
        >
          <ShieldCheck className="h-4 w-4" />
          {isBn ? 'প্যারেন্ট কন্ট্রোল' : 'Parent Controls'}
        </Link>
      </div>

      {children.length === 0 ? (
        <div className="rounded-2xl border surface p-10 text-center">
          <Users className="mx-auto h-8 w-8 text-muted" />
          <p className="mt-3 text-sm font-semibold">
            {isBn ? 'এখনো কোনো সন্তান লিংক হয়নি।' : 'No verified children linked yet.'}
          </p>
        </div>
      ) : (
        <>
          {/* Sibling Switcher Pills */}
          <div className="flex flex-wrap gap-2">
            {children.map((c) => (
              <button
                key={c.studentId}
                type="button"
                onClick={() => setSelectedId(c.studentId)}
                className={`flex items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-left transition ${
                  c.studentId === active?.studentId
                    ? 'border-brand-600 bg-brand-600 text-white shadow-sm'
                    : 'surface hover:border-brand-400'
                }`}
              >
                <Avatar src={c.photoUrl} name={c.nameEn} size="sm" />
                <div>
                  <div className="text-sm font-extrabold">{isBn ? c.nameBn : c.nameEn}</div>
                  <div className={`text-[11px] ${c.studentId === active?.studentId ? 'text-emerald-100' : 'text-muted'}`}>
                    {c.classLevel ? (isBn ? c.classLevel.nameBn : c.classLevel.nameEn) : ''} · {c.version?.code}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {active && (
            <div className="grid gap-5 lg:grid-cols-2">
              {/* Attendance Card */}
              <div className="rounded-2xl border surface p-5 shadow-card">
                <h2 className="flex items-center gap-2 text-base font-extrabold">
                  <CalendarCheck className="h-5 w-5 text-brand-600" />
                  {isBn ? 'হাজিরার সারসংক্ষেপ (শেষ ৩০ দিন)' : 'Attendance Summary (Last 30 Days)'}
                </h2>
                <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                  <div className="rounded-xl bg-brand-50 p-3 dark:bg-brand-950/40"><div className="text-xl font-extrabold text-brand-700 dark:text-brand-300">{active.attendance.counts.PRESENT}</div><div className="text-[10px] font-bold text-muted">Present</div></div>
                  <div className="rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40"><div className="text-xl font-extrabold text-rose-600">{active.attendance.counts.ABSENT}</div><div className="text-[10px] font-bold text-muted">Absent</div></div>
                  <div className="rounded-xl bg-amber-50 p-3 dark:bg-amber-950/40"><div className="text-xl font-extrabold text-amber-600">{active.attendance.counts.LATE}</div><div className="text-[10px] font-bold text-muted">Late</div></div>
                  <div className="rounded-xl bg-sky-50 p-3 dark:bg-sky-950/40"><div className="text-xl font-extrabold text-sky-600">{active.attendance.counts.LEAVE}</div><div className="text-[10px] font-bold text-muted">Leave</div></div>
                </div>
              </div>

              {/* Fee Invoices Card */}
              <div className="rounded-2xl border surface p-5 shadow-card">
                <h2 className="flex items-center gap-2 text-base font-extrabold">
                  <Wallet className="h-5 w-5 text-brand-600" />
                  {isBn ? 'ফি ও রসিদ' : 'Fees & Invoices'}
                </h2>
                <div className="mt-3 space-y-2">
                  {active.invoices.length === 0 ? (
                    <p className="text-xs text-muted">No invoices yet.</p>
                  ) : (
                    active.invoices.map((inv) => (
                      <div key={inv.id} className="flex items-center justify-between rounded-xl surface-muted p-3 text-xs">
                        <div>
                          <div className="font-bold">{inv.title}</div>
                          <div className="font-mono text-[10px] text-muted">{inv.invoiceNo}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-extrabold">{inv.balance > 0 ? `Due ৳ ${inv.balance}` : `Paid ৳ ${inv.amountPaid}`}</div>
                          <span className={`text-[10px] font-bold ${inv.status === 'PAID' ? 'text-brand-600' : 'text-rose-600'}`}>{inv.status}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Digital Diary / Homework */}
              <div className="rounded-2xl border surface p-5 shadow-card">
                <h2 className="flex items-center gap-2 text-base font-extrabold">
                  <NotebookPen className="h-5 w-5 text-brand-600" />
                  {isBn ? 'সাম্প্রতিক হোমওয়ার্ক' : 'Recent Homework / Diary'}
                </h2>
                <div className="mt-3 space-y-2.5">
                  {active.homework.length === 0 ? (
                    <p className="text-xs text-muted">No homework posted yet.</p>
                  ) : (
                    active.homework.map((hw) => (
                      <div key={hw.id} className="rounded-xl border surface-muted p-3">
                        <div className="text-xs font-extrabold">{isBn ? hw.titleBn : hw.titleEn}</div>
                        <div className="mt-0.5 text-[11px] text-muted">{isBn ? hw.bodyBn : hw.bodyEn}</div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Published Results */}
              <div className="rounded-2xl border surface p-5 shadow-card">
                <h2 className="flex items-center gap-2 text-base font-extrabold">
                  <Award className="h-5 w-5 text-gold-500" />
                  {isBn ? 'প্রকাশিত রেজাল্ট (GPA 5.0)' : 'Published Results (GPA 5.0)'}
                </h2>
                {active.reports.length === 0 ? (
                  <p className="mt-3 text-xs text-muted">No published results yet.</p>
                ) : (
                  active.reports.map((rep) => (
                    <div key={rep.examId} className="mt-3 rounded-xl border surface-muted p-3.5">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-extrabold">{isBn ? rep.examNameBn : rep.examNameEn}</div>
                        <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          GPA {rep.averageGpa.toFixed(2)}
                        </span>
                      </div>
                      <div className="mt-2 grid gap-1 text-[11px]">
                        {rep.subjects.map((s) => (
                          <div key={s.subjectNameEn} className="flex justify-between">
                            <span>{isBn ? s.subjectNameBn : s.subjectNameEn}</span>
                            <span className="font-bold">{s.totalMarks} ({s.grade})</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Authorized Pickup Pass */}
              <div className="rounded-2xl border surface p-5 shadow-card">
                <h2 className="flex items-center gap-2 text-base font-extrabold">
                  <QrCode className="h-5 w-5 text-brand-600" />
                  {isBn ? 'অনুমোদিত পিকআপ পাস' : 'Authorized Pickup Pass'}
                </h2>
                <div className="mt-3 space-y-2">
                  {active.authorizedPickups.length === 0 ? (
                    <p className="text-xs text-muted">No pickup pass issued yet.</p>
                  ) : (
                    active.authorizedPickups.map((p) => (
                      <div key={p.id} className="flex items-center justify-between gap-2 rounded-xl border surface-muted p-3 text-xs">
                        <div className="flex items-center gap-2.5">
                          <Avatar src={p.photoUrl} name={p.fullName} size="sm" />
                          <div>
                            <div className="font-bold">{p.fullName} ({p.relation})</div>
                            <div className="text-muted">{p.phone}</div>
                          </div>
                        </div>
                        <span className="rounded-lg bg-brand-900 px-2.5 py-1 font-mono text-[11px] font-bold text-gold-300">
                          {p.qrToken}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Notices */}
              <div className="rounded-2xl border surface p-5 shadow-card">
                <h2 className="flex items-center gap-2 text-base font-extrabold">
                  <Bell className="h-5 w-5 text-brand-600" />
                  {isBn ? 'স্কুল নোটিশ' : 'School Notices'}
                </h2>
                <div className="mt-3 space-y-2">
                  {notices.map((n) => (
                    <div key={n.id} className="rounded-xl surface-muted p-3 text-xs font-bold">
                      {isBn ? n.titleBn : n.titleEn}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
