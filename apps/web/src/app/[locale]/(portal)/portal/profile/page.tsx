'use client';

import { useCallback, useEffect, useRef, useState, use } from 'react';
import {
  Camera,
  CheckCircle2,
  KeyRound,
  PenTool,
  ShieldCheck,
  User,
  Users,
  Briefcase,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import type { Locale, ProfileResponse } from '@ais/shared';
import { apiFetch, apiUpload, resolveMediaUrl } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';
import { Avatar } from '@/components/avatar';

type TabKey = 'basic' | 'media' | 'details' | 'security';

export default function ProfilePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { refreshMe } = useAuth();

  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [tab, setTab] = useState<TabKey>('basic');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    preferredLocale: 'en' as 'en' | 'bn',
    gender: '' as '' | 'MALE' | 'FEMALE' | 'OTHER',
    dateOfBirth: '',
    bloodGroup: '',
    emergencyPhone: '',
    presentAddress: '',
    occupation: '',
    nid: '',
    address: '',
    qualification: '',
    emergencyContact: '',
    permanentAddress: '',
    bio: '',
  });

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const sigInputRef = useRef<HTMLInputElement>(null);

  const showToast = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 5000);
  };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetch<ProfileResponse>('/profile/me');
      setProfile(data);
      setForm({
        fullName: data.user.fullName || '',
        preferredLocale: data.user.preferredLocale || 'en',
        gender: (data.user.gender as '' | 'MALE' | 'FEMALE' | 'OTHER') || '',
        dateOfBirth: data.user.dateOfBirth || '',
        bloodGroup: data.user.bloodGroup || data.guardianProfile?.bloodGroup || data.staffProfile?.bloodGroup || '',
        emergencyPhone: data.user.emergencyPhone || data.guardianProfile?.emergencyPhone || '',
        presentAddress: data.user.presentAddress || data.staffProfile?.presentAddress || data.guardianProfile?.address || '',
        occupation: data.guardianProfile?.occupation || '',
        nid: data.guardianProfile?.nid || data.staffProfile?.nid || '',
        address: data.guardianProfile?.address || data.user.presentAddress || '',
        qualification: data.staffProfile?.qualification || '',
        emergencyContact: data.staffProfile?.emergencyContact || '',
        permanentAddress: data.staffProfile?.permanentAddress || '',
        bio: data.staffProfile?.bio || '',
      });
    } catch (e) {
      showToast('err', e instanceof Error ? e.message : 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSaveBasic = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload =
        profile?.user.accountType === 'STUDENT'
          ? { preferredLocale: form.preferredLocale }
          : {
              fullName: form.fullName,
              preferredLocale: form.preferredLocale,
              gender: form.gender || null,
              dateOfBirth: form.dateOfBirth || null,
              bloodGroup: form.bloodGroup || null,
              emergencyPhone: form.emergencyPhone || null,
              presentAddress: form.presentAddress || null,
              ...(profile?.user.accountType === 'PARENT'
                ? { occupation: form.occupation || null, nid: form.nid || null, address: form.address || null }
                : {}),
              ...(profile?.user.accountType === 'STAFF'
                ? {
                    qualification: form.qualification || null,
                    nid: form.nid || null,
                    emergencyContact: form.emergencyContact || null,
                    permanentAddress: form.permanentAddress || null,
                    bio: form.bio || null,
                  }
                : {}),
            };
      const updated = await apiFetch<ProfileResponse>('/profile/me', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      setProfile(updated);
      await refreshMe();
      showToast('ok', isBn ? 'প্রোফাইল সফলভাবে আপডেট হয়েছে।' : 'Profile updated successfully.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (key: string, endpoint: string, file: File | undefined) => {
    if (!file) return;
    setUploading(key);
    try {
      const fd = new FormData();
      fd.append('file', file);
      await apiUpload(endpoint, fd);
      await load();
      await refreshMe();
      showToast('ok', isBn ? 'ছবি সফলভাবে আপলোড হয়েছে।' : 'Image uploaded successfully.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(null);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      showToast('err', isBn ? 'নতুন পাসওয়ার্ড দুটি মিলেনি।' : 'New passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await apiFetch('/profile/me/password', {
        method: 'POST',
        body: JSON.stringify({
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        }),
      });
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      showToast('ok', isBn ? 'পাসওয়ার্ড পরিবর্তন হয়েছে।' : 'Password changed successfully. Other sessions were signed out.');
    } catch (err) {
      showToast('err', err instanceof Error ? err.message : 'Password change failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !profile) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-600" />
      </div>
    );
  }

  const isStudent = profile.user.accountType === 'STUDENT';
  const isParent = profile.user.accountType === 'PARENT';
  const isStaff = profile.user.accountType === 'STAFF';
  const signatureFullUrl = resolveMediaUrl(profile.staffProfile?.signatureUrl);

  const tabs: Array<{ key: TabKey; labelEn: string; labelBn: string; icon: typeof User }> = [
    { key: 'basic', labelEn: 'Basic Info', labelBn: 'মৌলিক তথ্য', icon: User },
    { key: 'media', labelEn: isStaff ? 'Photo & Signature' : 'Profile Photo', labelBn: isStaff ? 'ছবি ও স্বাক্ষর' : 'প্রোফাইল ছবি', icon: Camera },
    { key: 'details', labelEn: 'Role & School Details', labelBn: 'রোল ও স্কুল তথ্য', icon: isParent ? Users : Briefcase },
    { key: 'security', labelEn: 'Security & Password', labelBn: 'নিরাপত্তা ও পাসওয়ার্ড', icon: ShieldCheck },
  ];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col gap-5 rounded-3xl bg-gradient-to-r from-brand-900 via-brand-800 to-emerald-700 p-6 text-white shadow-soft sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Avatar src={profile.user.photoUrl} name={profile.user.fullName} size="xl" className="ring-4 ring-white/30" />
            {!isStudent && (
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                disabled={uploading === 'avatar'}
                title={isBn ? 'ছবি পরিবর্তন করুন' : 'Change Photo'}
                className="absolute bottom-0 right-0 inline-flex h-8 w-8 items-center justify-center rounded-full bg-gold-400 text-slate-900 shadow-lg hover:bg-gold-300"
              >
                {uploading === 'avatar' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
              </button>
            )}
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => {
                handleUpload('avatar', '/profile/me/photo', e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-extrabold">{profile.user.fullName}</h1>
            <p className="text-xs text-emerald-100 sm:text-sm">
              {profile.user.email || profile.user.phone || profile.studentProfile?.studentCode}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {profile.roles.map((r) => (
                <span key={r.code} className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold backdrop-blur">
                  {isBn ? r.nameBn : r.nameEn}
                </span>
              ))}
              {profile.staffProfile?.employeeCode && (
                <span className="rounded-full bg-gold-400/90 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-900">
                  {profile.staffProfile.employeeCode}
                </span>
              )}
              {profile.studentProfile?.studentCode && (
                <span className="rounded-full bg-gold-400/90 px-2.5 py-0.5 font-mono text-[11px] font-bold text-slate-900">
                  {profile.studentProfile.studentCode}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {toast && (
        <div
          className={`flex items-center gap-2 rounded-2xl border p-3 text-xs font-bold sm:text-sm ${
            toast.type === 'ok'
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
              : 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'
          }`}
        >
          {toast.type === 'ok' ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <AlertCircle className="h-4 w-4 shrink-0" />}
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b pb-3 dark:border-slate-800">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${
                active ? 'bg-brand-600 text-white shadow-sm' : 'border surface text-muted hover:border-brand-400'
              }`}
            >
              <Icon className="h-4 w-4" />
              {isBn ? item.labelBn : item.labelEn}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Basic Info */}
      {tab === 'basic' && (
        <form onSubmit={handleSaveBasic} className="space-y-4 rounded-3xl border surface p-6 shadow-card">
          {isStudent && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
              {isBn
                ? 'শিক্ষার্থীর অফিসিয়াল তথ্য স্কুল অফিস থেকে সংরক্ষিত। কেবল ভাষা পরিবর্তন করা যাবে।'
                : 'Official student records are managed by the school office. You may only update your preferred language.'}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold">{isBn ? 'পূর্ণ নাম' : 'Full Name'}</label>
              <input
                disabled={isStudent}
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full rounded-xl border surface px-3 py-2 text-sm disabled:opacity-60"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">{isBn ? 'পছন্দের ভাষা' : 'Preferred Language'}</label>
              <select
                value={form.preferredLocale}
                onChange={(e) => setForm({ ...form, preferredLocale: e.target.value as 'en' | 'bn' })}
                className="w-full rounded-xl border surface px-3 py-2 text-sm"
              >
                <option value="en">English</option>
                <option value="bn">বাংলা</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">{isBn ? 'ইমেইল (অফিস নিয়ন্ত্রিত)' : 'Email (Read-only)'}</label>
              <input disabled value={profile.user.email || '—'} className="w-full rounded-xl border surface-muted px-3 py-2 text-sm opacity-75" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold">{isBn ? 'মোবাইল নম্বর (অফিস নিয়ন্ত্রিত)' : 'Phone (Read-only)'}</label>
              <input disabled value={profile.user.phone || '—'} className="w-full rounded-xl border surface-muted px-3 py-2 text-sm opacity-75" />
            </div>

            {!isStudent && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-bold">{isBn ? 'লিঙ্গ' : 'Gender'}</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value as '' | 'MALE' | 'FEMALE' | 'OTHER' })}
                    className="w-full rounded-xl border surface px-3 py-2 text-sm"
                  >
                    <option value="">{isBn ? 'নির্বাচন করুন' : 'Select'}</option>
                    <option value="MALE">{isBn ? 'পুরুষ' : 'Male'}</option>
                    <option value="FEMALE">{isBn ? 'মহিলা' : 'Female'}</option>
                    <option value="OTHER">{isBn ? 'অন্যান্য' : 'Other'}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">{isBn ? 'জন্মতারিখ' : 'Date of Birth'}</label>
                  <input type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">{isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}</label>
                  <select value={form.bloodGroup} onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                    <option value="">—</option>
                    {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                      <option key={bg} value={bg}>{bg}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">{isBn ? 'জরুরি যোগাযোগ নম্বর' : 'Emergency Phone'}</label>
                  <input placeholder="01XXXXXXXXX" value={form.emergencyPhone} onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">{isBn ? 'জাতীয় পরিচয়পত্র (NID)' : 'NID Number'}</label>
                  <input placeholder={isBn ? 'ঐচ্ছিক NID নম্বর' : 'Optional NID'} value={form.nid} onChange={(e) => setForm({ ...form, nid: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
                </div>

                {isParent && (
                  <div>
                    <label className="mb-1 block text-xs font-bold">{isBn ? 'পেশা' : 'Occupation'}</label>
                    <input placeholder={isBn ? 'যেমন: শিক্ষক / ব্যবসায়ী' : 'e.g. Engineer / Business'} value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
                  </div>
                )}

                {isStaff && (
                  <div>
                    <label className="mb-1 block text-xs font-bold">{isBn ? 'শিক্ষাগত যোগ্যতা' : 'Qualification'}</label>
                    <input placeholder={isBn ? 'যেমন: M.Sc / B.Ed' : 'e.g. M.A., B.Ed.'} value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-bold">{isBn ? 'বর্তমান ঠিকানা' : 'Present Address'}</label>
                  <input placeholder={isBn ? 'বাসা, রোড, এলাকা, শহর' : 'House, Road, Area, City'} value={form.presentAddress} onChange={(e) => setForm({ ...form, presentAddress: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
                </div>

                {isStaff && (
                  <>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold">{isBn ? 'স্থায়ী ঠিকানা' : 'Permanent Address'}</label>
                      <input value={form.permanentAddress} onChange={(e) => setForm({ ...form, permanentAddress: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-bold">{isBn ? 'সংক্ষিপ্ত পরিচিতি (Bio)' : 'Short Bio'}</label>
                      <textarea rows={3} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
                    </div>
                  </>
                )}
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {isBn ? 'তথ্য সংরক্ষণ করুন' : 'Save Changes'}
          </button>
        </form>
      )}

      {/* Tab 2: Photo & Signature */}
      {tab === 'media' && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-3xl border surface p-6 shadow-card">
            <h2 className="flex items-center gap-2 text-base font-extrabold">
              <Camera className="h-5 w-5 text-brand-600" />
              {isBn ? 'প্রোফাইল ছবি' : 'Profile Photo'}
            </h2>
            <p className="mt-1 text-xs text-muted">
              {isBn ? 'JPG, PNG বা WebP · সর্বোচ্চ ২ MB · অটো 400×400 রিসাইজ ও EXIF ক্লিন।' : 'JPG, PNG or WebP · Max 2 MB · Auto-cropped to 400×400 WebP with EXIF stripped.'}
            </p>
            <div className="mt-5 flex items-center gap-4">
              <Avatar src={profile.user.photoUrl} name={profile.user.fullName} size="xl" />
              {!isStudent ? (
                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={uploading === 'avatar'}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
                >
                  {uploading === 'avatar' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                  {isBn ? 'নতুন ছবি আপলোড' : 'Upload New Photo'}
                </button>
              ) : (
                <p className="text-xs text-muted">
                  {isBn ? 'শিক্ষার্থীর ছবি অভিভাবক বা স্কুল অফিস আপডেট করতে পারবেন।' : 'Student photo can be updated by your parent or school office.'}
                </p>
              )}
            </div>
          </div>

          {isStaff && (
            <div className="rounded-3xl border surface p-6 shadow-card">
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <PenTool className="h-5 w-5 text-brand-600" />
                {isBn ? 'ডিজিটাল স্বাক্ষর (Admit Card / TC)' : 'Digital Signature (Admit Card / TC)'}
              </h2>
              <p className="mt-1 text-xs text-muted">
                {isBn ? 'সাদা ব্যাকগ্রাউন্ডে পরিষ্কার স্বাক্ষর · JPG/PNG/WebP · সর্বোচ্চ ৫১২ KB।' : 'Clean signature on white/transparent background · JPG/PNG/WebP · Max 512 KB.'}
              </p>
              <div className="mt-5 flex flex-col items-start gap-3">
                <div className="flex h-24 w-full items-center justify-center rounded-2xl border border-dashed bg-white p-2 dark:bg-slate-900">
                  {signatureFullUrl ? (
                    <img src={signatureFullUrl} alt="Digital signature" className="max-h-20 max-w-full object-contain" />
                  ) : (
                    <span className="text-xs text-muted">{isBn ? 'এখনো কোনো স্বাক্ষর আপলোড করা হয়নি' : 'No signature uploaded yet'}</span>
                  )}
                </div>
                <input
                  ref={sigInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    handleUpload('sig', '/profile/me/signature', e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => sigInputRef.current?.click()}
                  disabled={uploading === 'sig'}
                  className="inline-flex items-center gap-2 rounded-xl border surface px-4 py-2 text-xs font-bold hover:border-brand-500"
                >
                  {uploading === 'sig' ? <Loader2 className="h-4 w-4 animate-spin" /> : <PenTool className="h-4 w-4" />}
                  {isBn ? 'স্বাক্ষর আপলোড করুন' : 'Upload Signature'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Role & School Details */}
      {tab === 'details' && (
        <div className="space-y-5">
          {isStaff && (
            <div className="rounded-3xl border surface p-6 shadow-card">
              <h2 className="text-base font-extrabold">{isBn ? 'চাকরি ও HR তথ্য (HR নিয়ন্ত্রিত)' : 'Employment & HR Info (Managed by HR)'}</h2>
              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl surface-muted p-3">
                  <div className="text-[11px] font-bold text-muted">{isBn ? 'কর্মচারী আইডি' : 'Employee ID'}</div>
                  <div className="font-mono font-extrabold">{profile.staffProfile?.employeeCode || '—'}</div>
                </div>
                <div className="rounded-xl surface-muted p-3">
                  <div className="text-[11px] font-bold text-muted">{isBn ? 'পদবি' : 'Designation'}</div>
                  <div className="font-bold">{profile.staffProfile?.designation || '—'}</div>
                </div>
                <div className="rounded-xl surface-muted p-3">
                  <div className="text-[11px] font-bold text-muted">{isBn ? 'বিভাগ' : 'Department'}</div>
                  <div className="font-bold">{profile.staffProfile?.department || '—'}</div>
                </div>
                <div className="rounded-xl surface-muted p-3">
                  <div className="text-[11px] font-bold text-muted">{isBn ? 'যোগদানের তারিখ' : 'Joining Date'}</div>
                  <div className="font-bold">{profile.staffProfile?.joiningDate || '—'}</div>
                </div>
              </div>

              {profile.teacherAssignments.length > 0 && (
                <div className="mt-5">
                  <div className="mb-2 text-xs font-bold uppercase text-muted">{isBn ? 'নির্ধারিত শ্রেণি ও বিষয়' : 'Assigned Classes & Subjects'}</div>
                  <div className="flex flex-wrap gap-2">
                    {profile.teacherAssignments.map((ta, idx) => (
                      <span key={idx} className="rounded-xl border surface-muted px-3 py-1.5 text-xs font-bold">
                        {isBn ? ta.classNameBn : ta.classNameEn} ({ta.sectionName}) · {ta.isClassTeacher ? (isBn ? 'শ্রেণিশিক্ষক' : 'Class Teacher') : (isBn ? ta.subjectNameBn : ta.subjectNameEn)}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {isParent && profile.guardianProfile && (
            <div className="space-y-4">
              {profile.guardianProfile.children.map((ch) => (
                <div key={ch.studentId} className="rounded-3xl border surface p-5 shadow-card">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Avatar src={ch.photoUrl} name={ch.nameEn} size="lg" />
                      <div>
                        <div className="text-base font-extrabold">{isBn ? ch.nameBn : ch.nameEn}</div>
                        <div className="text-xs text-muted">
                          <span className="font-mono font-bold">{ch.studentCode}</span> · {isBn ? ch.classNameBn : ch.classNameEn} ({ch.sectionName}) · Roll {ch.rollNumber ?? '—'}
                        </div>
                      </div>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-brand-600 px-3 py-2 text-xs font-bold text-white hover:bg-brand-700">
                      {uploading === `child-${ch.studentId}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Camera className="h-3.5 w-3.5" />}
                      {isBn ? 'সন্তানের ছবি আপলোড' : 'Upload Child Photo'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => {
                          handleUpload(`child-${ch.studentId}`, `/profile/students/${ch.studentId}/photo`, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>

                  {ch.authorizedPickups.length > 0 && (
                    <div className="mt-4 border-t pt-4 dark:border-slate-800">
                      <div className="mb-2 text-xs font-bold uppercase text-muted">{isBn ? 'অনুমোদিত পিকআপ ব্যক্তি' : 'Authorized Pickup Persons'}</div>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {ch.authorizedPickups.map((p) => (
                          <div key={p.id} className="flex items-center justify-between gap-2 rounded-2xl border surface-muted p-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <Avatar src={p.photoUrl} name={p.fullName} size="sm" />
                              <div className="min-w-0 text-xs">
                                <div className="truncate font-bold">{p.fullName} ({p.relation})</div>
                                <div className="text-muted">{p.phone}</div>
                              </div>
                            </div>
                            <label className="shrink-0 cursor-pointer rounded-lg border surface px-2.5 py-1.5 text-[11px] font-bold hover:border-brand-500">
                              {uploading === `pk-${p.id}` ? <Loader2 className="h-3 w-3 animate-spin" /> : (isBn ? 'ছবি' : 'Photo')}
                              <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={(e) => {
                                  handleUpload(`pk-${p.id}`, `/profile/pickups/${p.id}/photo`, e.target.files?.[0]);
                                  e.target.value = '';
                                }}
                              />
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {isStudent && profile.studentProfile && (
            <div className="rounded-3xl border surface p-6 shadow-card">
              <div className="grid gap-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl surface-muted p-3"><div className="text-[11px] font-bold text-muted">Student ID</div><div className="font-mono font-extrabold">{profile.studentProfile.studentCode}</div></div>
                <div className="rounded-xl surface-muted p-3"><div className="text-[11px] font-bold text-muted">{isBn ? 'শ্রেণি ও সেকশন' : 'Class & Section'}</div><div className="font-bold">{profile.studentProfile.enrollment ? `${isBn ? profile.studentProfile.enrollment.classNameBn : profile.studentProfile.enrollment.classNameEn} (${profile.studentProfile.enrollment.sectionName})` : '—'}</div></div>
                <div className="rounded-xl surface-muted p-3"><div className="text-[11px] font-bold text-muted">{isBn ? 'রোল নম্বর' : 'Roll Number'}</div><div className="font-bold">{profile.studentProfile.enrollment?.rollNumber ?? '—'}</div></div>
                <div className="rounded-xl surface-muted p-3"><div className="text-[11px] font-bold text-muted">{isBn ? 'রক্তের গ্রুপ' : 'Blood Group'}</div><div className="font-bold">{profile.studentProfile.bloodGroup || '—'}</div></div>
                <div className="rounded-xl surface-muted p-3"><div className="text-[11px] font-bold text-muted">{isBn ? 'জন্মতারিখ' : 'Date of Birth'}</div><div className="font-bold">{profile.studentProfile.dateOfBirth}</div></div>
                <div className="rounded-xl surface-muted p-3"><div className="text-[11px] font-bold text-muted">BRN</div><div className="font-mono font-bold">{profile.studentProfile.brn || '—'}</div></div>
              </div>
              {profile.studentProfile.guardians.length > 0 && (
                <div className="mt-5">
                  <div className="mb-2 text-xs font-bold uppercase text-muted">{isBn ? 'অভিভাবকের জরুরি যোগাযোগ' : 'Guardian Emergency Contacts'}</div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {profile.studentProfile.guardians.map((g, i) => (
                      <div key={i} className="flex items-center gap-3 rounded-2xl border surface-muted p-3">
                        <Avatar src={g.photoUrl} name={g.fullName} size="sm" />
                        <div className="text-xs">
                          <div className="font-bold">{g.fullName} ({g.relation})</div>
                          <div className="text-muted">{g.phone}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Security & Password */}
      {tab === 'security' && (
        <div className="max-w-lg rounded-3xl border surface p-6 shadow-card">
          <h2 className="flex items-center gap-2 text-base font-extrabold">
            <KeyRound className="h-5 w-5 text-brand-600" />
            {isBn ? 'পাসওয়ার্ড পরিবর্তন' : 'Change Password'}
          </h2>
          {isStudent ? (
            <p className="mt-3 text-sm text-muted">
              {isBn
                ? 'তোমার লগইন PIN তোমার অভিভাবক প্যারেন্ট কন্ট্রোল থেকে নিয়ন্ত্রণ করেন।'
                : 'Your login PIN is safely managed by your parent in Parent Controls.'}
            </p>
          ) : (
            <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold">{isBn ? 'বর্তমান পাসওয়ার্ড *' : 'Current Password *'}</label>
                <input type="password" required value={pwForm.currentPassword} onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">{isBn ? 'নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর) *' : 'New Password (min 8 chars) *'}</label>
                <input type="password" required minLength={8} value={pwForm.newPassword} onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">{isBn ? 'নতুন পাসওয়ার্ড নিশ্চিত করুন *' : 'Confirm New Password *'}</label>
                <input type="password" required minLength={8} value={pwForm.confirmPassword} onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60">
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {isBn ? 'পাসওয়ার্ড আপডেট করুন' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
