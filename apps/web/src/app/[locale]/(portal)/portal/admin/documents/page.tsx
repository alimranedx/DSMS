'use client';

import { useEffect, useState, use } from 'react';
import { GraduationCap, Printer } from 'lucide-react';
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
      shift: { nameEn: string };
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

  const [students, setStudents] = useState<Array<{ id: string; studentCode: string; nameEn: string }>>([]);
  const [studentId, setStudentId] = useState('');
  const [docType, setDocType] = useState<DocType>('id_card');
  const [bundle, setBundle] = useState<DocBundle | null>(null);

  useEffect(() => {
    apiFetch<typeof students>('/erp/students').then((list) => {
      setStudents(list);
      if (list[0]) setStudentId(list[0].id);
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
      <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিক্ষার্থী নির্বাচন করুন' : 'Select Student'}</label>
            <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className="rounded-xl border surface px-3 py-2 text-xs font-bold">
              {students.map((s) => <option key={s.id} value={s.id}>{s.studentCode} — {s.nameEn}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'ডকুমেন্টের ধরন' : 'Document Type'}</label>
            <select value={docType} onChange={(e) => setDocType(e.target.value as DocType)} className="rounded-xl border surface px-3 py-2 text-xs font-bold">
              <option value="id_card">Student ID Card (PVC CR80)</option>
              <option value="admit_card">Exam Admit Card</option>
              <option value="tc">Transfer Certificate (TC)</option>
            </select>
          </div>
        </div>
        <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white">
          <Printer className="h-4 w-4" /> Print / Save PDF
        </button>
      </div>

      {bundle && docType === 'id_card' && (
        <div className="mx-auto w-[340px] overflow-hidden rounded-3xl border-2 border-brand-800 bg-white text-slate-900 shadow-2xl">
          <div className="bg-gradient-to-r from-brand-900 to-brand-700 p-4 text-center text-white">
            <GraduationCap className="mx-auto h-6 w-6 text-gold-400" />
            <div className="mt-1 text-sm font-extrabold">{isBn ? bundle.campus.nameBn : bundle.campus.nameEn}</div>
            <div className="text-[10px] text-emerald-100">{enr?.version.nameEn} · {enr?.academicYear.name}</div>
          </div>
          <div className="p-5 text-center space-y-2">
            <div className="mx-auto flex justify-center">
              <Avatar src={bundle.student.photoUrl} name={bundle.student.nameEn} size="xl" className="border-4 border-brand-600" />
            </div>
            <div className="text-lg font-extrabold">{isBn ? bundle.student.nameBn : bundle.student.nameEn}</div>
            <div className="font-mono text-xs font-bold text-brand-700">{bundle.student.studentCode}</div>
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-3 text-left text-xs">
              <div><span className="text-slate-500">Class:</span> <strong>{enr?.classLevel.nameEn}</strong></div>
              <div><span className="text-slate-500">Sec:</span> <strong>{enr?.section.name}</strong></div>
              <div><span className="text-slate-500">Roll:</span> <strong>{enr?.rollNumber ?? '—'}</strong></div>
              <div><span className="text-slate-500">Blood:</span> <strong>{bundle.student.bloodGroup ?? '—'}</strong></div>
            </div>
            <div className="pt-1 text-[11px] text-slate-600">Guardian: {g?.fullName} ({g?.phone})</div>
          </div>
        </div>
      )}

      {bundle && docType === 'admit_card' && (
        <div className="mx-auto max-w-2xl rounded-3xl border-2 border-brand-800 bg-white p-8 text-slate-900 shadow-soft">
          <div className="border-b-2 border-brand-800 pb-4 text-center">
            <div className="text-xl font-extrabold text-brand-900">{isBn ? bundle.campus.nameBn : bundle.campus.nameEn}</div>
            <div className="mt-1 text-sm font-bold uppercase tracking-widest">Examination Admit Card · {enr?.academicYear.name}</div>
          </div>
          <div className="mt-6 flex items-start justify-between gap-4">
            <div className="grid flex-1 grid-cols-2 gap-3 text-sm">
              <div>Name: <strong>{isBn ? bundle.student.nameBn : bundle.student.nameEn}</strong></div>
              <div>Student ID: <strong className="font-mono">{bundle.student.studentCode}</strong></div>
              <div>Class: <strong>{enr?.classLevel.nameEn} ({enr?.section.name})</strong></div>
              <div>Version: <strong>{enr?.version.nameEn}</strong></div>
              <div>Roll No: <strong>{enr?.rollNumber ?? '—'}</strong></div>
              <div>Shift: <strong>{enr?.shift.nameEn}</strong></div>
            </div>
            <Avatar src={bundle.student.photoUrl} name={bundle.student.nameEn} size="xl" className="rounded-xl border-2 border-brand-700" />
          </div>
          <div className="mt-10 flex items-end justify-between text-xs font-bold">
            <div className="text-center">
              {bundle.signatures?.classTeacher?.signatureUrl && (
                <img src={resolveMediaUrl(bundle.signatures.classTeacher.signatureUrl) || ''} alt="Class Teacher" className="mx-auto mb-1 h-10 object-contain" />
              )}
              <span className="inline-block border-t border-slate-400 px-4 pt-1">
                {bundle.signatures?.classTeacher?.name || 'Class Teacher'}
              </span>
            </div>
            <div className="text-center">
              {bundle.signatures?.principal?.signatureUrl && (
                <img src={resolveMediaUrl(bundle.signatures.principal.signatureUrl) || ''} alt="Principal" className="mx-auto mb-1 h-10 object-contain" />
              )}
              <span className="inline-block border-t border-slate-400 px-4 pt-1">
                {bundle.signatures?.principal?.name || 'Principal / Exam Controller'}
              </span>
            </div>
          </div>
        </div>
      )}

      {bundle && docType === 'tc' && (
        <div className="mx-auto max-w-2xl rounded-3xl border-2 border-slate-800 bg-white p-8 text-slate-900 shadow-soft">
          <div className="border-b pb-4 text-center">
            <div className="text-2xl font-extrabold text-brand-900">{isBn ? bundle.campus.nameBn : bundle.campus.nameEn}</div>
            <div className="text-xs text-slate-600">{bundle.campus.addressEn} · {bundle.campus.phone}</div>
            <div className="mt-3 inline-block rounded-full bg-brand-900 px-4 py-1 text-xs font-bold uppercase tracking-widest text-white">Transfer Certificate (TC)</div>
          </div>
          <p className="mt-6 text-sm leading-7">
            This is to certify that <strong>{bundle.student.nameEn}</strong> ({bundle.student.nameBn}),
            Student ID <strong className="font-mono">{bundle.student.studentCode}</strong>, child of <strong>{g?.fullName ?? '—'}</strong>,
            was a bona fide student of <strong>{enr?.classLevel.nameEn}</strong> ({enr?.version.nameEn}, Section: {enr?.section.name})
            during Academic Year <strong>{enr?.academicYear.name}</strong>. We wish them every success in their future studies.
          </p>
          <div className="mt-12 flex items-end justify-between text-xs font-bold">
            <span className="border-t border-slate-400 px-4 pt-1">Office Clerk</span>
            <div className="text-center">
              {bundle.signatures?.principal?.signatureUrl && (
                <img src={resolveMediaUrl(bundle.signatures.principal.signatureUrl) || ''} alt="Principal" className="mx-auto mb-1 h-12 object-contain" />
              )}
              <span className="inline-block border-t border-slate-400 px-4 pt-1">
                {bundle.signatures?.principal?.name ? `${bundle.signatures.principal.name} · Principal` : 'Principal Signature & Seal'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
