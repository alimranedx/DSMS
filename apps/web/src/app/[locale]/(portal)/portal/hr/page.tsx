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

export default function HrStaffPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.HR_STAFF_MANAGE);

  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '', roleCode: 'CLASS_TEACHER' });

  const load = () => {
    apiFetch<StaffRow[]>('/erp/staff').then(setStaff).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await apiFetch('/erp/staff', { method: 'POST', body: JSON.stringify(form) });
      setOpen(false);
      setForm({ fullName: '', email: '', phone: '', password: '', roleCode: 'CLASS_TEACHER' });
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
            {isBn ? 'শিক্ষক, হিসাবরক্ষক বা অফিস স্টাফ অ্যাকাউন্ট তৈরি ও রোল নির্ধারণ।' : 'Onboard teachers, accountants, clerks & assign RBAC roles.'}
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white">
            <Plus className="h-4 w-4" /> {isBn ? 'নতুন স্টাফ যোগ' : 'Add Staff Account'}
          </button>
        )}
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {staff.map((st) => (
          <div key={st.id} className="rounded-2xl border surface p-5 shadow-card">
            <div className="text-base font-extrabold">{st.fullName}</div>
            <div className="mt-1 text-xs text-muted">{st.email || '—'} · {st.phone || '—'}</div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {st.userRoles.map((ur) => (
                <span key={ur.role.code} className="rounded-full bg-brand-100 px-2.5 py-0.5 text-[10px] font-bold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                  {isBn ? ur.role.nameBn : ur.role.nameEn}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submit} className="w-full max-w-md space-y-3 rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">Add Staff / Teacher</h2><button type="button" onClick={() => setOpen(false)}><X className="h-5 w-5" /></button></div>
            <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            <input placeholder="Email (or Phone)" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            <input placeholder="Phone 01XXXXXXXXX (or Email)" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            <input required type="password" minLength={6} placeholder="Initial Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            <select value={form.roleCode} onChange={(e) => setForm({ ...form, roleCode: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
              <option value="CLASS_TEACHER">Class Teacher</option>
              <option value="SUBJECT_TEACHER">Subject Teacher</option>
              <option value="ACCOUNTANT">Accountant</option>
              <option value="OFFICE_CLERK">Admission / Office Clerk</option>
              <option value="EXAM_CONTROLLER">Exam Controller</option>
              <option value="PRINCIPAL">Principal</option>
              <option value="GATE_SUPPORT_STAFF">Gate / Support Staff</option>
            </select>
            <button type="submit" className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white">Create Staff Account</button>
          </form>
        </div>
      )}
    </div>
  );
}
