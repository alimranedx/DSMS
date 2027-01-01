'use client';

import { useEffect, useState, use } from 'react';
import { Plus, UserCog, X } from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface StaffRow {
  id: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  isActive: boolean;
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
            <div className="text-base font-extrabold">{st.fullName}</div>
            <div className="mt-1 text-xs text-muted">
              {st.email || '—'} · {st.phone || '—'}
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
              className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700"
            >
              {isBn ? 'স্টাফ অ্যাকাউন্ট তৈরি করুন' : 'Create Staff Account'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
