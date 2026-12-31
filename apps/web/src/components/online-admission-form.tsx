'use client';

import { useState } from 'react';
import { CheckCircle2, Loader2, Send } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

export function OnlineAdmissionForm({
  locale,
  classes,
}: {
  locale: Locale;
  classes: Array<{ id: string; nameEn: string; nameBn: string }>;
}) {
  const isBn = locale === 'bn';
  const [form, setForm] = useState({
    studentNameEn: '',
    studentNameBn: '',
    gender: 'MALE',
    dateOfBirth: '2021-01-15',
    versionCode: 'ENGLISH',
    classLevelId: classes[0]?.id ?? '',
    guardianName: '',
    guardianPhone: '',
    guardianEmail: '',
    address: '',
    note: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [doneMsg, setDoneMsg] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setDoneMsg('');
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
      setError(err instanceof Error ? err.message : 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="apply-form" className="mx-auto max-w-4xl px-4 pb-20 sm:px-6 lg:px-8 print:hidden">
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

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <input required placeholder={isBn ? 'শিক্ষার্থীর নাম (ইংরেজি)' : 'Student Name (English)'} value={form.studentNameEn} onChange={(e) => setForm({ ...form, studentNameEn: e.target.value })} className="rounded-xl border surface px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
            <input placeholder={isBn ? 'শিক্ষার্থীর নাম (বাংলা)' : 'Student Name (বাংলা, optional)'} value={form.studentNameBn} onChange={(e) => setForm({ ...form, studentNameBn: e.target.value })} className="rounded-xl border surface px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
            <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="rounded-xl border surface px-4 py-2.5 text-sm outline-none focus:border-brand-500">
              <option value="MALE">{isBn ? 'ছেলে (Male)' : 'Male'}</option>
              <option value="FEMALE">{isBn ? 'মেয়ে (Female)' : 'Female'}</option>
              <option value="OTHER">{isBn ? 'অন্যান্য' : 'Other'}</option>
            </select>
            <input type="date" required value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} className="rounded-xl border surface px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
            <select value={form.versionCode} onChange={(e) => setForm({ ...form, versionCode: e.target.value })} className="rounded-xl border surface px-4 py-2.5 text-sm outline-none focus:border-brand-500">
              <option value="ENGLISH">{isBn ? 'ইংরেজি ভার্সন' : 'English Version'}</option>
              <option value="BANGLA">{isBn ? 'বাংলা ভার্সন' : 'Bangla Version'}</option>
            </select>
            <select value={form.classLevelId} onChange={(e) => setForm({ ...form, classLevelId: e.target.value })} className="rounded-xl border surface px-4 py-2.5 text-sm outline-none focus:border-brand-500">
              {classes.map((c) => (
                <option key={c.id} value={c.id}>{isBn ? c.nameBn : c.nameEn}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <input required placeholder={isBn ? 'অভিভাবকের নাম' : 'Guardian Name'} value={form.guardianName} onChange={(e) => setForm({ ...form, guardianName: e.target.value })} className="rounded-xl border surface px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
            <input required placeholder={isBn ? 'মোবাইল নম্বর (01XXXXXXXXX)' : 'Mobile (01XXXXXXXXX)'} value={form.guardianPhone} onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })} className="rounded-xl border surface px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
            <input type="email" placeholder={isBn ? 'ইমেইল (ঐচ্ছিক)' : 'Email (optional)'} value={form.guardianEmail} onChange={(e) => setForm({ ...form, guardianEmail: e.target.value })} className="rounded-xl border surface px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
            <input placeholder={isBn ? 'ঠিকানা' : 'Address (e.g. Uttara, Dhaka)'} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="rounded-xl border surface px-4 py-2.5 text-sm outline-none focus:border-brand-500" />
          </div>

          <textarea rows={2} placeholder={isBn ? 'অতিরিক্ত মন্তব্য (যেমন: ভ্যান বা ডে-কেয়ার প্রয়োজন)' : 'Additional notes (e.g., transport or daycare needed)'} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className="w-full rounded-xl border surface px-4 py-2.5 text-sm outline-none focus:border-brand-500" />

          <button type="submit" disabled={submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-700 px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-brand-800 disabled:opacity-60 transition sm:w-auto">
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {isBn ? 'আবেদন জমা দিন' : 'Submit Admission Inquiry'}
          </button>
        </form>
      </div>
    </section>
  );
}
