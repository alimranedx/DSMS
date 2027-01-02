'use client';

import { useEffect, useState, use } from 'react';
import { Check, Copy, Eye, Loader2, Pencil, UserCheck, UserPlus, X } from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface InquiryRow {
  id: string;
  studentNameEn: string;
  studentNameBn: string | null;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  dateOfBirth: string;
  versionCode: 'BANGLA' | 'ENGLISH';
  classLevelId: string;
  guardianName: string;
  guardianPhone: string;
  guardianEmail: string | null;
  address: string | null;
  note: string | null;
  officeNote: string | null;
  status: 'NEW' | 'CONTACTED' | 'INTERVIEW' | 'APPROVED' | 'ENROLLED' | 'REJECTED';
  createdAt: string;
  classLevel: { nameEn: string; nameBn: string };
}

interface ClassOpt {
  id: string;
  nameEn: string;
  nameBn: string;
}

interface SectionOpt {
  id: string;
  name: string;
  classLevel: { nameEn: string };
  version: { nameEn: string };
}

const STATUS_BADGE: Record<InquiryRow['status'], string> = {
  NEW: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
  CONTACTED: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  INTERVIEW: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
  APPROVED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
  ENROLLED: 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300',
  REJECTED: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
};

const EDITABLE_STATUSES = ['NEW', 'CONTACTED', 'INTERVIEW', 'APPROVED', 'REJECTED'] as const;

export default function InquiriesCrmPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.CMS_INQUIRY_MANAGE);
  const canEnroll = hasPermission(PERMISSIONS.STUDENTS_PROFILE_CREATE);

  const [rows, setRows] = useState<InquiryRow[]>([]);
  const [classes, setClasses] = useState<ClassOpt[]>([]);
  const [sections, setSections] = useState<SectionOpt[]>([]);
  const [viewing, setViewing] = useState<InquiryRow | null>(null);
  const [editing, setEditing] = useState<InquiryRow | null>(null);
  const [editError, setEditError] = useState('');
  const [editForm, setEditForm] = useState({
    studentNameEn: '',
    studentNameBn: '',
    gender: 'MALE' as 'MALE' | 'FEMALE' | 'OTHER',
    dateOfBirth: '',
    versionCode: 'ENGLISH' as 'BANGLA' | 'ENGLISH',
    classLevelId: '',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    address: '',
    note: '',
    officeNote: '',
    status: 'NEW' as (typeof EDITABLE_STATUSES)[number],
  });
  const [converting, setConverting] = useState<InquiryRow | null>(null);
  const [sectionId, setSectionId] = useState('');
  const [rollNumber, setRollNumber] = useState(1);
  const [claimBanner, setClaimBanner] = useState<{ studentCode: string; claimCode: string } | null>(null);
  const [error, setError] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  const load = () => {
    apiFetch<InquiryRow[]>('/b2/inquiries')
      .then(setRows)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load inquiries'));
  };

  useEffect(() => {
    load();
    apiFetch<{ classes: ClassOpt[]; sections: SectionOpt[] }>('/erp/academics')
      .then((d) => {
        setClasses(d.classes);
        setSections(d.sections);
        if (d.sections[0]) setSectionId(d.sections[0].id);
      })
      .catch(() => {});
  }, []);

  const openEdit = (r: InquiryRow) => {
    setEditError('');
    setViewing(null);
    setEditing(r);
    setEditForm({
      studentNameEn: r.studentNameEn,
      studentNameBn: r.studentNameBn ?? '',
      gender: r.gender,
      dateOfBirth: r.dateOfBirth.slice(0, 10),
      versionCode: r.versionCode,
      classLevelId: r.classLevelId,
      guardianName: r.guardianName,
      guardianPhone: r.guardianPhone,
      guardianEmail: r.guardianEmail ?? '',
      address: r.address ?? '',
      note: r.note ?? '',
      officeNote: r.officeNote ?? '',
      status: r.status === 'ENROLLED' ? 'APPROVED' : r.status,
    });
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setEditError('');
    setSavingEdit(true);
    try {
      await apiFetch(`/b2/inquiries/${editing.id}`, {
        method: 'PATCH',
        body: JSON.stringify(editForm),
      });
      setEditing(null);
      load();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Failed to update inquiry');
    } finally {
      setSavingEdit(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    setError('');
    setUpdatingStatusId(id);
    try {
      await apiFetch(`/b2/inquiries/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const convert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!converting) return;
    setError('');
    setEnrolling(true);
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
    } finally {
      setEnrolling(false);
    }
  };

  const labelCls = 'mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200';
  const inputCls = 'w-full rounded-xl border surface px-3 py-2 text-sm outline-none focus:border-brand-500';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <UserCheck className="h-6 w-6 text-brand-600" />
          {isBn ? 'অনলাইন ভর্তি আবেদন CRM' : 'Admission Inquiries CRM'}
        </h1>
        <p className="text-xs text-muted sm:text-sm">
          {isBn
            ? 'আবেদনের বিস্তারিত দেখুন, তথ্য সম্পাদনা করুন, অফিস নোট রাখুন ও ১ ক্লিকে ভর্তি করুন।'
            : 'View full applications, edit details, add office notes, and enroll approved leads in 1 click.'}
        </p>
      </div>

      {claimBanner && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-400 bg-gold-400/15 p-4">
          <div>
            <div className="text-xs font-bold uppercase text-gold-600">Student Enrolled! One-Time Claim Code</div>
            <div className="font-mono text-lg font-extrabold">{claimBanner.studentCode} → {claimBanner.claimCode}</div>
          </div>
          <button type="button" onClick={() => navigator.clipboard?.writeText(claimBanner.claimCode)} className="inline-flex items-center gap-1 rounded-xl border surface px-3 py-2 text-xs font-bold">
            <Copy className="h-3.5 w-3.5" /> Copy
          </button>
        </div>
      )}

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">{error}</div>}

      <div className="space-y-3">
        {rows.map((r) => (
          <div key={r.id} className="flex flex-col justify-between gap-4 rounded-2xl border surface p-5 shadow-card lg:flex-row lg:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-base font-extrabold">{isBn && r.studentNameBn ? r.studentNameBn : r.studentNameEn}</span>
                <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[10px] font-bold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                  {isBn ? r.classLevel.nameBn : r.classLevel.nameEn} · {r.versionCode}
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${STATUS_BADGE[r.status]}`}>{r.status}</span>
              </div>
              <div className="text-xs text-muted">
                {r.guardianName} · {r.guardianPhone} · DOB: {r.dateOfBirth.slice(0, 10)}
              </div>
              {r.note && <div className="text-xs italic text-muted">“{r.note}”</div>}
              {r.officeNote && (
                <div className="text-[11px] font-semibold text-brand-700 dark:text-brand-300">
                  {isBn ? 'অফিস নোট:' : 'Office Note:'} {r.officeNote}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setViewing(r)}
                className="inline-flex items-center gap-1 rounded-xl border surface px-3 py-1.5 text-xs font-bold hover:border-brand-500"
              >
                <Eye className="h-3.5 w-3.5" /> {isBn ? 'দেখুন' : 'View'}
              </button>

              {canManage && r.status !== 'ENROLLED' && (
                <>
                  <button
                    type="button"
                    onClick={() => openEdit(r)}
                    className="inline-flex items-center gap-1 rounded-xl border surface px-3 py-1.5 text-xs font-bold hover:border-brand-500"
                  >
                    <Pencil className="h-3.5 w-3.5" /> {isBn ? 'সম্পাদনা' : 'Edit'}
                  </button>
                  <select
                    aria-label="Update inquiry status"
                    disabled={updatingStatusId === r.id}
                    value={r.status}
                    onChange={(e) => updateStatus(r.id, e.target.value)}
                    className="rounded-xl border surface px-2.5 py-1.5 text-xs font-bold disabled:opacity-60"
                  >
                    {EDITABLE_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                  </select>
                </>
              )}

              {canEnroll && r.status !== 'ENROLLED' && (
                <button
                  type="button"
                  onClick={() => setConverting(r)}
                  className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-brand-700"
                >
                  <UserPlus className="h-3.5 w-3.5" /> {isBn ? 'ভর্তি করুন' : 'Enroll Now'}
                </button>
              )}

              {r.status === 'ENROLLED' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <Check className="h-3.5 w-3.5" /> {isBn ? 'ভর্তি সম্পন্ন' : 'Enrolled'}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* View Full Inquiry Details Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-extrabold">{viewing.studentNameEn}</h2>
                {viewing.studentNameBn && <div className="text-sm text-muted">{viewing.studentNameBn}</div>}
              </div>
              <button type="button" onClick={() => setViewing(null)}><X className="h-5 w-5" /></button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[11px] font-bold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                {isBn ? viewing.classLevel.nameBn : viewing.classLevel.nameEn} · {viewing.versionCode}
              </span>
              <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STATUS_BADGE[viewing.status]}`}>
                {viewing.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-2xl surface-muted p-4 text-xs">
              <div><div className="text-muted">{isBn ? 'লিঙ্গ' : 'Gender'}</div><div className="font-bold">{viewing.gender}</div></div>
              <div><div className="text-muted">{isBn ? 'জন্ম তারিখ' : 'Date of Birth'}</div><div className="font-bold">{viewing.dateOfBirth.slice(0, 10)}</div></div>
              <div><div className="text-muted">{isBn ? 'অভিভাবকের নাম' : 'Guardian Name'}</div><div className="font-bold">{viewing.guardianName}</div></div>
              <div><div className="text-muted">{isBn ? 'মোবাইল' : 'Mobile Phone'}</div><div className="font-mono font-bold">{viewing.guardianPhone}</div></div>
              <div><div className="text-muted">{isBn ? 'ইমেইল' : 'Email'}</div><div className="font-bold">{viewing.guardianEmail || '—'}</div></div>
              <div><div className="text-muted">{isBn ? 'আবেদনের তারিখ' : 'Submitted On'}</div><div className="font-bold">{viewing.createdAt.slice(0, 10)}</div></div>
              <div className="col-span-2"><div className="text-muted">{isBn ? 'ঠিকানা' : 'Address'}</div><div className="font-bold">{viewing.address || '—'}</div></div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="rounded-xl border surface p-3">
                <div className="font-bold text-muted">{isBn ? 'অভিভাবকের মন্তব্য' : 'Applicant / Parent Note'}</div>
                <div className="mt-1">{viewing.note || '—'}</div>
              </div>
              <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-3 dark:border-brand-900 dark:bg-brand-950/30">
                <div className="font-bold text-brand-700 dark:text-brand-300">{isBn ? 'অফিস নোট' : 'Internal Office Note'}</div>
                <div className="mt-1">{viewing.officeNote || (isBn ? 'কোনো অফিস নোট নেই।' : 'No office note added yet.')}</div>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-2">
              {canManage && viewing.status !== 'ENROLLED' && (
                <button type="button" onClick={() => openEdit(viewing)} className="inline-flex items-center gap-1 rounded-xl border surface px-4 py-2 text-xs font-bold hover:border-brand-500">
                  <Pencil className="h-3.5 w-3.5" /> {isBn ? 'সম্পাদনা করুন' : 'Edit Details'}
                </button>
              )}
              {canEnroll && viewing.status !== 'ENROLLED' && (
                <button
                  type="button"
                  onClick={() => {
                    const target = viewing;
                    setViewing(null);
                    setConverting(target);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700"
                >
                  <UserPlus className="h-3.5 w-3.5" /> {isBn ? 'ভর্তি করুন' : 'Enroll Now'}
                </button>
              )}
              <button type="button" onClick={() => setViewing(null)} className="rounded-xl border surface px-4 py-2 text-xs font-bold">
                {isBn ? 'বন্ধ করুন' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Inquiry Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={saveEdit} className="max-h-[92vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">{isBn ? 'ভর্তি আবেদন সম্পাদনা' : 'Edit Admission Inquiry'}</h2>
              <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5" /></button>
            </div>

            {editError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {editError}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>{isBn ? 'শিক্ষার্থীর নাম (ইংরেজি) *' : 'Student Name (English) *'}</label>
                <input required value={editForm.studentNameEn} onChange={(e) => setEditForm({ ...editForm, studentNameEn: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>{isBn ? 'শিক্ষার্থীর নাম (বাংলা)' : 'Student Name (বাংলা)'}</label>
                <input value={editForm.studentNameBn} onChange={(e) => setEditForm({ ...editForm, studentNameBn: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>{isBn ? 'লিঙ্গ *' : 'Gender *'}</label>
                <select value={editForm.gender} onChange={(e) => setEditForm({ ...editForm, gender: e.target.value as 'MALE' | 'FEMALE' | 'OTHER' })} className={inputCls}>
                  <option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>{isBn ? 'জন্ম তারিখ *' : 'Date of Birth *'}</label>
                <input type="date" required value={editForm.dateOfBirth} onChange={(e) => setEditForm({ ...editForm, dateOfBirth: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>{isBn ? 'ভার্সন *' : 'Academic Version *'}</label>
                <select value={editForm.versionCode} onChange={(e) => setEditForm({ ...editForm, versionCode: e.target.value as 'BANGLA' | 'ENGLISH' })} className={inputCls}>
                  <option value="ENGLISH">English Version</option><option value="BANGLA">Bangla Version</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>{isBn ? 'আবেদিত শ্রেণি *' : 'Class Level *'}</label>
                <select value={editForm.classLevelId} onChange={(e) => setEditForm({ ...editForm, classLevelId: e.target.value })} className={inputCls}>
                  {classes.map((c) => <option key={c.id} value={c.id}>{isBn ? c.nameBn : c.nameEn}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls}>{isBn ? 'অভিভাবকের নাম *' : 'Guardian Name *'}</label>
                <input required value={editForm.guardianName} onChange={(e) => setEditForm({ ...editForm, guardianName: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>{isBn ? 'মোবাইল নম্বর *' : 'Mobile Number *'}</label>
                <input required placeholder="017XXXXXXXX (013–019)" value={editForm.guardianPhone} onChange={(e) => setEditForm({ ...editForm, guardianPhone: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>{isBn ? 'ইমেইল' : 'Email'}</label>
                <input type="email" value={editForm.guardianEmail} onChange={(e) => setEditForm({ ...editForm, guardianEmail: e.target.value })} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>{isBn ? 'অবস্থা / স্ট্যাটাস *' : 'Status *'}</label>
                <select value={editForm.status} onChange={(e) => setEditForm({ ...editForm, status: e.target.value as (typeof EDITABLE_STATUSES)[number] })} className={inputCls}>
                  {EDITABLE_STATUSES.map((st) => <option key={st} value={st}>{st}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>{isBn ? 'ঠিকানা' : 'Address'}</label>
                <input value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} className={inputCls} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>{isBn ? 'অভিভাবকের মন্তব্য' : 'Parent / Applicant Note'}</label>
                <textarea rows={2} value={editForm.note} onChange={(e) => setEditForm({ ...editForm, note: e.target.value })} className={inputCls} />
              </div>
              <div className="sm:col-span-2">
                <label className={labelCls}>{isBn ? 'অফিস নোট (অভ্যন্তরীণ)' : 'Internal Office Note'}</label>
                <textarea rows={2} placeholder={isBn ? 'যেমন: রবিবার সকাল ১০টায় ইন্টারভিউ নির্ধারিত' : 'e.g. Called parent, interview scheduled Sunday 10 AM'} value={editForm.officeNote} onChange={(e) => setEditForm({ ...editForm, officeNote: e.target.value })} className={inputCls} />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditing(null)} className="rounded-xl border surface px-4 py-2.5 text-xs font-bold">
                {isBn ? 'বাতিল' : 'Cancel'}
              </button>
              <button type="submit" disabled={savingEdit} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
                {savingEdit && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {savingEdit ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (isBn ? 'পরিবর্তন সংরক্ষণ করুন' : 'Save Changes')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Convert / Enroll Modal */}
      {converting && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={convert} className="w-full max-w-md space-y-3 rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold">{isBn ? 'শিক্ষার্থী হিসেবে ভর্তি করুন' : 'Convert to Enrolled Student'}</h2>
              <button type="button" onClick={() => setConverting(null)}><X className="h-5 w-5" /></button>
            </div>
            <div className="rounded-xl surface-muted p-3 text-xs font-semibold">
              {converting.studentNameEn} → {converting.classLevel.nameEn} ({converting.versionCode})
            </div>
            <div>
              <label className={labelCls}>{isBn ? 'শ্রেণি ও সেকশন *' : 'Assign Class & Section *'}</label>
              <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className={inputCls}>
                {sections.map((s) => <option key={s.id} value={s.id}>{s.classLevel.nameEn} - {s.name} ({s.version.nameEn})</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>{isBn ? 'রোল নম্বর *' : 'Roll Number *'}</label>
              <input type="number" min={1} value={rollNumber} onChange={(e) => setRollNumber(Number(e.target.value))} placeholder="1" className={inputCls} />
            </div>
            <button type="submit" disabled={enrolling} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {enrolling && <Loader2 className="h-4 w-4 animate-spin" />}
              {enrolling ? (isBn ? 'ভর্তি হচ্ছে...' : 'Enrolling...') : (isBn ? 'ভর্তি ও Claim Code তৈরি করুন' : 'Enroll & Generate Claim Code')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
