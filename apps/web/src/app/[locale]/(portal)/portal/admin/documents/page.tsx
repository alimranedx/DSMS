'use client';

import { useEffect, useState, use } from 'react';
import { FileText, GraduationCap, Printer, ShieldCheck } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch, resolveMediaUrl } from '@/lib/api';
import { Avatar } from '@/components/avatar';

type DocType = 'id_card' | 'admit_card' | 'tc';

interface DocBundle {
  campus: { nameEn: string; nameBn: string; addressEn: string; addressBn: string; phone: string };
  student: {
    id: string;
    studentCode: string;
    nameEn: string;
    nameBn: string;
    bloodGroup: string | null;
    dateOfBirth: string;
    photoUrl?: string | null;
    enrollments: Array<{
      rollNumber: number | null;
      classLevel: { nameEn: string; nameBn: string };
      section: { name: string };
      version: { code: string; nameEn: string; nameBn: string };
      shift: { nameEn: string; nameBn?: string };
      academicYear: { name: string };
    }>;
    guardians: Array<{ guardian: { fullName: string; phone: string } }>;
  };
  signatures?: {
    principal: { name: string; designation: string; signatureUrl: string | null } | null;
    classTeacher: { name: string; signatureUrl: string | null } | null;
  };
}

export default function StudentDocumentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [students, setStudents] = useState<Array<{ id: string; studentCode: string; nameEn: string; nameBn: string }>>([]);
  const [studentId, setStudentId] = useState('');
  const [docType, setDocType] = useState<DocType>('id_card');
  const [bundle, setBundle] = useState<DocBundle | null>(null);

  useEffect(() => {
    apiFetch<typeof students>('/erp/students').then((list) => {
      setStudents(list);
      const withPhoto = list.find((s) => s.studentCode === 'AIS-2027-EV-001');
      if (withPhoto) setStudentId(withPhoto.id);
      else if (list[0]) setStudentId(list[0].id);
    });
  }, []);

  useEffect(() => {
    if (!studentId) return;
    apiFetch<DocBundle>(`/b2/documents/student/${studentId}`).then(setBundle).catch(() => {});
  }, [studentId]);

  const enr = bundle?.student.enrollments[0];
  const g = bundle?.student.guardians[0]?.guardian;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 print:hidden sm:flex-row sm:items-end">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <FileText className="h-6 w-6 text-brand-600" />
            {isBn ? 'আইডি কার্ড, অ্যাডমিট ও টিসি প্রিন্ট' : 'ID Card, Admit Card & TC Print'}
          </h1>
          <p className="mt-0.5 text-xs text-muted sm:text-sm">
            {isBn
              ? 'শিক্ষার্থীর আপলোড করা ছবি এবং অধ্যক্ষ ও শ্রেণিশিক্ষকের ডিজিটাল স্বাক্ষরসহ প্রিন্ট-রেডি ডকুমেন্ট।'
              : 'Print-ready school credentials with live student passport photo & authorized digital signatures.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-brand-700 sm:text-sm"
        >
          <Printer className="h-4 w-4" />
          {isBn ? 'প্রিন্ট / PDF সংরক্ষণ' : 'Print / Save PDF'}
        </button>
      </div>

      {/* Controls */}
      <div className="grid gap-3 rounded-2xl border surface p-4 shadow-card print:hidden sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
            {isBn ? 'শিক্ষার্থী নির্বাচন করুন' : 'Select Student'}
          </label>
          <select
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="w-full rounded-xl border surface px-3 py-2 text-xs font-bold sm:text-sm"
          >
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.studentCode} — {isBn ? s.nameBn : s.nameEn}
              </option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-2">
          <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">
            {isBn ? 'ডকুমেন্টের ধরন' : 'Document Type'}
          </label>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'id_card', en: 'Student ID Card (PVC)', bn: 'শিক্ষার্থী আইডি কার্ড' },
              { id: 'admit_card', en: 'Exam Admit Card', bn: 'পরীক্ষার প্রবেশপত্র' },
              { id: 'tc', en: 'Transfer Certificate (TC)', bn: 'ট্রান্সফার সার্টিফিকেট (TC)' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setDocType(item.id as DocType)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  docType === item.id
                    ? 'bg-brand-700 text-white shadow-sm'
                    : 'border surface-muted text-muted hover:border-brand-400'
                }`}
              >
                {isBn ? item.bn : item.en}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Preview Stage */}
      <div className="flex justify-center rounded-3xl border border-dashed surface-muted p-6 print:border-0 print:bg-transparent print:p-0 sm:p-10">
        {bundle && docType === 'id_card' && (
          <div className="w-[340px] overflow-hidden rounded-[28px] border-2 border-brand-900 bg-white text-slate-900 shadow-2xl">
            <div className="relative bg-gradient-to-br from-brand-950 via-brand-900 to-emerald-700 px-5 pb-12 pt-5 text-center text-white">
              <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-gold-300/60 backdrop-blur">
                <GraduationCap className="h-5 w-5 text-gold-300" />
              </div>
              <div className="mt-2 text-sm font-extrabold tracking-tight">
                {isBn ? bundle.campus.nameBn : bundle.campus.nameEn}
              </div>
              <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-widest text-emerald-100">
                {enr ? (isBn ? enr.version.nameBn : enr.version.nameEn) : ''} · {enr?.academicYear.name}
              </div>
              <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-gold-400 via-gold-300 to-gold-500" />
            </div>

            <div className="-mt-10 px-5 pb-5 text-center">
              <div className="mx-auto flex w-fit rounded-full bg-white p-1 shadow-lg ring-2 ring-gold-400">
                <Avatar src={bundle.student.photoUrl} name={bundle.student.nameEn} size="xl" />
              </div>
              <div className="mt-3 text-lg font-extrabold leading-tight text-slate-900">
                {isBn ? bundle.student.nameBn : bundle.student.nameEn}
              </div>
              <div className="mt-0.5 text-xs font-medium text-slate-500">
                {isBn ? bundle.student.nameEn : bundle.student.nameBn}
              </div>
              <div className="mt-2 inline-block rounded-full bg-brand-50 px-3 py-0.5 font-mono text-xs font-extrabold text-brand-800 ring-1 ring-brand-200">
                {bundle.student.studentCode}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 p-3 text-left text-xs ring-1 ring-slate-200/80">
                <div><span className="block text-[10px] font-bold uppercase text-slate-400">{isBn ? 'শ্রেণি' : 'Class'}</span><strong className="text-slate-800">{enr ? (isBn ? enr.classLevel.nameBn : enr.classLevel.nameEn) : '—'}</strong></div>
                <div><span className="block text-[10px] font-bold uppercase text-slate-400">{isBn ? 'সেকশন' : 'Section'}</span><strong className="text-slate-800">{enr?.section.name ?? '—'}</strong></div>
                <div><span className="block text-[10px] font-bold uppercase text-slate-400">{isBn ? 'রোল' : 'Roll'}</span><strong className="text-slate-800">{enr?.rollNumber ?? '—'}</strong></div>
                <div><span className="block text-[10px] font-bold uppercase text-slate-400">{isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}</span><strong className="text-rose-700">{bundle.student.bloodGroup ?? '—'}</strong></div>
              </div>

              <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-600">
                <ShieldCheck className="h-3.5 w-3.5 text-brand-600" />
                <span>{g?.fullName ?? '—'} · {g?.phone ?? '—'}</span>
              </div>
            </div>

            <div className="bg-brand-950 px-4 py-2 text-center text-[9px] font-semibold uppercase tracking-widest text-gold-300">
              {isBn ? 'অফিসিয়াল স্টুডেন্ট আইডেন্টিটি কার্ড' : 'Official Student Identity Card'}
            </div>
          </div>
        )}

        {bundle && docType === 'admit_card' && (
          <div className="w-full max-w-2xl rounded-3xl border-[3px] border-brand-900 bg-white p-1.5 text-slate-900 shadow-2xl">
            <div className="rounded-[20px] border border-gold-400/80 p-7 sm:p-9">
              <div className="flex items-center justify-between border-b-2 border-brand-900 pb-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-900 text-gold-300">
                    <GraduationCap className="h-7 w-7" />
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-brand-950">
                      {isBn ? bundle.campus.nameBn : bundle.campus.nameEn}
                    </div>
                    <div className="text-xs text-slate-500">
                      {isBn ? bundle.campus.addressBn : bundle.campus.addressEn} · {bundle.campus.phone}
                    </div>
                  </div>
                </div>
                <div className="rounded-xl bg-brand-900 px-3 py-1.5 text-center text-white">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-gold-300">
                    {isBn ? 'প্রবেশপত্র' : 'Admit Card'}
                  </div>
                  <div className="text-xs font-extrabold">{enr?.academicYear.name}</div>
                </div>
              </div>

              <div className="mt-6 flex flex-col-reverse items-start justify-between gap-5 sm:flex-row">
                <div className="grid flex-1 grid-cols-2 gap-3 text-sm">
                  <div className="rounded-xl bg-slate-50 p-2.5"><span className="block text-[10px] font-bold uppercase text-slate-400">{isBn ? 'শিক্ষার্থীর নাম' : 'Student Name'}</span><strong>{isBn ? bundle.student.nameBn : bundle.student.nameEn}</strong></div>
                  <div className="rounded-xl bg-slate-50 p-2.5"><span className="block text-[10px] font-bold uppercase text-slate-400">Student ID</span><strong className="font-mono text-brand-800">{bundle.student.studentCode}</strong></div>
                  <div className="rounded-xl bg-slate-50 p-2.5"><span className="block text-[10px] font-bold uppercase text-slate-400">{isBn ? 'শ্রেণি ও সেকশন' : 'Class & Section'}</span><strong>{enr ? `${isBn ? enr.classLevel.nameBn : enr.classLevel.nameEn} (${enr.section.name})` : '—'}</strong></div>
                  <div className="rounded-xl bg-slate-50 p-2.5"><span className="block text-[10px] font-bold uppercase text-slate-400">{isBn ? 'ভার্সন' : 'Version'}</span><strong>{enr ? (isBn ? enr.version.nameBn : enr.version.nameEn) : '—'}</strong></div>
                  <div className="rounded-xl bg-slate-50 p-2.5"><span className="block text-[10px] font-bold uppercase text-slate-400">{isBn ? 'রোল নম্বর' : 'Roll No'}</span><strong>{enr?.rollNumber ?? '—'}</strong></div>
                  <div className="rounded-xl bg-slate-50 p-2.5"><span className="block text-[10px] font-bold uppercase text-slate-400">{isBn ? 'শিফট' : 'Shift'}</span><strong>{enr?.shift.nameEn ?? '—'}</strong></div>
                </div>
                <div className="overflow-hidden rounded-2xl border-2 border-brand-800 bg-slate-50 p-1 shadow-sm">
                  <Avatar src={bundle.student.photoUrl} name={bundle.student.nameEn} size="xl" className="!h-28 !w-24 rounded-xl" />
                </div>
              </div>

              <div className="mt-10 flex items-end justify-between text-xs font-bold">
                <div className="text-center">
                  <div className="flex h-12 items-end justify-center">
                    {bundle.signatures?.classTeacher?.signatureUrl && (
                      <img src={resolveMediaUrl(bundle.signatures.classTeacher.signatureUrl) || ''} alt="Class Teacher" className="max-h-11 object-contain mix-blend-multiply" />
                    )}
                  </div>
                  <span className="inline-block border-t border-slate-500 px-5 pt-1 text-slate-700">
                    {bundle.signatures?.classTeacher?.name || (isBn ? 'শ্রেণিশিক্ষক' : 'Class Teacher')}
                  </span>
                </div>
                <div className="text-center">
                  <div className="flex h-12 items-end justify-center">
                    {bundle.signatures?.principal?.signatureUrl && (
                      <img src={resolveMediaUrl(bundle.signatures.principal.signatureUrl) || ''} alt="Principal" className="max-h-11 object-contain mix-blend-multiply" />
                    )}
                  </div>
                  <span className="inline-block border-t border-slate-500 px-5 pt-1 text-slate-700">
                    {bundle.signatures?.principal?.name || (isBn ? 'অধ্যক্ষ / পরীক্ষা নিয়ন্ত্রক' : 'Principal / Exam Controller')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {bundle && docType === 'tc' && (
          <div className="w-full max-w-2xl rounded-3xl border-[3px] border-brand-950 bg-white p-2 text-slate-900 shadow-2xl">
            <div className="rounded-[18px] border-2 border-gold-400 p-8 sm:p-10">
              <div className="border-b-2 border-brand-900/20 pb-5 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-950 text-gold-300">
                  <GraduationCap className="h-7 w-7" />
                </div>
                <div className="mt-2 font-display text-2xl font-extrabold text-brand-950">
                  {isBn ? bundle.campus.nameBn : bundle.campus.nameEn}
                </div>
                <div className="text-xs text-slate-600">
                  {isBn ? bundle.campus.addressBn : bundle.campus.addressEn} · {bundle.campus.phone}
                </div>
                <div className="mt-4 inline-block rounded-full bg-brand-900 px-5 py-1 text-xs font-bold uppercase tracking-widest text-gold-300">
                  {isBn ? 'ট্রান্সফার সার্টিফিকেট (TC)' : 'Transfer Certificate (TC)'}
                </div>
              </div>

              <p className="mt-7 text-sm leading-8 text-slate-800">
                This is to certify that <strong className="text-brand-950">{bundle.student.nameEn}</strong> ({bundle.student.nameBn}),
                Student ID <strong className="font-mono text-brand-800">{bundle.student.studentCode}</strong>, child of <strong>{g?.fullName ?? '—'}</strong>,
                was a bona fide student of <strong>{enr?.classLevel.nameEn}</strong> ({enr?.version.nameEn}, Section: {enr?.section.name})
                during Academic Year <strong>{enr?.academicYear.name}</strong>. We wish them every success in their future studies.
              </p>

              <div className="mt-12 flex items-end justify-between text-xs font-bold">
                <div className="text-center">
                  <div className="h-12" />
                  <span className="inline-block border-t border-slate-500 px-5 pt-1 text-slate-700">
                    {isBn ? 'অফিস সহকারী' : 'Office Clerk'}
                  </span>
                </div>
                <div className="text-center">
                  <div className="flex h-12 items-end justify-center">
                    {bundle.signatures?.principal?.signatureUrl && (
                      <img src={resolveMediaUrl(bundle.signatures.principal.signatureUrl) || ''} alt="Principal" className="max-h-12 object-contain mix-blend-multiply" />
                    )}
                  </div>
                  <span className="inline-block border-t border-slate-500 px-5 pt-1 text-slate-700">
                    {bundle.signatures?.principal?.name
                      ? `${bundle.signatures.principal.name.replace(/\s*\(Principal\)\s*/gi, '').trim()} · ${isBn ? 'অধ্যক্ষ' : 'Principal'}`
                      : (isBn ? 'অধ্যক্ষের স্বাক্ষর ও সিল' : 'Principal Signature & Seal')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
