'use client';

import { useCallback, useEffect, useMemo, useState, use } from 'react';
import Link from 'next/link';
import {
  CheckCircle2,
  KeyRound,
  Loader2,
  Pencil,
  Plus,
  Power,
  Search,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface RoleOpt {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
}

interface UserRow {
  id: string;
  accountType: 'STAFF' | 'PARENT' | 'STUDENT';
  fullName: string;
  email: string | null;
  phone: string | null;
  preferredLocale: 'en' | 'bn';
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  userRoles: Array<{
    isDefault: boolean;
    role: { id: string; code: string; nameEn: string; nameBn: string };
  }>;
  _count: { userScopes: number; permissionOverrides: number };
}

const ACCOUNT_BADGE: Record<UserRow['accountType'], string> = {
  STAFF: 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300',
  PARENT: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
  STUDENT: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
};

const ROLE_PRIORITY: Record<string, number> = {
  SUPER_ADMIN: 1,
  PRINCIPAL: 2,
  VERSION_COORDINATOR: 3,
  SHIFT_IN_CHARGE: 4,
  OFFICE_CLERK: 5,
  EXAM_CONTROLLER: 6,
  ACCOUNTANT: 7,
  HR_OFFICER: 8,
  CLASS_TEACHER: 9,
  SUBJECT_TEACHER: 10,
  GATE_SUPPORT_STAFF: 11,
  PARENT: 12,
  STUDENT: 13,
};

export default function AllUsersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { me, hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.RBAC_USER_MANAGE);
  const isSuperAdmin = me?.activeRole.code === 'SUPER_ADMIN';

  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleOpt[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'STAFF' | 'PARENT' | 'STUDENT'>('ALL');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [banner, setBanner] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    fullName: '',
    accountType: 'STAFF' as 'STAFF' | 'PARENT' | 'STUDENT',
    email: '',
    phone: '',
    password: '',
    preferredLocale: 'en' as 'en' | 'bn',
    roleCodes: [] as string[],
    defaultRoleCode: '',
  });
  const [createErr, setCreateErr] = useState('');
  const [creating, setCreating] = useState(false);

  // Edit modal
  const [editTarget, setEditTarget] = useState<UserRow | null>(null);
  const [editForm, setEditForm] = useState({
    fullName: '',
    accountType: 'STAFF' as 'STAFF' | 'PARENT' | 'STUDENT',
    email: '',
    phone: '',
    preferredLocale: 'en' as 'en' | 'bn',
  });
  const [editErr, setEditErr] = useState('');
  const [editing, setEditing] = useState(false);

  // Reset password modal
  const [resetTarget, setResetTarget] = useState<UserRow | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetErr, setResetErr] = useState('');
  const [resetting, setResetting] = useState(false);

  const loadRoles = useCallback(async () => {
    try {
      const r = await apiFetch<RoleOpt[]>('/rbac/roles');
      const sorted = [...r].sort(
        (a, b) => (ROLE_PRIORITY[a.code] ?? 99) - (ROLE_PRIORITY[b.code] ?? 99) || a.nameEn.localeCompare(b.nameEn),
      );
      setRoles(sorted);
      setCreateForm((prev) => {
        if (prev.roleCodes.length > 0) return prev;
        const fallback = sorted.find((x) => x.code === 'OFFICE_CLERK')?.code;
        return fallback ? { ...prev, roleCodes: [fallback], defaultRoleCode: fallback } : prev;
      });
    } catch {
      // ignore; handled by banner if user fetch fails
    }
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (typeFilter !== 'ALL') qs.set('accountType', typeFilter);
      if (roleFilter) qs.set('roleCode', roleFilter);
      if (statusFilter !== 'all') qs.set('status', statusFilter);

      const u = await apiFetch<UserRow[]>(`/rbac/users${qs.toString() ? `?${qs}` : ''}`);
      setUsers(u);
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Failed to load users' });
    } finally {
      setLoading(false);
    }
  }, [search, typeFilter, roleFilter, statusFilter]);

  // Load roles immediately once on mount (no debounce, no refetch on every search keystroke)
  useEffect(() => {
    if (!canManage) return;
    loadRoles();
  }, [canManage, loadRoles]);

  // Load users immediately when search is empty; debounce only while typing
  useEffect(() => {
    if (!canManage) return;
    if (!search.trim()) {
      loadData();
      return;
    }
    const t = setTimeout(loadData, 150);
    return () => clearTimeout(t);
  }, [canManage, search, loadData]);

  const counts = useMemo(() => {
    return {
      total: users.length,
      staff: users.filter((u) => u.accountType === 'STAFF').length,
      parent: users.filter((u) => u.accountType === 'PARENT').length,
      student: users.filter((u) => u.accountType === 'STUDENT').length,
      inactive: users.filter((u) => !u.isActive).length,
    };
  }, [users]);

  const isTargetSuperAdmin = (u: UserRow) => u.userRoles.some((ur) => ur.role.code === 'SUPER_ADMIN');

  const openCreate = () => {
    setCreateErr('');
    setCreateForm({
      fullName: '',
      accountType: 'STAFF',
      email: '',
      phone: '',
      password: '',
      preferredLocale: 'en',
      roleCodes: roles.find((r) => r.code === 'OFFICE_CLERK') ? ['OFFICE_CLERK'] : [],
      defaultRoleCode: roles.find((r) => r.code === 'OFFICE_CLERK') ? 'OFFICE_CLERK' : '',
    });
    setCreateOpen(true);
  };

  const toggleCreateRole = (code: string) => {
    setCreateForm((p) => {
      const exists = p.roleCodes.includes(code);
      const next = exists ? p.roleCodes.filter((c) => c !== code) : [...p.roleCodes, code];
      const defaultRoleCode = next.includes(p.defaultRoleCode) ? p.defaultRoleCode : next[0] ?? '';
      return { ...p, roleCodes: next, defaultRoleCode };
    });
  };

  const submitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateErr('');
    if (createForm.roleCodes.length === 0) {
      setCreateErr(isBn ? 'অন্তত একটি রোল নির্বাচন করুন।' : 'Please select at least one role.');
      return;
    }
    setCreating(true);
    try {
      await apiFetch('/rbac/users', { method: 'POST', body: JSON.stringify(createForm) });
      setCreateOpen(false);
      setBanner({ type: 'ok', text: isBn ? 'নতুন ইউজার সফলভাবে তৈরি হয়েছে।' : 'User account created successfully.' });
      await loadData();
    } catch (err) {
      setCreateErr(err instanceof Error ? err.message : 'Failed to create user');
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (u: UserRow) => {
    setEditErr('');
    setEditTarget(u);
    setEditForm({
      fullName: u.fullName,
      accountType: u.accountType,
      email: u.email ?? '',
      phone: u.phone ?? '',
      preferredLocale: u.preferredLocale,
    });
  };

  const submitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    setEditErr('');
    setEditing(true);
    try {
      await apiFetch(`/rbac/users/${editTarget.id}`, {
        method: 'PATCH',
        body: JSON.stringify(editForm),
      });
      setEditTarget(null);
      setBanner({ type: 'ok', text: isBn ? 'ইউজার তথ্য আপডেট হয়েছে।' : 'User profile updated successfully.' });
      await loadData();
    } catch (err) {
      setEditErr(err instanceof Error ? err.message : 'Failed to update user');
    } finally {
      setEditing(false);
    }
  };

  const toggleStatus = async (u: UserRow) => {
    setBanner(null);
    const next = !u.isActive;
    const msg = next
      ? isBn
        ? `"${u.fullName}" অ্যাকাউন্টটি আবার সক্রিয় (Active) করবেন?`
        : `Reactivate "${u.fullName}"?`
      : isBn
        ? `"${u.fullName}" অ্যাকাউন্টটি স্থগিত (Suspend) করবেন? তাদের বর্তমান লগইন সেশন বন্ধ হয়ে যাবে।`
        : `Suspend "${u.fullName}"? Their active sessions will be revoked immediately.`;
    if (!window.confirm(msg)) return;
    try {
      await apiFetch(`/rbac/users/${u.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: next }),
      });
      setBanner({
        type: 'ok',
        text: next
          ? isBn ? 'ইউজার অ্যাকাউন্ট সক্রিয় করা হয়েছে।' : 'User reactivated.'
          : isBn ? 'ইউজার অ্যাকাউন্ট স্থগিত করা হয়েছে।' : 'User suspended and sessions revoked.',
      });
      await loadData();
    } catch (err) {
      setBanner({ type: 'err', text: err instanceof Error ? err.message : 'Status update failed' });
    }
  };

  const openReset = (u: UserRow) => {
    setResetErr('');
    setNewPassword('');
    setConfirmPassword('');
    setResetTarget(u);
  };

  const submitReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget) return;
    setResetErr('');
    if (newPassword !== confirmPassword) {
      setResetErr(isBn ? 'দুইটি পাসওয়ার্ড মেলেনি।' : 'Passwords do not match.');
      return;
    }
    setResetting(true);
    try {
      await apiFetch(`/rbac/users/${resetTarget.id}/reset-password`, {
        method: 'POST',
        body: JSON.stringify({ newPassword }),
      });
      setResetTarget(null);
      setBanner({
        type: 'ok',
        text: isBn ? 'পাসওয়ার্ড রিসেট হয়েছে ও পুরনো সেশন বাতিল হয়েছে।' : 'Password reset and old sessions revoked.',
      });
    } catch (err) {
      setResetErr(err instanceof Error ? err.message : 'Failed to reset password');
    } finally {
      setResetting(false);
    }
  };

  const labelCls = 'mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200';
  const inputCls = 'w-full rounded-xl border surface px-3.5 py-2.5 text-sm outline-none focus:border-brand-500';

  if (!canManage) {
    return (
      <div className="rounded-2xl border surface p-8 text-center text-sm text-muted">
        {isBn ? 'এই পাতাটি দেখার অনুমতি আপনার নেই।' : 'You do not have permission to manage user accounts.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Users className="h-6 w-6 text-brand-600" />
            {isBn ? 'সকল ইউজার অ্যাকাউন্ট' : 'All Users'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn
              ? 'স্টাফ, অভিভাবক ও শিক্ষার্থীদের লগইন অ্যাকাউন্ট দেখুন, সম্পাদনা করুন, স্থগিত করুন অথবা পাসওয়ার্ড রিসেট করুন।'
              : 'View, create, edit, suspend, and reset passwords for all Staff, Parent, and Student accounts.'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/${locale}/portal/admin/role-assignments`}
            className="inline-flex items-center gap-1.5 rounded-xl border surface px-4 py-2.5 text-xs font-bold hover:border-brand-500 transition"
          >
            <Shield className="h-4 w-4 text-brand-600" />
            {isBn ? 'রোল ও স্কোপ অ্যাসাইনমেন্ট' : 'Role Assignments'}
          </Link>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700 transition"
          >
            <Plus className="h-4 w-4" />
            {isBn ? 'নতুন ইউজার তৈরি' : 'Create User'}
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: isBn ? 'মোট ইউজার' : 'Total Shown', val: counts.total, cls: 'text-slate-900 dark:text-white' },
          { label: isBn ? 'স্টাফ' : 'Staff', val: counts.staff, cls: 'text-brand-700 dark:text-brand-300' },
          { label: isBn ? 'অভিভাবক' : 'Parents', val: counts.parent, cls: 'text-sky-700 dark:text-sky-300' },
          { label: isBn ? 'শিক্ষার্থী' : 'Students', val: counts.student, cls: 'text-amber-700 dark:text-amber-300' },
          { label: isBn ? 'স্থগিত' : 'Inactive', val: counts.inactive, cls: 'text-rose-600 dark:text-rose-400' },
        ].map((k) => (
          <div key={k.label} className="rounded-2xl border surface p-4 shadow-card">
            <div className="text-[11px] font-bold uppercase tracking-wider text-muted">{k.label}</div>
            <div className={`mt-1 text-2xl font-extrabold ${k.cls}`}>{k.val}</div>
          </div>
        ))}
      </div>

      {banner && (
        <div
          className={`flex items-center justify-between gap-2 rounded-2xl border p-3.5 text-xs font-semibold ${
            banner.type === 'ok'
              ? 'border-brand-300 bg-brand-50 text-brand-800 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-200'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          <span className="flex items-center gap-2">
            {banner.type === 'ok' && <CheckCircle2 className="h-4 w-4" />}
            {banner.text}
          </span>
          <button type="button" onClick={() => setBanner(null)}><X className="h-4 w-4" /></button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid gap-3 rounded-2xl border surface p-4 sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isBn ? 'নাম, ইমেইল বা ফোন দিয়ে খুঁজুন...' : 'Search by name, email, or phone...'}
            className="w-full rounded-xl border surface py-2.5 pl-9 pr-3 text-sm outline-none focus:border-brand-500"
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:col-span-2 sm:grid-cols-3">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="rounded-xl border surface px-3 py-2 text-xs font-bold outline-none focus:border-brand-500"
          >
            <option value="ALL">{isBn ? 'সব ধরন' : 'All Types'}</option>
            <option value="STAFF">{isBn ? 'স্টাফ' : 'Staff'}</option>
            <option value="PARENT">{isBn ? 'অভিভাবক' : 'Parent'}</option>
            <option value="STUDENT">{isBn ? 'শিক্ষার্থী' : 'Student'}</option>
          </select>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="rounded-xl border surface px-3 py-2 text-xs font-bold outline-none focus:border-brand-500"
          >
            <option value="">{isBn ? 'সব রোল' : 'All Roles'}</option>
            {roles.map((r) => (
              <option key={r.code} value={r.code}>
                {isBn ? r.nameBn : r.nameEn}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="col-span-2 rounded-xl border surface px-3 py-2 text-xs font-bold outline-none focus:border-brand-500 sm:col-span-1"
          >
            <option value="all">{isBn ? 'সব স্ট্যাটাস' : 'All Status'}</option>
            <option value="active">{isBn ? 'সক্রিয়' : 'Active'}</option>
            <option value="inactive">{isBn ? 'স্থগিত' : 'Inactive'}</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border surface shadow-card">
        <table className="w-full text-left text-sm">
          <thead className="surface-muted text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">{isBn ? 'ইউজার' : 'User'}</th>
              <th className="px-4 py-3">{isBn ? 'যোগাযোগ' : 'Contact'}</th>
              <th className="px-4 py-3">{isBn ? 'রোলসমূহ' : 'Roles'}</th>
              <th className="px-4 py-3">{isBn ? 'স্ট্যাটাস' : 'Status'}</th>
              <th className="px-4 py-3 text-right">{isBn ? 'অ্যাকশন' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y dark:divide-slate-800">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-xs text-muted">
                  <Loader2 className="mx-auto h-5 w-5 animate-spin text-brand-600" />
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-xs text-muted">
                  {isBn ? 'কোনো ইউজার পাওয়া যায়নি।' : 'No users matched your filter.'}
                </td>
              </tr>
            ) : (
              users.map((u) => {
                const locked = isTargetSuperAdmin(u) && !isSuperAdmin;
                const isSelf = me?.user.id === u.id;
                return (
                  <tr key={u.id} className="hover:bg-brand-50/30 dark:hover:bg-brand-950/20">
                    <td className="px-4 py-3.5">
                      <div className="font-bold">{u.fullName}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${ACCOUNT_BADGE[u.accountType]}`}>
                          {u.accountType}
                        </span>
                        <span className="text-[11px] uppercase text-muted">{u.preferredLocale}</span>
                        {isSelf && (
                          <span className="rounded-full bg-gold-400/20 px-2 py-0.5 text-[10px] font-bold text-gold-700 dark:text-gold-300">
                            {isBn ? 'আপনি' : 'You'}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs">
                      <div className="font-medium">{u.email || '—'}</div>
                      <div className="font-mono text-muted">{u.phone || '—'}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {u.userRoles.map((ur) => (
                          <span
                            key={ur.role.id}
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              ur.role.code === 'SUPER_ADMIN'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : 'surface-muted'
                            }`}
                          >
                            {isBn ? ur.role.nameBn : ur.role.nameEn}
                            {ur.isDefault && u.userRoles.length > 1 ? ' ★' : ''}
                          </span>
                        ))}
                      </div>
                      {(u._count.userScopes > 0 || u._count.permissionOverrides > 0) && (
                        <div className="mt-1 text-[10px] text-muted">
                          {u._count.userScopes > 0 && `${u._count.userScopes} scope(s)`}
                          {u._count.userScopes > 0 && u._count.permissionOverrides > 0 && ' · '}
                          {u._count.permissionOverrides > 0 && `${u._count.permissionOverrides} override(s)`}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                          u.isActive
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        }`}
                      >
                        {u.isActive ? (isBn ? 'সক্রিয়' : 'ACTIVE') : (isBn ? 'স্থগিত' : 'INACTIVE')}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Link
                          href={`/${locale}/portal/admin/role-assignments?userId=${u.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border surface px-2.5 py-1.5 text-[11px] font-bold text-brand-700 hover:border-brand-500 dark:text-brand-300"
                          title={isBn ? 'রোল, স্কোপ ও ওভাররাইড' : 'Manage roles, scopes & overrides'}
                        >
                          <Shield className="h-3 w-3" /> {isBn ? 'রোল' : 'Roles'}
                        </Link>
                        {!locked && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEdit(u)}
                              className="inline-flex items-center gap-1 rounded-lg border surface px-2.5 py-1.5 text-[11px] font-bold hover:border-brand-500"
                            >
                              <Pencil className="h-3 w-3" /> {isBn ? 'এডিট' : 'Edit'}
                            </button>
                            <button
                              type="button"
                              onClick={() => openReset(u)}
                              className="inline-flex items-center gap-1 rounded-lg border surface px-2.5 py-1.5 text-[11px] font-bold hover:border-amber-500"
                              title={isBn ? 'পাসওয়ার্ড রিসেট' : 'Reset password'}
                            >
                              <KeyRound className="h-3 w-3" />
                            </button>
                            {!isSelf && (
                              <button
                                type="button"
                                onClick={() => toggleStatus(u)}
                                className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold ${
                                  u.isActive
                                    ? 'border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:hover:bg-rose-950/30'
                                    : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900 dark:hover:bg-emerald-950/30'
                                }`}
                                title={u.isActive ? (isBn ? 'স্থগিত করুন' : 'Suspend') : (isBn ? 'সক্রিয় করুন' : 'Activate')}
                              >
                                <Power className="h-3 w-3" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Create User Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={submitCreate}
            autoComplete="off"
            className="max-h-[92vh] w-full max-w-lg space-y-4 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">{isBn ? 'নতুন ইউজার তৈরি করুন' : 'Create User Account'}</h2>
              <button type="button" onClick={() => setCreateOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            {createErr && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {createErr}
              </div>
            )}
            <div>
              <label className={labelCls}>{isBn ? 'পূর্ণ নাম *' : 'Full Name *'}</label>
              <input
                required
                name="new-user-fullname"
                placeholder={isBn ? 'যেমন: মো. রাশেদুল ইসলাম' : 'e.g. Md. Rashedul Islam'}
                value={createForm.fullName}
                onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>{isBn ? 'অ্যাকাউন্টের ধরন *' : 'Account Type *'}</label>
                <select
                  value={createForm.accountType}
                  onChange={(e) => setCreateForm({ ...createForm, accountType: e.target.value as any })}
                  className={inputCls}
                >
                  <option value="STAFF">STAFF</option>
                  <option value="PARENT">PARENT</option>
                  <option value="STUDENT">STUDENT</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>{isBn ? 'পছন্দের ভাষা' : 'Preferred Language'}</label>
                <select
                  value={createForm.preferredLocale}
                  onChange={(e) => setCreateForm({ ...createForm, preferredLocale: e.target.value as any })}
                  className={inputCls}
                >
                  <option value="en">English</option>
                  <option value="bn">বাংলা</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>{isBn ? 'ইমেইল (ইমেইল অথবা ফোন)' : 'Email (or Phone)'}</label>
                <input
                  type="email"
                  name="new-user-email"
                  autoComplete="off"
                  placeholder="name@ais.edu.bd"
                  value={createForm.email}
                  onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>{isBn ? 'মোবাইল নম্বর (013–019)' : 'Mobile (013–019)'}</label>
                <input
                  name="new-user-phone"
                  autoComplete="off"
                  placeholder="017XXXXXXXX"
                  value={createForm.phone}
                  onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                  className={inputCls}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>{isBn ? 'প্রাথমিক পাসওয়ার্ড *' : 'Initial Password *'}</label>
              <input
                type="password"
                required
                minLength={6}
                name="new-user-password"
                autoComplete="new-password"
                placeholder="Minimum 6 characters"
                value={createForm.password}
                onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>{isBn ? 'রোল নির্বাচন করুন (একাধিক সম্ভব) *' : 'Assign Roles (multi-select) *'}</label>
              <div className="grid max-h-48 grid-cols-1 gap-1.5 overflow-y-auto rounded-xl border surface-muted p-2.5 sm:grid-cols-2">
                {roles
                  .filter((r) => isSuperAdmin || r.code !== 'SUPER_ADMIN')
                  .map((r) => {
                    const checked = createForm.roleCodes.includes(r.code);
                    return (
                      <label
                        key={r.code}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-semibold transition ${
                          checked ? 'border-brand-500 bg-brand-50 dark:bg-brand-950/50' : 'surface'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleCreateRole(r.code)}
                          className="accent-brand-600"
                        />
                        <span className="truncate">{isBn ? r.nameBn : r.nameEn}</span>
                      </label>
                    );
                  })}
              </div>
            </div>
            {createForm.roleCodes.length > 1 && (
              <div>
                <label className={labelCls}>{isBn ? 'ডিফল্ট রোল (লগইনে যা খুলবে)' : 'Default Role on Login'}</label>
                <select
                  value={createForm.defaultRoleCode}
                  onChange={(e) => setCreateForm({ ...createForm, defaultRoleCode: e.target.value })}
                  className={inputCls}
                >
                  {createForm.roleCodes.map((code) => {
                    const r = roles.find((x) => x.code === code);
                    return <option key={code} value={code}>{r ? (isBn ? r.nameBn : r.nameEn) : code}</option>;
                  })}
                </select>
              </div>
            )}
            <button
              type="submit"
              disabled={creating}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              {isBn ? 'ইউজার তৈরি করুন' : 'Create User'}
            </button>
          </form>
        </div>
      )}

      {/* Edit User Modal */}
      {editTarget && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={submitEdit}
            className="max-h-[92vh] w-full max-w-md space-y-4 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">{isBn ? 'ইউজার তথ্য সম্পাদনা' : 'Edit User Profile'}</h2>
              <button type="button" onClick={() => setEditTarget(null)}><X className="h-5 w-5" /></button>
            </div>
            {editErr && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {editErr}
              </div>
            )}
            <div>
              <label className={labelCls}>{isBn ? 'পূর্ণ নাম *' : 'Full Name *'}</label>
              <input
                required
                value={editForm.fullName}
                onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>{isBn ? 'অ্যাকাউন্টের ধরন' : 'Account Type'}</label>
                <select
                  value={editForm.accountType}
                  onChange={(e) => setEditForm({ ...editForm, accountType: e.target.value as any })}
                  className={inputCls}
                >
                  <option value="STAFF">STAFF</option>
                  <option value="PARENT">PARENT</option>
                  <option value="STUDENT">STUDENT</option>
                </select>
              </div>
              <div>
                <label className={labelCls}>{isBn ? 'ভাষা' : 'Language'}</label>
                <select
                  value={editForm.preferredLocale}
                  onChange={(e) => setEditForm({ ...editForm, preferredLocale: e.target.value as any })}
                  className={inputCls}
                >
                  <option value="en">English</option>
                  <option value="bn">বাংলা</option>
                </select>
              </div>
            </div>
            <div>
              <label className={labelCls}>{isBn ? 'ইমেইল' : 'Email'}</label>
              <input
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>{isBn ? 'মোবাইল নম্বর' : 'Mobile Number'}</label>
              <input
                placeholder="017XXXXXXXX"
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                className={inputCls}
              />
            </div>
            <button
              type="submit"
              disabled={editing}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {editing && <Loader2 className="h-4 w-4 animate-spin" />}
              {isBn ? 'পরিবর্তন সেভ করুন' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <form
            onSubmit={submitReset}
            autoComplete="off"
            className="max-h-[92vh] w-full max-w-md space-y-4 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">{isBn ? 'পাসওয়ার্ড রিসেট করুন' : 'Reset Password'}</h2>
              <button type="button" onClick={() => setResetTarget(null)}><X className="h-5 w-5" /></button>
            </div>
            <p className="text-xs text-muted">
              {isBn
                ? `${resetTarget.fullName}-এর জন্য নতুন পাসওয়ার্ড সেট করলে পুরনো সব লগইন সেশন বাতিল হবে।`
                : `Setting a new password for ${resetTarget.fullName} will immediately sign out all active sessions.`}
            </p>
            {resetErr && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                {resetErr}
              </div>
            )}
            <div>
              <label className={labelCls}>{isBn ? 'নতুন পাসওয়ার্ড *' : 'New Password *'}</label>
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>{isBn ? 'পাসওয়ার্ড নিশ্চিত করুন *' : 'Confirm Password *'}</label>
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputCls}
              />
            </div>
            <button
              type="submit"
              disabled={resetting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 py-3 text-sm font-bold text-white hover:bg-amber-700 disabled:opacity-60"
            >
              {resetting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isBn ? 'পাসওয়ার্ড আপডেট করুন' : 'Update Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
