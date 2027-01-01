'use client';

import { useEffect, useState, use } from 'react';
import { Copy, KeyRound, Plus, Search, Users, X } from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface StudentRow {
  id: string;
  studentCode: string;
  nameEn: string;
  nameBn: string;
  gender: string;
  brn: string | null;
  enrollments: Array<{
    rollNumber: number | null;
    version: { code: string; nameEn: string; nameBn: string };
    classLevel: { nameEn: string; nameBn: string };
    section: { name: string };
  }>;
  guardians: Array<{ guardian: { fullName: string; phone: string } }>;
  portalControl: { isLoginEnabled: boolean } | null;
}

interface SectionOpt {
  id: string;
  name: string;
  version: { nameEn: string };
  classLevel: { nameEn: string };
}

export default function StudentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canCreate = hasPermission(PERMISSIONS.STUDENTS_PROFILE_CREATE);
  const canGenClaim = hasPermission(PERMISSIONS.PARENTS_CLAIM_CODE_GENERATE);

  const [students, setStudents] = useState<StudentRow[]>([]);
  const [sections, setSections] = useState<SectionOpt[]>([]);
  const [search, setSearch] = useState('');
  const [admitOpen, setAdmitOpen] = useState(false);
  const [claimBanner, setClaimBanner] = useState<{ studentCode: string; claimCode: string } | null>(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    nameEn: '',
    nameBn: '',
    gender: 'MALE',
    dateOfBirth: '2020-01-15',
    brn: '',
    bloodGroup: 'O+',
    religion: 'Islam',
    presentAddress: '',
    sectionId: '',
    rollNumber: 1,
    guardianName: '',
    guardianPhone: '',
    guardianRelation: 'FATHER',
  });

  const load = (q = '') => {
    apiFetch<StudentRow[]>(`/erp/students${q ? `?search=${encodeURIComponent(q)}` : ''}`)
      .then(setStudents)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load'));
  };

  useEffect(() => {
    load();
    apiFetch<{ sections: SectionOpt[] }>('/erp/academics')
      .then((d) => {
        setSections(d.sections);
        setForm((p) => ({ ...p, sectionId: p.sectionId || d.sections[0]?.id || '' }));
      })
      .catch(() => {});
  }, []);

  const submitAdmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await apiFetch<{ student: { studentCode: string }; claimCode: string }>('/erp/students', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setAdmitOpen(false);
      setClaimBanner({ studentCode: res.student.studentCode, claimCode: res.claimCode });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admission failed');
    }
  };

  const genClaim = async (studentId: string) => {
    try {
      const res = await apiFetch<{ studentCode: string; claimCode: string }>(
        `/rbac/students/${studentId}/claim-code`,
        { method: 'POST' },
      );
      setClaimBanner(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate claim code');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Users className="h-6 w-6 text-brand-600" />
            {canCreate
              ? (isBn ? 'শিক্ষার্থী তালিকা ও নতুন ভর্তি' : 'Student Directory & Admission')
              : (isBn ? 'শিক্ষার্থী তালিকা' : 'Student Directory')}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {canCreate || canGenClaim
              ? (isBn
                  ? 'নতুন ভর্তি করলেই অটো Student ID এবং অভিভাবকের One-Time Claim Code তৈরি হবে।'
                  : 'Admit students with auto-generated IDs & printable Parent Claim Codes.')
              : (isBn
                  ? 'আপনার নির্ধারিত শ্রেণি ও শাখার শিক্ষার্থীদের তালিকা দেখুন।'
                  : 'View students enrolled in your assigned class sections.')}
          </p>
        </div>
        {canCreate && (
          <button type="button" onClick={() => { setError(''); setAdmitOpen(true); }} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700">
            <Plus className="h-4 w-4" /> {isBn ? 'নতুন শিক্ষার্থী ভর্তি' : 'Admit New Student'}
          </button>
        )}
      </div>

      {claimBanner && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-gold-400 bg-gold-400/15 p-4 sm:flex-row sm:items-center">
          <div>
            <div className="text-xs font-bold uppercase text-gold-600 dark:text-gold-400">
              One-Time Parent Claim Code (Print or share with guardian!)
            </div>
            <div className="mt-1 font-mono text-lg font-extrabold">
              {claimBanner.studentCode} → {claimBanner.claimCode}
            </div>
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => navigator.clipboard?.writeText(claimBanner.claimCode)} className="inline-flex items-center gap-1 rounded-xl border surface px-3 py-2 text-xs font-bold">
              <Copy className="h-3.5 w-3.5" /> Copy
            </button>
            <button type="button" onClick={() => setClaimBanner(null)} className="rounded-xl p-2"><X className="h-4 w-4" /></button>
          </div>
        </div>
      )}

      {!admitOpen && error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}

      <div className="flex gap-2">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              load(e.target.value);
            }}
            placeholder={isBn ? 'নাম, ID বা BRN দিয়ে খুঁজুন...' : 'Search by name, Student ID, or BRN...'}
            className="w-full rounded-xl border surface py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-500"
          />
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border surface shadow-card">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="surface-muted text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Student ID</th>
              <th className="px-4 py-3">{isBn ? 'নাম' : 'Name'}</th>
              <th className="px-4 py-3">{isBn ? 'শ্রেণি ও ভার্সন' : 'Class / Version'}</th>
              <th className="px-4 py-3">{isBn ? 'অভিভাবক' : 'Guardian'}</th>
              {canGenClaim && <th className="px-4 py-3 text-right">Claim Code</th>}
            </tr>
          </thead>
          <tbody className="divide-y dark:divide-slate-800">
            {students.map((st) => {
              const enr = st.enrollments[0];
              const g = st.guardians[0]?.guardian;
              return (
                <tr key={st.id}>
                  <td className="px-4 py-3 font-mono text-xs font-bold">{st.studentCode}</td>
                  <td className="px-4 py-3">
                    <div className="font-bold">{isBn ? st.nameBn : st.nameEn}</div>
                    <div className="text-[11px] text-muted">{isBn ? st.nameEn : st.nameBn}</div>
                  </td>
                  <td className="px-4 py-3">
                    {enr ? `${isBn ? enr.classLevel.nameBn : enr.classLevel.nameEn} (${enr.section.name}) · ${enr.version.code}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {g ? <><div className="font-semibold">{g.fullName}</div><div className="text-muted">{g.phone}</div></> : '—'}
                  </td>
                  {canGenClaim && (
                    <td className="px-4 py-3 text-right">
                      <button type="button" onClick={() => genClaim(st.id)} className="inline-flex items-center gap-1 rounded-lg border surface px-2.5 py-1.5 text-xs font-bold hover:border-brand-500">
                        <KeyRound className="h-3.5 w-3.5 text-gold-500" /> {isBn ? 'কোড তৈরি' : 'Claim Code'}
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {admitOpen && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submitAdmit} className="max-h-[90vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="text-lg font-extrabold">{isBn ? 'নতুন শিক্ষার্থী ভর্তি' : 'Admit New Student'}</h2><button type="button" onClick={() => { setError(''); setAdmitOpen(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিক্ষার্থীর নাম (ইংরেজি) *' : 'Student Name (English) *'}</label>
                <input required placeholder="e.g. Ayaan Rahman" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিক্ষার্থীর নাম (বাংলা) *' : 'Student Name (বাংলা) *'}</label>
                <input required placeholder="যেমন: আয়ান রহমান" value={form.nameBn} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'লিঙ্গ *' : 'Gender *'}</label>
                <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                  <option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'জন্ম তারিখ *' : 'Date of Birth *'}</label>
                <input type="date" required value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? '১৭ ডিজিটের BRN (ঐচ্ছিক)' : '17-digit Birth Reg. No. (optional)'}</label>
                <input placeholder="202026XXXXXXXXXXX" maxLength={17} value={form.brn} onChange={(e) => setForm({ ...form, brn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শ্রেণি ও সেকশন *' : 'Class & Section *'}</label>
                <select value={form.sectionId} onChange={(e) => setForm({ ...form, sectionId: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                  {sections.map((s) => <option key={s.id} value={s.id}>{s.classLevel.nameEn} - {s.name} ({s.version.nameEn})</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'রোল নম্বর' : 'Roll Number'}</label>
                <input type="number" placeholder="1" value={form.rollNumber} onChange={(e) => setForm({ ...form, rollNumber: Number(e.target.value) })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}</label>
                <input placeholder="e.g. O+" value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="border-t pt-3 dark:border-slate-800">
              <div className="mb-2 text-xs font-bold uppercase text-muted">{isBn ? 'প্রাথমিক অভিভাবকের তথ্য' : 'Primary Guardian Info'}</div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'অভিভাবকের নাম *' : 'Guardian Full Name *'}</label>
                  <input required placeholder="e.g. Md. Karim Rahman" value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'অভিভাবকের মোবাইল *' : 'Guardian Phone *'}</label>
                  <input required placeholder="01XXXXXXXXX" value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
                </div>
              </div>
            </div>
            <button type="submit" className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white">{isBn ? 'ভর্তি সম্পন্ন ও Claim Code তৈরি করুন' : 'Complete Admission & Generate Claim Code'}</button>
          </form>
        </div>
      )}
    </div>
  );
}
