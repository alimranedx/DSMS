'use client';

import { useEffect, useState, use } from 'react';
import Link from 'next/link';
import {
  Check,
  ClipboardList,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  ADMISSION_FEE_CATEGORIES,
  BILLING_CYCLES,
  FACILITY_CATEGORIES,
  INFO_SECTION_TYPES,
  PERMISSIONS,
  type Locale,
} from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

type Tab = 'fees' | 'facilities' | 'info';

interface ClassOpt {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
}
interface FeeRow {
  id: string;
  versionCode: 'ALL' | 'BANGLA' | 'ENGLISH';
  classLevelId: string | null;
  category: string;
  labelEn: string;
  labelBn: string;
  amount: number;
  billingCycle: string;
  noteEn: string | null;
  noteBn: string | null;
  sortOrder: number;
  isActive: boolean;
}
interface FacilityRow {
  id: string;
  category: string;
  icon: string;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  sortOrder: number;
  isFeatured: boolean;
  isActive: boolean;
}
interface InfoRow {
  id: string;
  sectionType: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  sortOrder: number;
  isActive: boolean;
}

const ICON_OPTIONS = [
  'Bus',
  'PartyPopper',
  'ShieldCheck',
  'MonitorPlay',
  'Palette',
  'Trophy',
  'BookOpen',
  'HeartPulse',
  'Smartphone',
  'Sparkles',
];

export default function AdmissionsCmsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.CMS_ADMISSION_MANAGE);

  const [tab, setTab] = useState<Tab>('fees');
  const [classes, setClasses] = useState<ClassOpt[]>([]);
  const [fees, setFees] = useState<FeeRow[]>([]);
  const [facilities, setFacilities] = useState<FacilityRow[]>([]);
  const [infos, setInfos] = useState<InfoRow[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Modal state
  const [editingFee, setEditingFee] = useState<Partial<FeeRow> | null>(null);
  const [editingFacility, setEditingFacility] = useState<Partial<FacilityRow> | null>(null);
  const [editingInfo, setEditingInfo] = useState<Partial<InfoRow> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadAll = async () => {
    try {
      const data = await apiFetch<{
        classes: ClassOpt[];
        feeItems: FeeRow[];
        facilities: FacilityRow[];
        infoSections: InfoRow[];
      }>('/admissions-cms/all');
      setClasses(data.classes);
      setFees(data.feeItems);
      setFacilities(data.facilities);
      setInfos(data.infoSections);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load admission CMS');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  };

  // --- Save handlers ---
  const saveFee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFee) return;
    setError('');
    setSaving(true);
    try {
      const payload = {
        versionCode: editingFee.versionCode || 'ALL',
        classLevelId: editingFee.classLevelId || null,
        category: editingFee.category || 'ADMISSION',
        labelEn: editingFee.labelEn || '',
        labelBn: editingFee.labelBn || '',
        amount: Number(editingFee.amount ?? 0),
        billingCycle: editingFee.billingCycle || 'ONE_TIME',
        noteEn: editingFee.noteEn || '',
        noteBn: editingFee.noteBn || '',
        sortOrder: Number(editingFee.sortOrder ?? 0),
        isActive: editingFee.isActive ?? true,
      };
      if (editingFee.id) {
        await apiFetch(`/admissions-cms/fees/${editingFee.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/admissions-cms/fees', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setEditingFee(null);
      await loadAll();
      flash(isBn ? 'ফি আইটেম সংরক্ষিত হয়েছে!' : 'Fee item saved!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save fee item');
    } finally {
      setSaving(false);
    }
  };

  const deleteFee = async (id: string) => {
    if (!confirm(isBn ? 'এই ফি আইটেমটি মুছে ফেলবেন?' : 'Delete this fee item?')) return;
    setDeletingId(id);
    try {
      await apiFetch(`/admissions-cms/fees/${id}`, { method: 'DELETE' });
      await loadAll();
      flash(isBn ? 'মুছে ফেলা হয়েছে।' : 'Deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const saveFacility = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFacility) return;
    setError('');
    setSaving(true);
    try {
      const payload = {
        category: editingFacility.category || 'EVENTS',
        icon: editingFacility.icon || 'Sparkles',
        titleEn: editingFacility.titleEn || '',
        titleBn: editingFacility.titleBn || '',
        descriptionEn: editingFacility.descriptionEn || '',
        descriptionBn: editingFacility.descriptionBn || '',
        sortOrder: Number(editingFacility.sortOrder ?? 0),
        isFeatured: editingFacility.isFeatured ?? false,
        isActive: editingFacility.isActive ?? true,
      };
      if (editingFacility.id) {
        await apiFetch(`/admissions-cms/facilities/${editingFacility.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/admissions-cms/facilities', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setEditingFacility(null);
      await loadAll();
      flash(isBn ? 'সুবিধা সংরক্ষিত হয়েছে!' : 'Facility saved!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save facility');
    } finally {
      setSaving(false);
    }
  };

  const deleteFacility = async (id: string) => {
    if (!confirm(isBn ? 'এই সুবিধাটি মুছে ফেলবেন?' : 'Delete this facility?')) return;
    setDeletingId(id);
    try {
      await apiFetch(`/admissions-cms/facilities/${id}`, { method: 'DELETE' });
      await loadAll();
      flash(isBn ? 'মুছে ফেলা হয়েছে।' : 'Deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  const saveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingInfo) return;
    setError('');
    setSaving(true);
    try {
      const payload = {
        sectionType: editingInfo.sectionType || 'ADDITIONAL_INFO',
        titleEn: editingInfo.titleEn || '',
        titleBn: editingInfo.titleBn || '',
        bodyEn: editingInfo.bodyEn || '',
        bodyBn: editingInfo.bodyBn || '',
        sortOrder: Number(editingInfo.sortOrder ?? 0),
        isActive: editingInfo.isActive ?? true,
      };
      if (editingInfo.id) {
        await apiFetch(`/admissions-cms/info-sections/${editingInfo.id}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch('/admissions-cms/info-sections', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
      }
      setEditingInfo(null);
      await loadAll();
      flash(isBn ? 'অতিরিক্ত তথ্য সংরক্ষিত হয়েছে!' : 'Info section saved!');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save info section');
    } finally {
      setSaving(false);
    }
  };

  const deleteInfo = async (id: string) => {
    if (!confirm(isBn ? 'এই তথ্যটি মুছে ফেলবেন?' : 'Delete this info section?')) return;
    setDeletingId(id);
    try {
      await apiFetch(`/admissions-cms/info-sections/${id}`, { method: 'DELETE' });
      await loadAll();
      flash(isBn ? 'মুছে ফেলা হয়েছে।' : 'Deleted.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <ClipboardList className="h-6 w-6 text-brand-600" />
            {isBn ? 'ভর্তি ফি, সুবিধা ও তথ্য পরিচালনা' : 'Admissions, Fees & Facilities CMS'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn
              ? 'এখান থেকে পরিবর্তন করলে সাথে সাথে পাবলিক Admission পেজে আপডেট হয়ে যাবে।'
              : 'Changes publish live to the public /admission page immediately.'}
          </p>
        </div>
        <Link
          href={`/${locale}/admission`}
          target="_blank"
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border surface px-4 py-2 text-xs font-bold hover:border-brand-500"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          {isBn ? 'লাইভ পেজ দেখুন' : 'Preview Live Page'}
        </Link>
      </div>

      {!editingFee && !editingFacility && !editingInfo && error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}
      {notice && (
        <div className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 p-3 text-xs font-bold text-brand-800 dark:border-brand-900 dark:bg-brand-950/40 dark:text-brand-300">
          <Check className="h-4 w-4" />
          {notice}
        </div>
      )}

      {/* Tabs + Add CTA */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'fees', label: isBn ? `ফি তালিকা (${fees.length})` : `Fee Breakdown (${fees.length})` },
            {
              id: 'facilities',
              label: isBn ? `সুবিধাসমূহ (${facilities.length})` : `Facilities (${facilities.length})`,
            },
            {
              id: 'info',
              label: isBn ? `অতিরিক্ত তথ্য (${infos.length})` : `Additional Info (${infos.length})`,
            },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as Tab)}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? 'bg-brand-700 text-white shadow-sm'
                  : 'border surface text-muted hover:border-brand-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => {
              if (tab === 'fees')
                setEditingFee({
                  versionCode: 'ALL',
                  category: 'OTHER',
                  billingCycle: 'ONE_TIME',
                  amount: 0,
                  sortOrder: fees.length + 1,
                  isActive: true,
                });
              if (tab === 'facilities')
                setEditingFacility({
                  category: 'EVENTS',
                  icon: 'Sparkles',
                  sortOrder: facilities.length + 1,
                  isFeatured: false,
                  isActive: true,
                });
              if (tab === 'info')
                setEditingInfo({
                  sectionType: 'ADDITIONAL_INFO',
                  sortOrder: infos.length + 1,
                  isActive: true,
                });
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
          >
            <Plus className="h-4 w-4" />
            {tab === 'fees'
              ? isBn
                ? 'নতুন ফি যোগ করুন'
                : 'Add Fee Item'
              : tab === 'facilities'
                ? isBn
                  ? 'নতুন সুবিধা যোগ করুন'
                  : 'Add Facility'
                : isBn
                  ? 'নতুন তথ্য যোগ করুন'
                  : 'Add Info Section'}
          </button>
        )}
      </div>

      {/* TAB 1: FEES */}
      {tab === 'fees' && (
        <div className="overflow-x-auto rounded-2xl border surface shadow-card">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="surface-muted text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3 font-bold">{isBn ? 'ফি খাত' : 'Fee Item'}</th>
                <th className="px-4 py-3 font-bold">{isBn ? 'ভার্সন' : 'Version'}</th>
                <th className="px-4 py-3 font-bold">{isBn ? 'ধরন' : 'Cycle'}</th>
                <th className="px-4 py-3 text-right font-bold">{isBn ? 'টাকা' : 'Amount'}</th>
                <th className="px-4 py-3 font-bold">{isBn ? 'অবস্থা' : 'Status'}</th>
                {canManage && <th className="px-4 py-3 text-right font-bold">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y dark:divide-slate-800">
              {fees.map((f) => (
                <tr key={f.id} className="hover:bg-brand-50/40 dark:hover:bg-brand-950/20">
                  <td className="px-4 py-3">
                    <div className="font-bold">{isBn ? f.labelBn : f.labelEn}</div>
                    <div className="text-[11px] font-medium text-muted">
                      {f.category.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-xs font-semibold">
                    <span className="rounded-full surface-muted px-2.5 py-0.5 text-[11px]">
                      {f.versionCode === 'ALL' ? (isBn ? 'সকল ভার্সন' : 'All Versions') : f.versionCode === 'BANGLA' ? (isBn ? 'বাংলা' : 'Bangla') : (isBn ? 'ইংরেজি' : 'English')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium">
                    {f.billingCycle.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())}
                  </td>
                  <td className="px-4 py-3 text-right font-extrabold tabular-nums">৳ {Number(f.amount).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        f.isActive
                          ? 'bg-brand-100 text-brand-800 dark:bg-brand-950 dark:text-brand-300'
                          : 'surface-muted text-muted'
                      }`}
                    >
                      {f.isActive ? (isBn ? 'সক্রিয়' : 'Active') : isBn ? 'লুকানো' : 'Hidden'}
                    </span>
                  </td>
                  {canManage && (
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingFee(f)}
                          className="rounded-lg border surface p-1.5 hover:border-brand-500"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingId === f.id}
                          onClick={() => deleteFee(f.id)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50 dark:border-rose-900 dark:hover:bg-rose-950/30"
                        >
                          {deletingId === f.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: FACILITIES */}
      {tab === 'facilities' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((fac) => (
            <div key={fac.id} className="rounded-2xl border surface p-5 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1 rounded-full surface-muted px-2.5 py-0.5 text-[10px] font-bold">
                  <Sparkles className="h-3 w-3 text-gold-500" />
                  {fac.category} · {fac.icon}
                </span>
                {canManage && (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingFacility(fac)}
                      className="rounded-lg border surface p-1.5 hover:border-brand-500"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === fac.id}
                      onClick={() => deleteFacility(fac.id)}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 disabled:opacity-50"
                    >
                      {deletingId === fac.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                )}
              </div>
              <h3 className="mt-3 text-sm font-extrabold">{isBn ? fac.titleBn : fac.titleEn}</h3>
              <p className="mt-1 text-xs text-muted">
                {isBn ? fac.descriptionBn : fac.descriptionEn}
              </p>
              <div className="mt-3 flex gap-2 text-[10px] font-bold">
                {fac.isFeatured && (
                  <span className="rounded-full bg-gold-400/20 px-2 py-0.5 text-gold-600">
                    Featured
                  </span>
                )}
                <span className="rounded-full surface-muted px-2 py-0.5">
                  {fac.isActive ? 'Visible' : 'Hidden'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: EXTENDABLE INFO SECTIONS */}
      {tab === 'info' && (
        <div className="grid gap-4 md:grid-cols-2">
          {infos.map((sec) => (
            <div key={sec.id} className="rounded-2xl border surface p-5 shadow-card">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full surface-muted px-2.5 py-0.5 text-[10px] font-bold">
                  {sec.sectionType}
                </span>
                {canManage && (
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingInfo(sec)}
                      className="rounded-lg border surface p-1.5 hover:border-brand-500"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={deletingId === sec.id}
                      onClick={() => deleteInfo(sec.id)}
                      className="rounded-lg border border-rose-200 p-1.5 text-rose-600 disabled:opacity-50"
                    >
                      {deletingId === sec.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                )}
              </div>
              <h3 className="mt-3 text-base font-extrabold">{isBn ? sec.titleBn : sec.titleEn}</h3>
              <p className="mt-2 whitespace-pre-line text-xs text-muted">
                {isBn ? sec.bodyBn : sec.bodyEn}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* FEE MODAL */}
      {editingFee && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={saveFee}
            className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">
                {editingFee.id ? 'Edit Fee Item' : 'Add Fee Item'}
              </h2>
              <button type="button" onClick={() => { setError(''); setEditingFee(null); }}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold">
                Version
                <select
                  value={editingFee.versionCode || 'ALL'}
                  onChange={(e) =>
                    setEditingFee({
                      ...editingFee,
                      versionCode: e.target.value as 'ALL' | 'BANGLA' | 'ENGLISH',
                    })
                  }
                  className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
                >
                  <option value="ALL">ALL Versions</option>
                  <option value="BANGLA">BANGLA Version</option>
                  <option value="ENGLISH">ENGLISH Version</option>
                </select>
              </label>
              <label className="text-xs font-semibold">
                Class Scope (optional)
                <select
                  value={editingFee.classLevelId || ''}
                  onChange={(e) =>
                    setEditingFee({ ...editingFee, classLevelId: e.target.value || null })
                  }
                  className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
                >
                  <option value="">All Classes (Play–5)</option>
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nameEn}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold">
                Category
                <select
                  value={editingFee.category || 'OTHER'}
                  onChange={(e) => setEditingFee({ ...editingFee, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
                >
                  {ADMISSION_FEE_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold">
                Billing Cycle
                <select
                  value={editingFee.billingCycle || 'ONE_TIME'}
                  onChange={(e) => setEditingFee({ ...editingFee, billingCycle: e.target.value })}
                  className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
                >
                  {BILLING_CYCLES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block text-xs font-semibold">
              Label (English)
              <input
                required
                value={editingFee.labelEn || ''}
                onChange={(e) => setEditingFee({ ...editingFee, labelEn: e.target.value })}
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold">
              Label (বাংলা)
              <input
                required
                value={editingFee.labelBn || ''}
                onChange={(e) => setEditingFee({ ...editingFee, labelBn: e.target.value })}
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold">
                Amount (BDT ৳)
                <input
                  type="number"
                  min={0}
                  step="1"
                  required
                  value={editingFee.amount ?? 0}
                  onChange={(e) => setEditingFee({ ...editingFee, amount: Number(e.target.value) })}
                  className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
                />
              </label>
              <label className="text-xs font-semibold">
                Sort Order
                <input
                  type="number"
                  min={0}
                  value={editingFee.sortOrder ?? 0}
                  onChange={(e) =>
                    setEditingFee({ ...editingFee, sortOrder: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
                />
              </label>
            </div>
            <label className="block text-xs font-semibold">
              Note (English)
              <input
                value={editingFee.noteEn || ''}
                onChange={(e) => setEditingFee({ ...editingFee, noteEn: e.target.value })}
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold">
              Note (বাংলা)
              <input
                value={editingFee.noteBn || ''}
                onChange={(e) => setEditingFee({ ...editingFee, noteBn: e.target.value })}
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={editingFee.isActive ?? true}
                onChange={(e) => setEditingFee({ ...editingFee, isActive: e.target.checked })}
                className="accent-brand-600"
              />
              Visible on public admission page
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingFee(null)}
                className="rounded-xl border surface px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {saving ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : 'Save Fee Item'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* FACILITY MODAL */}
      {editingFacility && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={saveFacility}
            className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">
                {editingFacility.id ? 'Edit Facility' : 'Add Facility'}
              </h2>
              <button type="button" onClick={() => { setError(''); setEditingFacility(null); }}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-semibold">
                Category
                <select
                  value={editingFacility.category || 'EVENTS'}
                  onChange={(e) =>
                    setEditingFacility({ ...editingFacility, category: e.target.value })
                  }
                  className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
                >
                  {FACILITY_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold">
                Icon
                <select
                  value={editingFacility.icon || 'Sparkles'}
                  onChange={(e) => setEditingFacility({ ...editingFacility, icon: e.target.value })}
                  className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
                >
                  {ICON_OPTIONS.map((i) => (
                    <option key={i} value={i}>
                      {i}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block text-xs font-semibold">
              Title (English)
              <input
                required
                value={editingFacility.titleEn || ''}
                onChange={(e) =>
                  setEditingFacility({ ...editingFacility, titleEn: e.target.value })
                }
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold">
              Title (বাংলা)
              <input
                required
                value={editingFacility.titleBn || ''}
                onChange={(e) =>
                  setEditingFacility({ ...editingFacility, titleBn: e.target.value })
                }
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold">
              Description (English)
              <textarea
                rows={2}
                required
                value={editingFacility.descriptionEn || ''}
                onChange={(e) =>
                  setEditingFacility({ ...editingFacility, descriptionEn: e.target.value })
                }
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold">
              Description (বাংলা)
              <textarea
                rows={2}
                required
                value={editingFacility.descriptionBn || ''}
                onChange={(e) =>
                  setEditingFacility({ ...editingFacility, descriptionBn: e.target.value })
                }
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </label>

            <div className="flex flex-wrap gap-4 text-xs font-semibold">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingFacility.isFeatured ?? false}
                  onChange={(e) =>
                    setEditingFacility({ ...editingFacility, isFeatured: e.target.checked })
                  }
                  className="accent-brand-600"
                />
                Highlight / Featured
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={editingFacility.isActive ?? true}
                  onChange={(e) =>
                    setEditingFacility({ ...editingFacility, isActive: e.target.checked })
                  }
                  className="accent-brand-600"
                />
                Visible on public page
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingFacility(null)}
                className="rounded-xl border surface px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {saving ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : 'Save Facility'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* INFO SECTION MODAL */}
      {editingInfo && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form
            onSubmit={saveInfo}
            className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold">
                {editingInfo.id ? 'Edit Info Section' : 'Add Additional Info'}
              </h2>
              <button type="button" onClick={() => { setError(''); setEditingInfo(null); }}>
                <X className="h-5 w-5" />
              </button>
            </div>
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                {error}
              </div>
            )}

            <label className="block text-xs font-semibold">
              Section Type
              <select
                value={editingInfo.sectionType || 'ADDITIONAL_INFO'}
                onChange={(e) =>
                  setEditingInfo({ ...editingInfo, sectionType: e.target.value })
                }
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              >
                {INFO_SECTION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-semibold">
              Title (English)
              <input
                required
                value={editingInfo.titleEn || ''}
                onChange={(e) => setEditingInfo({ ...editingInfo, titleEn: e.target.value })}
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold">
              Title (বাংলা)
              <input
                required
                value={editingInfo.titleBn || ''}
                onChange={(e) => setEditingInfo({ ...editingInfo, titleBn: e.target.value })}
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold">
              Content (English)
              <textarea
                rows={4}
                required
                value={editingInfo.bodyEn || ''}
                onChange={(e) => setEditingInfo({ ...editingInfo, bodyEn: e.target.value })}
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </label>
            <label className="block text-xs font-semibold">
              Content (বাংলা)
              <textarea
                rows={4}
                required
                value={editingInfo.bodyBn || ''}
                onChange={(e) => setEditingInfo({ ...editingInfo, bodyBn: e.target.value })}
                className="mt-1 w-full rounded-xl border surface px-3 py-2 text-sm"
              />
            </label>
            <label className="flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={editingInfo.isActive ?? true}
                onChange={(e) => setEditingInfo({ ...editingInfo, isActive: e.target.checked })}
                className="accent-brand-600"
              />
              Visible on public admission page
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingInfo(null)}
                className="rounded-xl border surface px-4 py-2 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition"
              >
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {saving ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : 'Save Section'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
