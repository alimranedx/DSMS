'use client';

import { useEffect, useState, use } from 'react';
import { Check, KeyRound, Loader2, ShieldCheck } from 'lucide-react';
import { STUDENT_PORTAL_MODULES, type Locale, type StudentPortalModule } from '@ais/shared';
import { apiFetch } from '@/lib/api';

interface ChildControlRow {
  studentId: string;
  studentCode: string;
  nameEn: string;
  nameBn: string;
  classNameEn: string;
  classNameBn: string;
  canManageStudentLogin: boolean;
  portalControl: {
    isLoginEnabled: boolean;
    allowedModules: StudentPortalModule[];
    lastLoginAt: string | null;
  } | null;
}

export default function ParentControlsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [children, setChildren] = useState<ChildControlRow[]>([]);
  const [pinDraft, setPinDraft] = useState<Record<string, string>>({});
  const [savedId, setSavedId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const load = () => {
    apiFetch<ChildControlRow[]>('/student-portal/my-children')
      .then(setChildren)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load controls'));
  };

  useEffect(() => {
    load();
  }, []);

  const updateControl = async (
    studentId: string,
    payload: { isLoginEnabled?: boolean; newPin?: string; allowedModules?: StudentPortalModule[] },
    key: string,
  ) => {
    setError('');
    setBusyKey(key);
    try {
      await apiFetch(`/student-portal/children/${studentId}/control`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setSavedId(studentId);
      setPinDraft((p) => ({ ...p, [studentId]: '' }));
      load();
      setTimeout(() => setSavedId(null), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold">
          <ShieldCheck className="h-6 w-6 text-brand-600" />
          {isBn ? 'প্যারেন্ট কন্ট্রোল · স্টুডেন্ট পোর্টাল' : 'Parent Control · Student Portal'}
        </h1>
        <p className="text-sm text-muted">
          {isBn
            ? 'সন্তানের পোর্টাল লগইন চালু/বন্ধ, ৪–৬ ডিজিট PIN রিসেট এবং কোন মডিউল দেখবে তা নিয়ন্ত্রণ করুন।'
            : 'Enable/disable your child login, reset their PIN, and choose which safe modules they see.'}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="space-y-5">
        {children.map((child) => {
          const enabled = child.portalControl?.isLoginEnabled ?? false;
          const mods = child.portalControl?.allowedModules ?? [];
          return (
            <div key={child.studentId} className="rounded-3xl border surface p-6 shadow-card">
              <div className="flex flex-col justify-between gap-4 border-b pb-4 sm:flex-row sm:items-center dark:border-slate-800">
                <div>
                  <h2 className="text-lg font-extrabold">{isBn ? child.nameBn : child.nameEn}</h2>
                  <div className="text-xs text-muted">
                    <span className="font-mono">{child.studentCode}</span> ·{' '}
                    {isBn ? child.classNameBn : child.classNameEn}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!child.canManageStudentLogin || busyKey === `${child.studentId}:toggle`}
                  onClick={() => updateControl(child.studentId, { isLoginEnabled: !enabled }, `${child.studentId}:toggle`)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition disabled:opacity-60 ${
                    enabled
                      ? 'bg-brand-600 text-white hover:bg-brand-700'
                      : 'border surface text-muted hover:border-brand-500'
                  }`}
                >
                  {busyKey === `${child.studentId}:toggle` && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {enabled
                    ? isBn
                      ? 'লগইন চালু আছে (বন্ধ করুন)'
                      : 'Login Enabled (Turn Off)'
                    : isBn
                      ? 'লগইন বন্ধ আছে (চালু করুন)'
                      : 'Login Disabled (Turn On)'}
                </button>
              </div>

              {savedId === child.studentId && (
                <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-brand-600">
                  <Check className="h-4 w-4" />
                  {isBn ? 'আপডেট সংরক্ষিত হয়েছে!' : 'Saved!'}
                </div>
              )}

              {/* PIN reset */}
              <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                <div className="relative flex-1 sm:max-w-xs">
                  <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted" />
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder={isBn ? 'নতুন ৪–৬ ডিজিট PIN' : 'New 4–6 digit PIN'}
                    value={pinDraft[child.studentId] ?? ''}
                    onChange={(e) =>
                      setPinDraft((p) => ({
                        ...p,
                        [child.studentId]: e.target.value.replace(/\D/g, ''),
                      }))
                    }
                    className="w-full rounded-xl border surface py-2 pl-9 pr-3 text-sm tracking-widest outline-none focus:border-brand-500"
                  />
                </div>
                <button
                  type="button"
                  disabled={(pinDraft[child.studentId] ?? '').length < 4 || busyKey === `${child.studentId}:pin`}
                  onClick={() =>
                    updateControl(child.studentId, { newPin: pinDraft[child.studentId] }, `${child.studentId}:pin`)
                  }
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-900 px-4 py-2 text-xs font-bold text-white disabled:opacity-40 dark:bg-brand-600 transition"
                >
                  {busyKey === `${child.studentId}:pin` && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {isBn ? 'PIN সেট / রিসেট' : 'Set / Reset PIN'}
                </button>
              </div>

              {/* Allowed Modules */}
              <div className="mt-5">
                <div className="mb-2 text-xs font-bold text-muted">
                  {isBn ? 'সন্তান যে মডিউলগুলো দেখতে পারবে:' : 'Allowed Modules for Student:'}
                </div>
                <div className="flex flex-wrap gap-2">
                  {STUDENT_PORTAL_MODULES.map((mod) => {
                    const active = mods.includes(mod);
                    return (
                      <button
                        key={mod}
                        type="button"
                        disabled={busyKey === `${child.studentId}:mod:${mod}`}
                        onClick={() => {
                          const next = active ? mods.filter((m) => m !== mod) : [...mods, mod];
                          updateControl(child.studentId, { allowedModules: next }, `${child.studentId}:mod:${mod}`);
                        }}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition disabled:opacity-60 ${
                          active
                            ? 'bg-brand-600 text-white'
                            : 'border surface-muted text-muted hover:border-brand-400'
                        }`}
                      >
                        {busyKey === `${child.studentId}:mod:${mod}` && <Loader2 className="h-3 w-3 animate-spin" />}
                        {mod.replace(/_/g, ' ')}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
