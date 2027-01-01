'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { ApiError, apiFetch } from '@/lib/api';

type ClassOption = { id: string; nameEn: string; nameBn: string };

export function OnlineAdmissionForm({
  locale,
  classes: initialClasses,
}: {
  locale: Locale;
  classes: ClassOption[];
}) {
  const isBn = locale === 'bn';
  const [classes, setClasses] = useState<ClassOption[]>(initialClasses);
  const [form, setForm] = useState({
    studentNameEn: '',
    studentNameBn: '',
    gender: 'MALE',
    dateOfBirth: '2021-01-15',
    versionCode: 'ENGLISH',
    classLevelId: initialClasses[0]?.id ?? '',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    address: '',
    note: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [doneMsg, setDoneMsg] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Fallback client fetch if SSR returned empty classes during cold start
  useEffect(() => {
    if (classes.length > 0) return;
    apiFetch<{ classes: ClassOption[] }>('/public/admissions')
      .then((res) => {
        if (res.classes?.length) {
          setClasses(res.classes);
          setForm((prev) => ({
            ...prev,
            classLevelId: prev.classLevelId || res.classes[0].id,
          }));
        }
      })
      .catch(() => {});
  }, [classes.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setDoneMsg('');
    if (!form.classLevelId) {
      setError(isBn ? 'অনুগ্রহ করে শ্রেণি নির্বাচন করুন।' : 'Please select a class level.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch<{ message: string }>('/public/admission-inquiries', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      setDoneMsg(
        isBn
          ? 'ধন্যবাদ! আপনার ভর্তির আবেদন সফলভাবে জমা হয়েছে। স্কুল অফিস শীঘ্রই যোগাযোগ করবে।'
          : res.message,
      );
      setForm((p) => ({
        ...p,
        studentNameEn: '',
        studentNameBn: '',
        guardianName: '',
        guardianPhone: '',
        guardianEmail: '',
        address: '',
        note: '',
      }));
    } catch (err) {
      if (err instanceof ApiError && err.issues?.length) {
        const mapped: Record<string, string> = {};
        for (const issue of err.issues) {
          mapped[issue.path] = issue.message;
        }
        setFieldErrors(mapped);
      }
      setError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const labelCls = 'mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200';
  const inputCls = 'w-full rounded-xl border surface px-4 py-2.5 text-sm outline-none focus:border-brand-500';

  return (
    <section id="apply-form" className="mx-auto max-w-4xl scroll-mt-32 px-4 pb-20 sm:px-6 lg:px-8 print:hidden">
      <div className="rounded-[2rem] border surface p-6 shadow-soft sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
          {isBn ? 'অনলাইন ভর্তি আবেদন' : 'Online Admission Application'}
        </span>
        <h2 className={`mt-3 text-2xl font-bold sm:text-3xl ${isBn ? 'font-bn' : 'font-display'}`}>
          {isBn ? 'এখনই ভর্তির জন্য আবেদন করুন' : 'Apply Online for Academic Year 2027'}
        </h2>
        <p className="mt-1.5 text-sm text-muted">
          {isBn
            ? 'ফর্মটি পূরণ করুন — আমাদের ভর্তি অফিস আপনার সাথে যোগাযোগ করে ক্যাম্পাস ভিজিটের সময় নির্ধারণ করবে।'
            : 'Submit your inquiry online and our admissions desk will reach out to schedule your campus visit.'}
        </p>

        {doneMsg && (
          <div className="mt-5 flex items-start gap-2 rounded-2xl border border-brand-300 bg-brand-50 p-4 text-sm font-semibold text-brand-800 dark:border-brand-800 dark:bg-brand-950/40 dark:text-brand-200">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
            <span>{doneMsg}</span>
          </div>
        )}
        {error && (
          <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="adm-name-en" className={labelCls}>
                {isBn ? 'শিক্ষার্থীর নাম (ইংরেজি) *' : 'Student Name (English) *'}
              </label>
              <input
                id="adm-name-en"
                required
                placeholder={isBn ? 'যেমন: Ahnaf Al Mueen' : 'e.g. Ahnaf Al Mueen'}
                value={form.studentNameEn}
                onChange={(e) => setForm({ ...form, studentNameEn: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="adm-name-bn" className={labelCls}>
                {isBn ? 'শিক্ষার্থীর নাম (বাংলা)' : 'Student Name (বাংলা, optional)'}
              </label>
              <input
                id="adm-name-bn"
                placeholder={isBn ? 'যেমন: আহনাফ আল মুঈন' : 'e.g. আহনাফ আল মুঈন'}
                value={form.studentNameBn}
                onChange={(e) => setForm({ ...form, studentNameBn: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="adm-gender" className={labelCls}>
                {isBn ? 'লিঙ্গ *' : 'Gender *'}
              </label>
              <select
                id="adm-gender"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className={inputCls}
              >
                <option value="MALE">{isBn ? 'ছেলে (Male)' : 'Male'}</option>
                <option value="FEMALE">{isBn ? 'মেয়ে (Female)' : 'Female'}</option>
                <option value="OTHER">{isBn ? 'অন্যান্য' : 'Other'}</option>
              </select>
            </div>

            <div>
              <label htmlFor="adm-dob" className={labelCls}>
                {isBn ? 'শিক্ষার্থীর জন্ম তারিখ *' : 'Student Date of Birth *'}
              </label>
              <input
                id="adm-dob"
                type="date"
                required
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="adm-version" className={labelCls}>
                {isBn ? 'ভার্সন *' : 'Academic Version *'}
              </label>
              <select
                id="adm-version"
                value={form.versionCode}
                onChange={(e) => setForm({ ...form, versionCode: e.target.value })}
                className={inputCls}
              >
                <option value="ENGLISH">{isBn ? 'ইংরেজি ভার্সন' : 'English Version'}</option>
                <option value="BANGLA">{isBn ? 'বাংলা ভার্সন' : 'Bangla Version'}</option>
              </select>
            </div>

            <div>
              <label htmlFor="adm-class" className={labelCls}>
                {isBn ? 'আবেদিত শ্রেণি *' : 'Applying for Class *'}
              </label>
              <select
                id="adm-class"
                required
                value={form.classLevelId}
                onChange={(e) => setForm({ ...form, classLevelId: e.target.value })}
                className={inputCls}
              >
                {classes.length === 0 && (
                  <option value="">{isBn ? 'শ্রেণি লোড হচ্ছে...' : 'Loading classes...'}</option>
                )}
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isBn ? c.nameBn : c.nameEn}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="adm-guardian" className={labelCls}>
                {isBn ? 'অভিভাবকের নাম *' : 'Guardian Name *'}
              </label>
              <input
                id="adm-guardian"
                required
                placeholder={isBn ? 'যেমন: মো. করিম রহমান' : 'e.g. Md. Karim Rahman'}
                value={form.guardianName}
                onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="adm-phone" className={labelCls}>
                {isBn ? 'মোবাইল নম্বর *' : 'Mobile Number *'}
              </label>
              <input
                id="adm-phone"
                required
                placeholder={isBn ? '017XXXXXXXX (০১৩–০১৯)' : '017XXXXXXXX (starts with 013–019)'}
                value={form.guardianPhone}
                onChange={(e) => {
                  setForm({ ...form, guardianPhone: e.target.value });
                  if (fieldErrors.guardianPhone) setFieldErrors((p) => ({ ...p, guardianPhone: '' }));
                }}
                className={`${inputCls} ${fieldErrors.guardianPhone ? 'border-rose-500 focus:border-rose-500' : ''}`}
              />
              {fieldErrors.guardianPhone && (
                <p className="mt-1 text-[11px] font-semibold text-rose-600">{fieldErrors.guardianPhone}</p>
              )}
            </div>

            <div>
              <label htmlFor="adm-email" className={labelCls}>
                {isBn ? 'ইমেইল (ঐচ্ছিক)' : 'Email (optional)'}
              </label>
              <input
                id="adm-email"
                type="email"
                placeholder="name@example.com"
                value={form.guardianEmail}
                onChange={(e) => setForm({ ...form, guardianEmail: e.target.value })}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="adm-address" className={labelCls}>
                {isBn ? 'ঠিকানা' : 'Present Address'}
              </label>
              <input
                id="adm-address"
                placeholder={isBn ? 'যেমন: উত্তরা, ঢাকা' : 'e.g. Uttara, Dhaka'}
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label htmlFor="adm-note" className={labelCls}>
              {isBn ? 'অতিরিক্ত মন্তব্য (ঐচ্ছিক)' : 'Additional Notes (optional)'}
            </label>
            <textarea
              id="adm-note"
              rows={2}
              placeholder={
                isBn
                  ? 'যেমন: স্কুল ভ্যান বা ডে-কেয়ার প্রয়োজন'
                  : 'e.g., transport or daycare needed'
              }
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              className={inputCls}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-brand-800 disabled:opacity-60 transition sm:w-auto"
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {isBn ? 'আবেদন জমা দিন' : 'Submit Admission Inquiry'}
          </button>
        </form>
      </div>
    </section>
  );
}
