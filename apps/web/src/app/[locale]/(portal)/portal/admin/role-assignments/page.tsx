'use client';

import { Suspense, useCallback, useEffect, useMemo, useState, use } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  CheckCircle2,
  Loader2,
  Lock,
  Plus,
  Save,
  Search,
  Shield,
  SlidersHorizontal,
  Trash2,
  Users,
} from 'lucide-react';
import { PERMISSIONS, SCOPE_TYPES, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface RoleOpt {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
}

interface PermOpt {
  id: string;
  code: string;
  module: string;
  description: string | null;
}

interface ScopeOptions {
  campuses: Array<{ id: string; nameEn: string; nameBn: string }>;
  versions: Array<{ id: string; code: string; nameEn: string; nameBn: string }>;
  shifts: Array<{ id: string; code: string; nameEn: string; nameBn: string }>;
  sections: Array<{
    id: string;
    name: string;
    classLevel: { nameEn: string; nameBn: string };
    version: { code: string };
  }>;
  subjects: Array<{ id: string; code: string; nameEn: string; nameBn: string }>;
}

interface UserSummary {
  id: string;
  fullName: string;
  accountType: string;
  email: string | null;
  phone: string | null;
  isActive: boolean;
  userRoles: Array<{ isDefault: boolean; role: RoleOpt }>;
  _count: { userScopes: number; permissionOverrides: number };
}

interface UserDetail {
  id: string;
  fullName: string;
  accountType: string;
  email: string | null;
  phone: string | null;
  isActive: boolean;
  userRoles: Array<{ roleId: string; isDefault: boolean; role: RoleOpt }>;
  userScopes: Array<{ id: string; roleId: string; scopeType: string; scopeRefId: string | null; role: RoleOpt }>;
  permissionOverrides: Array<{
    id: string;
    effect: 'ALLOW' | 'DENY';
    reason: string | null;
    expiresAt: string | null;
    permission: PermOpt;
  }>;
}

const SCOPE_TYPE_LIST = Object.values(SCOPE_TYPES);

function RoleAssignmentsInner({ locale }: { locale: Locale }) {
  const isBn = locale === 'bn';
  const searchParams = useSearchParams();
  const initialUserId = searchParams.get('userId') || '';

  const { me, hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.RBAC_USER_MANAGE);
  const isSuperAdmin = me?.activeRole.code === 'SUPER_ADMIN';

  const [users, setUsers] = useState<UserSummary[]>([]);
  const [roles, setRoles] = useState<RoleOpt[]>([]);
  const [permissions, setPermissions] = useState<PermOpt[]>([]);
  const [scopeOptions, setScopeOptions] = useState<ScopeOptions>({
    campuses: [],
    versions: [],
    shifts: [],
    sections: [],
    subjects: [],
  });
  const [search, setSearch] = useState('');
  const [selectedUserId, setSelectedUserId] = useState(initialUserId);
  const [detail, setDetail] = useState<UserDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [tab, setTab] = useState<'roles' | 'scopes' | 'overrides'>('roles');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  // Editable state for each tab
  const [assignedRoleCodes, setAssignedRoleCodes] = useState<string[]>([]);
  const [defaultRoleCode, setDefaultRoleCode] = useState('');
  const [scopeRoleId, setScopeRoleId] = useState('');
  const [scopeDraft, setScopeDraft] = useState<Array<{ scopeType: string; scopeRefId: string }>>([]);
  const [overrideDraft, setOverrideDraft] = useState<
    Array<{ permissionCode: string; effect: 'ALLOW' | 'DENY'; reason: string; expiresAt: string }>
  >([]);

  const loadDirectory = useCallback(async () => {
    const [u, r, p, s] = await Promise.all([
      apiFetch<UserSummary[]>('/rbac/users'),
      apiFetch<RoleOpt[]>('/rbac/roles'),
      apiFetch<PermOpt[]>('/rbac/permissions'),
      apiFetch<ScopeOptions>('/rbac/scope-options'),
    ]);
    setUsers(u);
    setRoles(r);
    setPermissions(p);
    setScopeOptions(s);
    if (!selectedUserId && u.length > 0) {
      setSelectedUserId(initialUserId && u.some((x) => x.id === initialUserId) ? initialUserId : u[0].id);
    }
  }, [initialUserId, selectedUserId]);

  useEffect(() => {
    if (!canManage) return;
    loadDirectory().catch((err) =>
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to load RBAC directory' }),
    );
  }, [canManage, loadDirectory]);

  const hydrateDetail = useCallback((d: UserDetail) => {
    setDetail(d);
    const codes = d.userRoles.map((ur) => ur.role.code);
    setAssignedRoleCodes(codes);
    const def = d.userRoles.find((ur) => ur.isDefault)?.role.code || codes[0] || '';
    setDefaultRoleCode(def);
    const firstRoleId = d.userRoles[0]?.roleId || '';
    setScopeRoleId(firstRoleId);
    setScopeDraft(
      d.userScopes
        .filter((s) => s.roleId === firstRoleId)
        .map((s) => ({ scopeType: s.scopeType, scopeRefId: s.scopeRefId ?? '' })),
    );
    setOverrideDraft(
      d.permissionOverrides.map((o) => ({
        permissionCode: o.permission.code,
        effect: o.effect,
        reason: o.reason ?? '',
        expiresAt: o.expiresAt ? o.expiresAt.slice(0, 10) : '',
      })),
    );
  }, []);

  useEffect(() => {
    if (!canManage || !selectedUserId) return;
    setLoadingDetail(true);
    setNotice(null);
    apiFetch<UserDetail>(`/rbac/users/${selectedUserId}`)
      .then(hydrateDetail)
      .catch((err) => setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to load user' }))
      .finally(() => setLoadingDetail(false));
  }, [canManage, selectedUserId, hydrateDetail]);

  const handleScopeRoleChange = (nextRoleId: string) => {
    setScopeRoleId(nextRoleId);
    if (!detail) return;
    setScopeDraft(
      detail.userScopes
        .filter((s) => s.roleId === nextRoleId)
        .map((s) => ({ scopeType: s.scopeType, scopeRefId: s.scopeRefId ?? '' })),
    );
  };

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.fullName.toLowerCase().includes(q) ||
        (u.email ?? '').toLowerCase().includes(q) ||
        (u.phone ?? '').includes(q),
    );
  }, [users, search]);

  const targetIsSuperAdmin = detail?.userRoles.some((ur) => ur.role.code === 'SUPER_ADMIN') ?? false;
  const isSelf = me?.user.id === detail?.id;

  const toggleRole = (code: string) => {
    setAssignedRoleCodes((prev) => {
      const exists = prev.includes(code);
      if (exists && prev.length === 1) return prev; // always keep >= 1
      const next = exists ? prev.filter((c) => c !== code) : [...prev, code];
      if (!next.includes(defaultRoleCode)) setDefaultRoleCode(next[0] || '');
      return next;
    });
  };

  const saveRoles = async () => {
    if (!detail) return;
    setSaving(true);
    setNotice(null);
    try {
      const updated = await apiFetch<UserDetail>(`/rbac/users/${detail.id}/roles`, {
        method: 'PUT',
        body: JSON.stringify({ roleCodes: assignedRoleCodes, defaultRoleCode }),
      });
      hydrateDetail(updated);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === updated.id
            ? { ...u, userRoles: updated.userRoles.map((ur) => ({ isDefault: ur.isDefault, role: ur.role })) }
            : u,
        ),
      );
      setNotice({ type: 'ok', text: isBn ? 'রোল অ্যাসাইনমেন্ট সেভ হয়েছে!' : 'Roles updated successfully!' });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to update roles' });
    } finally {
      setSaving(false);
    }
  };

  const saveScopes = async () => {
    if (!detail || !scopeRoleId) return;
    setSaving(true);
    setNotice(null);
    try {
      const updated = await apiFetch<UserDetail>(`/rbac/users/${detail.id}/scopes`, {
        method: 'PUT',
        body: JSON.stringify({
          roleId: scopeRoleId,
          scopes: scopeDraft.map((s) => ({ scopeType: s.scopeType, scopeRefId: s.scopeRefId || null })),
        }),
      });
      hydrateDetail(updated);
      setScopeRoleId(scopeRoleId);
      setScopeDraft(
        updated.userScopes
          .filter((s) => s.roleId === scopeRoleId)
          .map((s) => ({ scopeType: s.scopeType, scopeRefId: s.scopeRefId ?? '' })),
      );
      setUsers((prev) =>
        prev.map((u) =>
          u.id === updated.id
            ? { ...u, _count: { ...u._count, userScopes: updated.userScopes.length } }
            : u,
        ),
      );
      setNotice({ type: 'ok', text: isBn ? 'স্কোপ অ্যাসাইনমেন্ট সেভ হয়েছে!' : 'Access scopes saved successfully!' });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to save scopes' });
    } finally {
      setSaving(false);
    }
  };

  const saveOverrides = async () => {
    if (!detail) return;
    for (const o of overrideDraft) {
      if (!o.reason.trim() || o.reason.trim().length < 2) {
        setNotice({
          type: 'err',
          text: isBn ? 'প্রতিটি ওভাররাইডের জন্য একটি সংক্ষিপ্ত কারণ লিখুন।' : 'Please provide a short reason for every override.',
        });
        return;
      }
    }
    setSaving(true);
    setNotice(null);
    try {
      const updated = await apiFetch<UserDetail>(`/rbac/users/${detail.id}/overrides`, {
        method: 'PUT',
        body: JSON.stringify({
          overrides: overrideDraft.map((o) => ({
            permissionCode: o.permissionCode,
            effect: o.effect,
            reason: o.reason.trim(),
            expiresAt: o.expiresAt ? new Date(`${o.expiresAt}T23:59:59.000Z`).toISOString() : null,
          })),
        }),
      });
      hydrateDetail(updated);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === updated.id
            ? { ...u, _count: { ...u._count, permissionOverrides: updated.permissionOverrides.length } }
            : u,
        ),
      );
      setNotice({ type: 'ok', text: isBn ? 'পারমিশন ওভাররাইড সেভ হয়েছে!' : 'Permission overrides saved!' });
    } catch (err) {
      setNotice({ type: 'err', text: err instanceof Error ? err.message : 'Failed to save overrides' });
    } finally {
      setSaving(false);
    }
  };

  const renderScopeTargetSelect = (idx: number, scopeType: string, scopeRefId: string) => {
    const onChange = (val: string) =>
      setScopeDraft((p) => p.map((s, i) => (i === idx ? { ...s, scopeRefId: val } : s)));

    if (scopeType === 'CAMPUS') {
      return (
        <select value={scopeRefId} onChange={(e) => onChange(e.target.value)} className="rounded-xl border surface px-3 py-2 text-xs">
          <option value="">{isBn ? 'ক্যাম্পাস বেছে নিন' : 'Select Campus'}</option>
          {scopeOptions.campuses.map((c) => <option key={c.id} value={c.id}>{isBn ? c.nameBn : c.nameEn}</option>)}
        </select>
      );
    }
    if (scopeType === 'VERSION') {
      return (
        <select value={scopeRefId} onChange={(e) => onChange(e.target.value)} className="rounded-xl border surface px-3 py-2 text-xs">
          <option value="">{isBn ? 'ভার্সন বেছে নিন' : 'Select Version'}</option>
          {scopeOptions.versions.map((v) => <option key={v.id} value={v.id}>{isBn ? v.nameBn : v.nameEn}</option>)}
        </select>
      );
    }
    if (scopeType === 'SHIFT') {
      return (
        <select value={scopeRefId} onChange={(e) => onChange(e.target.value)} className="rounded-xl border surface px-3 py-2 text-xs">
          <option value="">{isBn ? 'শিফট বেছে নিন' : 'Select Shift'}</option>
          {scopeOptions.shifts.map((s) => <option key={s.id} value={s.id}>{isBn ? s.nameBn : s.nameEn}</option>)}
        </select>
      );
    }
    if (scopeType === 'ASSIGNED_SECTIONS') {
      return (
        <select value={scopeRefId} onChange={(e) => onChange(e.target.value)} className="rounded-xl border surface px-3 py-2 text-xs">
          <option value="">{isBn ? 'সব অ্যাসাইনড সেকশন' : 'All Assigned Sections (or pick one)'}</option>
          {scopeOptions.sections.map((s) => (
            <option key={s.id} value={s.id}>
              {isBn ? s.classLevel.nameBn : s.classLevel.nameEn} - {s.name} ({s.version.code})
            </option>
          ))}
        </select>
      );
    }
    if (scopeType === 'ASSIGNED_SUBJECTS') {
      return (
        <select value={scopeRefId} onChange={(e) => onChange(e.target.value)} className="rounded-xl border surface px-3 py-2 text-xs">
          <option value="">{isBn ? 'সব অ্যাসাইনড বিষয়' : 'All Assigned Subjects (or pick one)'}</option>
          {scopeOptions.subjects.map((s) => <option key={s.id} value={s.id}>{s.code} — {isBn ? s.nameBn : s.nameEn}</option>)}
        </select>
      );
    }
    return (
      <div className="rounded-xl border surface-muted px-3 py-2 text-xs text-muted">
        {isBn ? 'অতিরিক্ত রেফারেন্স প্রয়োজন নেই' : 'No specific target required'}
      </div>
    );
  };

  if (!canManage) {
    return (
      <div className="rounded-2xl border surface p-8 text-center text-sm text-muted">
        {isBn ? 'এই পাতাটি দেখার অনুমতি আপনার নেই।' : 'You do not have permission to assign user roles.'}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Shield className="h-6 w-6 text-brand-600" />
            {isBn ? 'ইউজার ও রোল অ্যাসাইনমেন্ট' : 'Users & Role Assignment'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn
              ? 'যেকোনো ইউজারকে একাধিক রোল, ডিফল্ট রোল, ভার্সন/শিফট/সেকশন স্কোপ ও ব্যক্তিগত ALLOW/DENY ওভাররাইড দিন।'
              : 'Assign multiple roles, default login role, access scopes, and per-user ALLOW/DENY permission overrides.'}
          </p>
        </div>
        <Link
          href={`/${locale}/portal/admin/users`}
          className="inline-flex items-center gap-1.5 rounded-xl border surface px-4 py-2.5 text-xs font-bold hover:border-brand-500 transition"
        >
          <Users className="h-4 w-4 text-brand-600" />
          {isBn ? 'সকল ইউজার তালিকা' : 'All Users Directory'}
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: User picker */}
        <div className="space-y-3 lg:col-span-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isBn ? 'ইউজার খুঁজুন...' : 'Search user...'}
              className="w-full rounded-xl border surface py-2.5 pl-9 pr-3 text-xs outline-none focus:border-brand-500"
            />
          </div>
          <div className="max-h-[68vh] space-y-2 overflow-y-auto pr-1">
            {filteredUsers.map((u) => {
              const active = u.id === selectedUserId;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => setSelectedUserId(u.id)}
                  className={`w-full rounded-2xl border p-3.5 text-left transition ${
                    active
                      ? 'border-brand-500 bg-brand-50 shadow-sm dark:bg-brand-950/40'
                      : 'surface hover:border-brand-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-extrabold">{u.fullName}</span>
                    {!u.isActive && (
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[9px] font-extrabold text-rose-700">
                        OFF
                      </span>
                    )}
                  </div>
                  <div className="truncate text-[11px] text-muted">{u.email || u.phone || u.accountType}</div>
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {u.userRoles.map((ur) => (
                      <span key={ur.role.id} className="rounded-full surface-muted px-2 py-0.5 text-[10px] font-bold">
                        {isBn ? ur.role.nameBn : ur.role.nameEn}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Role / Scope / Override panel */}
        <div className="space-y-4 lg:col-span-8">
          {loadingDetail || !detail ? (
            <div className="flex h-64 items-center justify-center rounded-2xl border surface">
              <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
            </div>
          ) : (
            <div className="rounded-3xl border surface p-6 shadow-card">
              <div className="flex flex-col justify-between gap-3 border-b pb-4 sm:flex-row sm:items-center dark:border-slate-800">
                <div>
                  <h2 className="text-lg font-extrabold">{detail.fullName}</h2>
                  <div className="text-xs text-muted">
                    {detail.accountType} · {detail.email || detail.phone}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 rounded-xl border surface-muted p-1">
                  {([
                    { key: 'roles', label: isBn ? 'রোলসমূহ' : 'Roles' },
                    { key: 'scopes', label: isBn ? 'স্কোপ' : 'Scopes' },
                    { key: 'overrides', label: isBn ? 'ওভাররাইড' : 'Overrides' },
                  ] as const).map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => { setTab(t.key); setNotice(null); }}
                      className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                        tab === t.key ? 'bg-brand-600 text-white shadow-sm' : 'text-muted hover:text-brand-700'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {notice && (
                <div
                  className={`mt-4 flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold ${
                    notice.type === 'ok'
                      ? 'border-brand-300 bg-brand-50 text-brand-800 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-200'
                      : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300'
                  }`}
                >
                  {notice.type === 'ok' && <CheckCircle2 className="h-4 w-4" />}
                  {notice.text}
                </div>
              )}

              {/* TAB 1: ROLES */}
              {tab === 'roles' && (
                <div className="mt-5 space-y-5">
                  <div className="grid gap-2 sm:grid-cols-2">
                    {roles.map((r) => {
                      const checked = assignedRoleCodes.includes(r.code);
                      const lockSuper =
                        r.code === 'SUPER_ADMIN' && (!isSuperAdmin || (isSelf && checked));
                      return (
                        <label
                          key={r.id}
                          className={`flex items-center justify-between gap-2 rounded-2xl border p-3 text-xs font-bold transition ${
                            checked
                              ? 'border-brand-500 bg-brand-50/70 dark:bg-brand-950/40'
                              : 'surface hover:border-brand-300'
                          } ${lockSuper ? 'opacity-60' : 'cursor-pointer'}`}
                        >
                          <span className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={lockSuper}
                              onChange={() => toggleRole(r.code)}
                              className="h-4 w-4 accent-brand-600"
                            />
                            <span>
                              {isBn ? r.nameBn : r.nameEn}
                              <span className="block font-mono text-[10px] font-normal text-muted">{r.code}</span>
                            </span>
                          </span>
                          {lockSuper && <Lock className="h-3.5 w-3.5 text-amber-600" />}
                        </label>
                      );
                    })}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold">
                      {isBn ? 'ডিফল্ট রোল (লগইনে প্রথমে খুলবে)' : 'Default Role (opens first on login)'}
                    </label>
                    <select
                      value={defaultRoleCode}
                      onChange={(e) => setDefaultRoleCode(e.target.value)}
                      className="w-full max-w-xs rounded-xl border surface px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-brand-500"
                    >
                      {assignedRoleCodes.map((code) => {
                        const r = roles.find((x) => x.code === code);
                        return <option key={code} value={code}>{r ? (isBn ? r.nameBn : r.nameEn) : code}</option>;
                      })}
                    </select>
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={saveRoles}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {isBn ? 'রোল সেভ করুন' : 'Save Role Assignment'}
                  </button>
                </div>
              )}

              {/* TAB 2: SCOPES */}
              {tab === 'scopes' && (
                <div className="mt-5 space-y-4">
                  <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold">
                        {isBn ? 'কোন রোলের স্কোপ সম্পাদনা করবেন?' : 'Configure Scopes for Role'}
                      </label>
                      <select
                        value={scopeRoleId}
                        onChange={(e) => handleScopeRoleChange(e.target.value)}
                        className="rounded-xl border surface px-3.5 py-2 text-xs font-bold"
                      >
                        {detail.userRoles.map((ur) => (
                          <option key={ur.roleId} value={ur.roleId}>
                            {isBn ? ur.role.nameBn : ur.role.nameEn} ({ur.role.code})
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => setScopeDraft((p) => [...p, { scopeType: 'VERSION', scopeRefId: '' }])}
                      className="inline-flex items-center gap-1 rounded-xl border surface px-3 py-2 text-xs font-bold hover:border-brand-500"
                    >
                      <Plus className="h-3.5 w-3.5" /> {isBn ? 'স্কোপ যোগ করুন' : 'Add Scope'}
                    </button>
                  </div>

                  {scopeDraft.length === 0 ? (
                    <div className="rounded-2xl border border-dashed surface-muted p-6 text-center text-xs text-muted">
                      <SlidersHorizontal className="mx-auto mb-2 h-5 w-5" />
                      {isBn ? 'কোনো আলাদা স্কোপ সেট করা নেই (রোলের ডিফল্ট নিয়ম প্রযোজ্য)।' : 'No explicit scopes configured for this role.'}
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {scopeDraft.map((s, idx) => (
                        <div key={idx} className="grid gap-2 rounded-2xl border surface-muted p-3 sm:grid-cols-12 sm:items-center">
                          <div className="sm:col-span-4">
                            <select
                              value={s.scopeType}
                              onChange={(e) =>
                                setScopeDraft((p) =>
                                  p.map((x, i) => (i === idx ? { scopeType: e.target.value, scopeRefId: '' } : x)),
                                )
                              }
                              className="w-full rounded-xl border surface px-3 py-2 text-xs font-bold"
                            >
                              {SCOPE_TYPE_LIST.map((st) => <option key={st} value={st}>{st}</option>)}
                            </select>
                          </div>
                          <div className="sm:col-span-7">
                            {renderScopeTargetSelect(idx, s.scopeType, s.scopeRefId)}
                          </div>
                          <div className="text-right sm:col-span-1">
                            <button
                              type="button"
                              onClick={() => setScopeDraft((p) => p.filter((_, i) => i !== idx))}
                              className="rounded-lg p-2 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={saving || (targetIsSuperAdmin && !isSuperAdmin)}
                    onClick={saveScopes}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                  >
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                    {isBn ? 'স্কোপ সেভ করুন' : 'Save Scopes'}
                  </button>
                </div>
              )}

              {/* TAB 3: OVERRIDES */}
              {tab === 'overrides' && (
                <div className="mt-5 space-y-4">
                  {targetIsSuperAdmin ? (
                    <div className="flex items-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs font-bold text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
                      <Lock className="h-4 w-4 shrink-0" />
                      {isBn
                        ? 'SUPER_ADMIN / Owner-এর পারমিশন স্থায়ীভাবে লক করা — কোনো ওভাররাইড অনুমোদিত নয়।'
                        : 'SUPER_ADMIN / Owner permissions are permanently locked. Overrides cannot be applied.'}
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs text-muted">
                          {isBn
                            ? 'রোলের বাইরে নির্দিষ্ট ইউজারের জন্য কোনো পারমিশন চালু (ALLOW) বা বন্ধ (DENY) করুন।'
                            : 'Explicitly grant (ALLOW) or revoke (DENY) individual permissions for this user.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            const unused = permissions.find(
                              (p) => !overrideDraft.some((o) => o.permissionCode === p.code),
                            );
                            if (!unused) return;
                            setOverrideDraft((prev) => [
                              ...prev,
                              { permissionCode: unused.code, effect: 'ALLOW', reason: '', expiresAt: '' },
                            ]);
                          }}
                          className="inline-flex shrink-0 items-center gap-1 rounded-xl border surface px-3 py-2 text-xs font-bold hover:border-brand-500"
                        >
                          <Plus className="h-3.5 w-3.5" /> {isBn ? 'ওভাররাইড যোগ করুন' : 'Add Override'}
                        </button>
                      </div>

                      {overrideDraft.length === 0 ? (
                        <div className="rounded-2xl border border-dashed surface-muted p-6 text-center text-xs text-muted">
                          {isBn ? 'কোনো পারমিশন ওভাররাইড নেই।' : 'No per-user permission overrides configured.'}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {overrideDraft.map((ov, idx) => (
                            <div key={idx} className="grid gap-2 rounded-2xl border surface-muted p-3 sm:grid-cols-12">
                              <select
                                value={ov.permissionCode}
                                onChange={(e) =>
                                  setOverrideDraft((p) =>
                                    p.map((x, i) => (i === idx ? { ...x, permissionCode: e.target.value } : x)),
                                  )
                                }
                                className="rounded-xl border surface px-2.5 py-2 font-mono text-[11px] sm:col-span-5"
                              >
                                {permissions.map((p) => (
                                  <option key={p.code} value={p.code}>
                                    {p.code}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={ov.effect}
                                onChange={(e) =>
                                  setOverrideDraft((p) =>
                                    p.map((x, i) =>
                                      i === idx ? { ...x, effect: e.target.value as 'ALLOW' | 'DENY' } : x,
                                    ),
                                  )
                                }
                                className={`rounded-xl border px-2.5 py-2 text-xs font-extrabold sm:col-span-2 ${
                                  ov.effect === 'ALLOW'
                                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
                                    : 'border-rose-300 bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                                }`}
                              >
                                <option value="ALLOW">ALLOW</option>
                                <option value="DENY">DENY</option>
                              </select>
                              <input
                                type="date"
                                value={ov.expiresAt}
                                onChange={(e) =>
                                  setOverrideDraft((p) =>
                                    p.map((x, i) => (i === idx ? { ...x, expiresAt: e.target.value } : x)),
                                  )
                                }
                                title={isBn ? 'মেয়াদোত্তীর্ণের তারিখ (ঐচ্ছিক)' : 'Expiry date (optional)'}
                                className="rounded-xl border surface px-2.5 py-2 text-xs sm:col-span-4"
                              />
                              <button
                                type="button"
                                onClick={() => setOverrideDraft((p) => p.filter((_, i) => i !== idx))}
                                className="flex items-center justify-center rounded-lg p-2 text-rose-600 hover:bg-rose-50 sm:col-span-1"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                              <input
                                required
                                placeholder={isBn ? 'কারণ লিখুন (বাধ্যতামূলক), যেমন: অস্থায়ী ভর্তি দায়িত্ব' : 'Reason (required), e.g. Temporary admission desk cover'}
                                value={ov.reason}
                                onChange={(e) =>
                                  setOverrideDraft((p) =>
                                    p.map((x, i) => (i === idx ? { ...x, reason: e.target.value } : x)),
                                  )
                                }
                                className="rounded-xl border surface px-3 py-2 text-xs sm:col-span-12"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={saving}
                        onClick={saveOverrides}
                        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60"
                      >
                        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        {isBn ? 'ওভাররাইড সেভ করুন' : 'Save Permission Overrides'}
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RoleAssignmentsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  return (
    <Suspense
      fallback={
        <div className="flex h-64 items-center justify-center rounded-2xl border surface">
          <Loader2 className="h-6 w-6 animate-spin text-brand-600" />
        </div>
      }
    >
      <RoleAssignmentsInner locale={locale} />
    </Suspense>
  );
}
