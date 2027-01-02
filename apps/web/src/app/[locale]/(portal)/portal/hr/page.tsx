'use client';

import { useEffect, useState, use } from 'react';
import { Camera, Loader2, Pencil, PenTool, Plus, UserCog, X } from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch, apiUpload, resolveMediaUrl } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';
import { Avatar } from '@/components/avatar';

interface StaffRow {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  photoUrl?: string | null;
  isActive: boolean;
  staffProfile?: {
    employeeCode: string | null;
    designation: string | null;
    department: string | null;
    joiningDate: string | null;
    signatureUrl: string | null;
  } | null;
  userRoles: Array<{ role: { code: string; nameEn: string; nameBn: string } }>;
}

interface RoleOption {
  code: string;
  nameEn: string;
  nameBn: string;
  isSystem: boolean;
}

export default function HrStaffPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.HR_STAFF_MANAGE);

  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [roleOptions, setRoleOptions] = useState<RoleOption[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', roleCode: 'CLASS_TEACHER' });
  const [editStaff, setEditStaff] = useState<StaffRow | null>(null);
  const [editError, setEditError] = useState('');
  const [uploading, setUploading] = useState<'photo' | 'sig' | null>(null);
  const [creating, setCreating] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [staffForm, setStaffForm] = useState({
    employeeCode: '',
    designation: '',
    department: '',
    joiningDate: '',
    qualification: '',
    nid: '',
    bloodGroup: '',
    emergencyContact: '',
    presentAddress: '',
    permanentAddress: '',
    signatureUrl: '' as string | null,
  });

  const openEditStaff = async (st: StaffRow) => {
    setEditError('');
    setEditStaff(st);
    try {
      const full = await apiFetch<{
        staffProfile: {
          employeeCode: string | null;
          designation: string | null;
          department: string | null;
          joiningDate: string | null;
          qualification: string | null;
          nid: string | null;
          bloodGroup: string | null;
          emergencyContact: string | null;
          presentAddress: string | null;
          permanentAddress: string | null;
          signatureUrl: string | null;
        } | null;
      }>(`/profile/staff/${st.id}`);
      const sp = full.staffProfile;
      setStaffForm({
        employeeCode: sp?.employeeCode || '',
        designation: sp?.designation || '',
        department: sp?.department || '',
        joiningDate: sp?.joiningDate || '',
        qualification: sp?.qualification || '',
        nid: sp?.nid || '',
        bloodGroup: sp?.bloodGroup || '',
        emergencyContact: sp?.emergencyContact || '',
        presentAddress: sp?.presentAddress || '',
        permanentAddress: sp?.permanentAddress || '',
        signatureUrl: sp?.signatureUrl || null,
      });
    } catch (e) {
      setEditError(e instanceof Error ? e.message : 'Failed to load profile');
    }
  };

  const submitStaffProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStaff) return;
    setEditError('');
    setSavingProfile(true);
    try {
      await apiFetch(`/profile/staff/${editStaff.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          employeeCode: staffForm.employeeCode || null,
          designation: staffForm.designation || null,
          department: staffForm.department || null,
          joiningDate: staffForm.joiningDate || null,
          qualification: staffForm.qualification || null,
          nid: staffForm.nid || null,
          bloodGroup: staffForm.bloodGroup || null,
          emergencyContact: staffForm.emergencyContact || null,
          presentAddress: staffForm.presentAddress || null,
          permanentAddress: staffForm.permanentAddress || null,
        }),
      });
      setEditStaff(null);
      load();
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Failed to update staff profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const load = () => {
    apiFetch<StaffRow[]>('/erp/staff').then(setStaff).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!canManage) return;
    apiFetch<RoleOption[]>('/erp/staff/role-options')
      .then((opts) => {
        setRoleOptions(opts);
        if (opts.length > 0) {
          setForm((prev) =>
            opts.some((o) => o.code === prev.roleCode) ? prev : { ...prev, roleCode: opts[0].code },
          );
        }
      })
      .catch(() => {});
  }, [canManage]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCreating(true);
    try {
      await apiFetch('/erp/staff', { method: 'POST', body: JSON.stringify(form) });
      setOpen(false);
      setForm({
        fullName: '',
        email: '',
        phone: '',
        password: '',
        roleCode: roleOptions[0]?.code || 'CLASS_TEACHER',
      });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create staff');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <UserCog className="h-6 w-6 text-brand-600" />
            {isBn ? 'শিক্ষক ও স্টাফ ডিরেক্টরি' : 'Staff & HR Directory'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn
              ? 'শিক্ষক, হিসাবরক্ষক, অ্যাডমিন কর্মকর্তা বা কাস্টম রোলসহ স্টাফ অ্যাকাউন্ট তৈরি করুন।'
              : 'Onboard teachers, accountants, officers & custom RBAC staff roles.'}
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => {
              setError('');
              setOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" /> {isBn ? 'নতুন স্টাফ যোগ' : 'Add Staff Account'}
          </button>
        )}
      </div>

      {!open && error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {staff.map((st) => (
          <div key={st.id} className="rounded-2xl border surface p-5 shadow-card">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar src={st.photoUrl} name={st.fullName} size="md" />
                <div className="min-w-0">
                  <div className="truncate text-base font-extrabold">{st.fullName}</div>
                  {st.staffProfile?.designation && (
                    <div className="truncate text-xs font-semibold text-brand-700 dark:text-brand-300">
                      {st.staffProfile.designation}
                    </div>
                  )}
                  <div className="truncate text-[11px] text-muted">
                    {st.staffProfile?.employeeCode ? `${st.staffProfile.employeeCode} · ` : ''}
                    {st.email || st.phone || '—'}
                  </div>
                </div>
              </div>
              {canManage && (
                <button
                  type="button"
                  onClick={() => openEditStaff(st)}
                  title={isBn ? 'প্রোফাইল ও ছবি' : 'Edit Profile & Photo'}
                  className="shrink-0 rounded-lg border surface p-1.5 hover:border-brand-500"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {st.userRoles.map((ur) => (
                <span
                  key={ur.role.code}
                  className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[10px] font-bold text-brand-800 dark:bg-brand-950 dark:text-brand-300"
                >
                  {isBn ? ur.role.nameBn : ur.role.nameEn}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={submit}
            autoComplete="off"
            className="max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold">
                {isBn ? 'নতুন স্টাফ / শিক্ষক যোগ করুন' : 'Add Staff / Teacher'}
              </h2>
              <button type="button" onClick={() => setOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'পূর্ণ নাম *' : 'Full Name *'}</label>
              <input
                required
                autoComplete="off"
                placeholder={isBn ? 'যেমন: মো. রাশেদুল হাসান' : 'e.g. Mr. Rashidul Hasan'}
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'ইমেইল (অথবা ফোন)' : 'Email (or Phone)'}</label>
              <input
                autoComplete="off"
                name="staff-new-email"
                placeholder="name@ais.edu.bd"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'মোবাইল নম্বর (অথবা ইমেইল)' : 'Phone Number (or Email)'}</label>
              <input
                autoComplete="off"
                name="staff-new-phone"
                placeholder="01XXXXXXXXX"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'প্রাথমিক পাসওয়ার্ড *' : 'Initial Password *'}</label>
              <input
                required
                autoComplete="new-password"
                name="staff-new-password"
                type="password"
                minLength={6}
                placeholder={isBn ? 'কমপক্ষে ৬ অক্ষর' : 'Minimum 6 characters'}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'পদবি / রোল *' : 'Staff Role *'}</label>
              <select
                value={form.roleCode}
                onChange={(e) => setForm({ ...form, roleCode: e.target.value })}
                className="w-full rounded-xl border surface px-3 py-2 text-sm"
              >
                {roleOptions.map((r) => (
                  <option key={r.code} value={r.code}>
                    {isBn ? r.nameBn : r.nameEn}
                    {!r.isSystem ? (isBn ? ' (কাস্টম)' : ' (Custom)') : ''}
                  </option>
                ))}
              </select>
              <p className="mt-1.5 text-[11px] text-muted">
                {isBn
                  ? 'রোল তালিকা Roles পেজ থেকে ডায়নামিক্যালি লোড হয়। Super Admin / Owner নিরাপত্তা কারণে লক করা।'
                  : 'Loaded dynamically from Roles & Permissions. Super Admin / Owner stays permanently locked.'}
              </p>
            </div>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition"
            >
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              {creating ? (isBn ? 'তৈরি হচ্ছে...' : 'Creating...') : (isBn ? 'স্টাফ অ্যাকাউন্ট তৈরি করুন' : 'Create Staff Account')}
            </button>
          </form>
        </div>
      )}

      {editStaff && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submitStaffProfile} className="max-h-[92vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">{isBn ? 'স্টাফ প্রোফাইল ও স্বাক্ষর' : 'Staff Profile & Signature'} — {editStaff.fullName}</h2>
              <button type="button" onClick={() => setEditStaff(null)}><X className="h-5 w-5" /></button>
            </div>
            {editError && <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">{editError}</div>}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl border surface-muted p-3">
                <Avatar src={editStaff.photoUrl} name={editStaff.fullName} size="lg" />
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-700">
                  {uploading === 'photo' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
                  {uploading === 'photo' ? (isBn ? 'আপলোড হচ্ছে...' : 'Uploading...') : (isBn ? 'ছবি' : 'Upload Photo')}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      setUploading('photo');
                      try {
                        const fd = new FormData();
                        fd.append('file', file);
                        const r = await apiUpload<{ photoUrl: string }>(`/profile/staff/${editStaff.id}/photo`, fd);
                        setEditStaff({ ...editStaff, photoUrl: r.photoUrl });
                        load();
                      } catch (err) {
                        setEditError(err instanceof Error ? err.message : 'Photo upload failed');
                      } finally {
                        setUploading(null);
                      }
                    }}
                  />
                </label>
              </div>
              <div className="flex flex-col justify-center gap-2 rounded-2xl border surface-muted p-3">
                {staffForm.signatureUrl ? (
                  <img src={resolveMediaUrl(staffForm.signatureUrl) || ''} alt="Signature" className="h-10 object-contain object-left" />
                ) : (
                  <span className="text-[11px] text-muted">{isBn ? 'কোনো স্বাক্ষর নেই' : 'No signature yet'}</span>
                )}
                <label className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-xl border surface px-3 py-1 text-xs font-bold hover:border-brand-500">
                  {uploading === 'sig' ? <Loader2 className="h-3 w-3 animate-spin" /> : <PenTool className="h-3 w-3" />}
                  {uploading === 'sig' ? (isBn ? 'আপলোড হচ্ছে...' : 'Uploading...') : (isBn ? 'স্বাক্ষর আপলোড' : 'Upload Signature')}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      setUploading('sig');
                      try {
                        const fd = new FormData();
                        fd.append('file', file);
                        const r = await apiUpload<{ signatureUrl: string }>(`/profile/staff/${editStaff.id}/signature`, fd);
                        setStaffForm({ ...staffForm, signatureUrl: r.signatureUrl });
                        load();
                      } catch (err) {
                        setEditError(err instanceof Error ? err.message : 'Signature upload failed');
                      } finally {
                        setUploading(null);
                      }
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold">Employee ID</label>
                <input placeholder="AIS-EMP-001" value={staffForm.employeeCode} onChange={(e) => setStaffForm({ ...staffForm, employeeCode: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">{isBn ? 'পদবি' : 'Designation'}</label>
                <input placeholder="e.g. Assistant Teacher" value={staffForm.designation} onChange={(e) => setStaffForm({ ...staffForm, designation: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">{isBn ? 'বিভাগ' : 'Department'}</label>
                <input placeholder="e.g. Academics / Accounts" value={staffForm.department} onChange={(e) => setStaffForm({ ...staffForm, department: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">{isBn ? 'যোগদানের তারিখ' : 'Joining Date'}</label>
                <input type="date" value={staffForm.joiningDate} onChange={(e) => setStaffForm({ ...staffForm, joiningDate: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">{isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}</label>
                <input placeholder="e.g. B+" value={staffForm.bloodGroup} onChange={(e) => setStaffForm({ ...staffForm, bloodGroup: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">{isBn ? 'NID নম্বর' : 'NID'}</label>
                <input value={staffForm.nid} onChange={(e) => setStaffForm({ ...staffForm, nid: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold">{isBn ? 'শিক্ষাগত যোগ্যতা' : 'Qualification'}</label>
                <input value={staffForm.qualification} onChange={(e) => setStaffForm({ ...staffForm, qualification: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
            </div>
            <button type="submit" disabled={savingProfile} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {savingProfile && <Loader2 className="h-4 w-4 animate-spin" />}
              {savingProfile ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (isBn ? 'প্রোফাইল সংরক্ষণ করুন' : 'Save Staff Profile')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
