'use client';

import { useEffect, useState, use } from 'react';
import { Check, Copy, UserCheck, UserPlus, X } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

interface InquiryRow {
  id: string;
  studentNameEn: string;
  studentNameBn: string | null;
  gender: string;
  dateOfBirth: string;
  versionCode: string;
  guardianName: string;
  guardianPhone: string;
  address: string | null;
  note: string | null;
  status: string;
  classLevel: { nameEn: string; nameBn: string };
}

export default function InquiriesCrmPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [rows, setRows] = useState<InquiryRow[]>([]);
  const [sections, setSections] = useState<Array<{ id: string; name: string; classLevel: { nameEn: string }; version: { nameEn: string } }>>([]);
  const [converting, setConverting] = useState<InquiryRow | null>(null);
  const [sectionId, setSectionId] = useState('');
  const [rollNumber, setRollNumber] = useState(1);
  const [claimBanner, setClaimBanner] = useState<{ studentCode: string; claimCode: string } | null>(null);
  const [error, setError] = useState('');

  const load = () => {
    apiFetch<InquiryRow[]>('/b2/inquiries').then(setRows).catch((e) => setError(e instanceof Error ? e.message : 'Failed'));
  };

  useEffect(() => {
    load();
    apiFetch<{ sections: typeof sections }>('/erp/academics').then((d) => {
      setSections(d.sections);
      if (d.sections[0]) setSectionId(d.sections[0].id);
    }).catch(() => {});
  }, []);

  const updateStatus = async (id: string, status: string) => {
    await apiFetch(`/b2/inquiries/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    load();
  };

  const convert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!converting) return;
    setError('');
    try {
      const res = await apiFetch<{ student: { studentCode: string }; claimCode: string }>(
        `/b2/inquiries/${converting.id}/convert`,
        { method: 'POST', body: JSON.stringify({ sectionId, rollNumber }) },
      );
      setConverting(null);
      setClaimBanner({ studentCode: res.student.studentCode, claimCode: res.claimCode });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Conversion failed');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <UserCheck className="h-6 w-6 text-brand-600" />
          {isBn ? 'অনলাইন ভর্তি আবেদন CRM' : 'Admission Inquiries CRM'}
        </h1>
        <p className="text-xs text-muted sm:text-sm">
          {isBn ? 'পাবলিক পেজ থেকে আসা আবেদন ট্র্যাক করুন ও ১ ক্লিকে শিক্ষার্থী হিসেবে ভর্তি করুন।' : 'Track online inquiries from /admission and convert approved leads in 1 click.'}
        </p>
      </div>

      {claimBanner && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-400 bg-gold-400/15 p-4">
          <div>
            <div className="text-xs font-bold uppercase text-gold-600">Student Enrolled! One-Time Claim Code</div>
            <div className="font-mono text-lg font-extrabold">{claimBanner.studentCode} → {claimBanner.claimCode}</div>
          </div>
          <button type="button" onClick={() => navigator.clipboard?.writeText(claimBanner.claimCode)} className="inline-flex items-center gap-1 rounded-xl border surface px-3 py-2 text-xs font-bold"><Copy className="h-3.5 w-3.5" /> Copy</button>
        </div>
      )}

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}

      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="flex flex-col justify-between gap-4 rounded-2xl border surface p-5 shadow-card sm:flex-row sm:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-extrabold">{isBn && r.studentNameBn ? r.studentNameBn : r.studentNameEn}</span>
                <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[10px] font-bold text-brand-800 dark:bg-brand-950 dark:text-brand-300">{r.classLevel.nameEn} · {r.versionCode}</span>
                <span className="rounded-full surface-muted px-2.5 py-0.5 text-[10px] font-bold">{r.status}</span>
              </div>
              <div className="text-xs text-muted">{r.guardianName} · {r.guardianPhone} · DOB: {r.dateOfBirth.slice(0, 10)}</div>
              {r.note && <div className="text-xs italic text-muted">“{r.note}”</div>}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {r.status !== 'ENROLLED' && (
                <>
                  <select value={r.status} onChange={(e) => updateStatus(r.id, e.target.value)} className="rounded-xl border surface px-2.5 py-1.5 text-xs font-bold">
                    {['NEW', 'CONTACTED', 'INTERVIEW', 'APPROVED', 'REJECTED'].map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                  <button type="button" onClick={() => setConverting(r)} className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700">
                    <UserPlus className="h-3.5 w-3.5" /> Enroll Now
                  </button>
                </>
              )}
              {r.status === 'ENROLLED' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"><Check className="h-3.5 w-3.5" /> Enrolled</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {converting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={convert} className="w-full max-w-md space-y-3 rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">{isBn ? 'শিক্ষার্থী হিসেবে ভর্তি করুন' : 'Convert to Enrolled Student'}</h2><button type="button" onClick={() => setConverting(null)}><X className="h-5 w-5" /></button></div>
            <div className="rounded-xl surface-muted p-3 text-xs font-semibold">{converting.studentNameEn} → {converting.classLevel.nameEn} ({converting.versionCode})</div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শ্রেণি ও সেকশন *' : 'Assign Class & Section *'}</label>
              <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                {sections.map((s) => <option key={s.id} value={s.id}>{s.classLevel.nameEn} - {s.name} ({s.version.nameEn})</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'রোল নম্বর *' : 'Roll Number *'}</label>
              <input type="number" min={1} value={rollNumber} onChange={(e) => setRollNumber(Number(e.target.value))} placeholder="1" className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <button type="submit" className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white">{isBn ? 'ভর্তি ও Claim Code তৈরি করুন' : 'Enroll & Generate Claim Code'}</button>
          </form>
        </div>
      )}
    </div>
  );
}
