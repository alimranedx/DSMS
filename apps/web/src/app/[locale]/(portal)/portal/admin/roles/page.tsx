'use client';

import { useEffect, useMemo, useState, use } from 'react';
import { Check, Loader2, Lock, Plus, Save, Shield, X } from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface PermissionRow {
  id: string;
  code: string;
  module: string;
  description: string | null;
}

interface RoleRow {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
  isSystem: boolean;
  _count: { userRoles: number };
  rolePermissions: Array<{ permission: PermissionRow }>;
}

export default function RolesMatrixPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();

  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [permissions, setPermissions] = useState<PermissionRow[]>([]);
  const [selectedRoleId, setSelectedRoleId] = useState<string>('');
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [createErr, setCreateErr] = useState('');
  const [creating, setCreating] = useState(false);
  const [roleForm, setRoleForm] = useState({ code: '', nameEn: '', nameBn: '', description: '', defaultDashboard: '/portal/admin/academics' });

  const canManage = hasPermission(PERMISSIONS.RBAC_ROLE_MANAGE);

  useEffect(() => {
    Promise.all([apiFetch<RoleRow[]>('/rbac/roles'), apiFetch<PermissionRow[]>('/rbac/permissions')])
      .then(([r, p]) => {
        setRoles(r);
        setPermissions(p);
        if (r[0]) {
          setSelectedRoleId(r[0].id);
          setChecked(new Set(r[0].rolePermissions.map((rp) => rp.permission.code)));
        }
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load RBAC data'));
  }, []);

  const selectedRole = roles.find((r) => r.id === selectedRoleId);
  const isSuperAdminRole = selectedRole?.code === 'SUPER_ADMIN';
  const isEditable = canManage && !isSuperAdminRole;

  const grouped = useMemo(() => {
    const map = new Map<string, PermissionRow[]>();
    for (const p of permissions) {
      const list = map.get(p.module) ?? [];
      list.push(p);
      map.set(p.module, list);
    }
    return Array.from(map.entries());
  }, [permissions]);

  const handleSelectRole = (role: RoleRow) => {
    setSelectedRoleId(role.id);
    if (role.code === 'SUPER_ADMIN') {
      setChecked(new Set(permissions.map((p) => p.code)));
    } else {
      setChecked(new Set(role.rolePermissions.map((rp) => rp.permission.code)));
    }
    setSavedNotice(false);
    setError('');
  };

  const togglePerm = (code: string) => {
    if (!isEditable) return;
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(code)) next.delete(code);
      else next.add(code);
      return next;
    });
    setSavedNotice(false);
  };

  const handleSave = async () => {
    if (!selectedRole || isSuperAdminRole) return;
    setSaving(true);
    setError('');
    try {
      const updated = await apiFetch<RoleRow>(`/rbac/roles/${selectedRole.id}/permissions`, {
        method: 'PATCH',
        body: JSON.stringify({ permissionCodes: Array.from(checked) }),
      });
      setRoles((prev) => prev.map((r) => (r.id === updated.id ? { ...r, ...updated } : r)));
      setSavedNotice(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateErr('');
    setCreating(true);
    try {
      const created = await apiFetch<RoleRow>('/rbac/roles', {
        method: 'POST',
        body: JSON.stringify({ ...roleForm, permissionCodes: [] }),
      });
      const fullCreated: RoleRow = { ...created, _count: created._count ?? { userRoles: 0 } };
      setRoles((prev) => [...prev, fullCreated]);
      setSelectedRoleId(fullCreated.id);
      setChecked(new Set());
      setCreateOpen(false);
      setRoleForm({ code: '', nameEn: '', nameBn: '', description: '', defaultDashboard: '/portal/admin/academics' });
      setSavedNotice(false);
    } catch (err) {
      setCreateErr(err instanceof Error ? err.message : (isBn ? 'রোল তৈরি করা যায়নি।' : 'Failed to create role'));
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Shield className="h-6 w-6 text-brand-600" />
            {isBn ? 'রোল ও পারমিশন ম্যাট্রিক্স' : 'Roles & Permissions Matrix'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn
              ? 'পারমিশন সেভ করলে সংশ্লিষ্ট ইউজারের মেনু ও অ্যাক্সেস সাথে সাথে আপডেট হয়।'
              : 'Changes immediately bump permissionVersion and refresh affected user menus.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canManage && (
            <button
              type="button"
              onClick={() => { setCreateErr(''); setCreateOpen(true); }}
              className="inline-flex items-center gap-1.5 rounded-xl border surface px-4 py-2.5 text-xs font-bold hover:border-brand-500 transition"
            >
              <Plus className="h-4 w-4 text-brand-600" />
              {isBn ? 'নতুন কাস্টম রোল' : 'Create Role'}
            </button>
          )}
          {isEditable && selectedRole && (
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isBn ? 'পরিবর্তন সেভ করুন' : 'Save Permissions'}
            </button>
          )}
          {isSuperAdminRole && (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300">
              <Lock className="h-3.5 w-3.5" />
              {isBn ? 'লকড (সর্বোচ্চ ক্ষমতা)' : 'Locked · Full Access'}
            </span>
          )}
        </div>
      </div>

      {isSuperAdminRole && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs font-medium text-amber-900 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>
            {isBn
              ? 'সুপার অ্যাডমিন / মালিক একটি সুরক্ষিত সিস্টেম রোল। এর সকল পারমিশন স্থায়ীভাবে সক্রিয় (Checked) এবং পরিবর্তন করা যাবে না।'
              : 'Super Admin / Owner is a protected system role. All permissions are permanently checked and cannot be edited.'}
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}
      {savedNotice && (
        <div className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 p-3 text-xs font-semibold text-brand-800 dark:border-brand-900 dark:bg-brand-950/40 dark:text-brand-300">
          <Check className="h-4 w-4" />
          {isBn ? 'পারমিশন সফলভাবে আপডেট হয়েছে!' : 'Permissions updated successfully!'}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Role list */}
        <div className="space-y-2 lg:col-span-4">
          {roles.map((role) => (
            <button
              key={role.id}
              type="button"
              onClick={() => handleSelectRole(role)}
              className={`flex w-full items-center justify-between rounded-2xl border p-4 text-left transition ${
                role.id === selectedRoleId
                  ? 'border-brand-500 bg-brand-50/70 dark:bg-brand-950/40'
                  : 'surface hover:border-brand-300'
              }`}
            >
              <div>
                <div className="flex items-center gap-1.5 text-sm font-bold">
                  {isBn ? role.nameBn : role.nameEn}
                  {role.code === 'SUPER_ADMIN' && (
                    <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  )}
                </div>
                <div className="font-mono text-[11px] text-muted">{role.code}</div>
              </div>
              <span className="rounded-full surface-muted px-2.5 py-0.5 text-[11px] font-bold">
                {role.code === 'SUPER_ADMIN' ? permissions.length : role.rolePermissions.length}
              </span>
            </button>
          ))}
        </div>

        {/* Permission checkboxes */}
        <div className="space-y-4 lg:col-span-8">
          {grouped.map(([moduleName, perms]) => (
            <div key={moduleName} className="rounded-2xl border surface p-4 sm:p-5">
              <h2 className="mb-3 text-xs font-extrabold uppercase tracking-wider text-brand-700 dark:text-brand-300">
                {moduleName}
              </h2>
              <div className="grid gap-2 sm:grid-cols-2">
                {perms.map((p) => {
                  const isOn = isSuperAdminRole || checked.has(p.code);
                  return (
                    <label
                      key={p.id}
                      className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-xs transition ${
                        isEditable ? 'cursor-pointer' : 'cursor-not-allowed'
                      } ${
                        isOn
                          ? 'border-brand-500/60 bg-brand-50/60 dark:bg-brand-950/30'
                          : 'surface-muted opacity-80'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isOn}
                        disabled={!isEditable}
                        onChange={() => togglePerm(p.code)}
                        className="h-4 w-4 accent-brand-600 disabled:cursor-not-allowed disabled:opacity-75"
                      />
                      <span className="font-mono">{p.code}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
      {createOpen && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={handleCreateRole} className="max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">{isBn ? 'নতুন কাস্টম রোল তৈরি করুন' : 'Create Custom Role'}</h2>
              <button type="button" onClick={() => setCreateOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            {createErr && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{createErr}</div>}
            <div>
              <label className="mb-1 block text-xs font-bold">{isBn ? 'রোল কোড (বড় হাতের অক্ষর) *' : 'Role Code (UPPER_SNAKE) *'}</label>
              <input required placeholder="e.g. LIBRARIAN" value={roleForm.code} onChange={(e) => setRoleForm({ ...roleForm, code: e.target.value.toUpperCase() })} className="w-full rounded-xl border surface px-3 py-2 font-mono text-sm uppercase placeholder:font-sans placeholder:normal-case" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">{isBn ? 'রোলের নাম (ইংরেজি) *' : 'Role Name (English) *'}</label>
              <input required placeholder="e.g. Librarian" value={roleForm.nameEn} onChange={(e) => setRoleForm({ ...roleForm, nameEn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">{isBn ? 'রোলের নাম (বাংলা) *' : 'Role Name (বাংলা) *'}</label>
              <input required placeholder="যেমন: লাইব্রেরিয়ান" value={roleForm.nameBn} onChange={(e) => setRoleForm({ ...roleForm, nameBn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">{isBn ? 'ডিফল্ট ড্যাশবোর্ড রুট' : 'Default Dashboard Route'}</label>
              <input required placeholder="/portal/admin/academics" value={roleForm.defaultDashboard} onChange={(e) => setRoleForm({ ...roleForm, defaultDashboard: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 font-mono text-xs" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">{isBn ? 'সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)' : 'Description (optional)'}</label>
              <input placeholder="e.g. Manages school library books & notices" value={roleForm.description} onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <button type="submit" disabled={creating} className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white disabled:opacity-60">
              {creating && <Loader2 className="h-4 w-4 animate-spin" />}
              {isBn ? 'রোল তৈরি করুন' : 'Create Role'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
