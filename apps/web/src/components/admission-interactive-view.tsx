'use client';

import { useMemo, useState } from 'react';
import { NavLink } from './nav-link';
import {
  ArrowRight,
  BookOpen,
  Bus,
  Calculator,
  FileText,
  Gift,
  HeartPulse,
  Info,
  MonitorPlay,
  Palette,
  PartyPopper,
  Printer,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trophy,
  Wallet,
} from 'lucide-react';
import type { Locale } from '@ais/shared';

export interface PublicFeeItem {
  id: string;
  versionCode: string;
  classLevelId: string | null;
  classLevel?: { id: string; code: string; nameEn: string; nameBn: string } | null;
  category: string;
  labelEn: string;
  labelBn: string;
  amount: number;
  billingCycle: string;
  noteEn: string | null;
  noteBn: string | null;
}

export interface PublicFacility {
  id: string;
  category: string;
  icon: string;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  isFeatured: boolean;
}

export interface PublicInfoSection {
  id: string;
  sectionType: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
}

export interface PublicClassOption {
  id: string;
  code: string;
  nameEn: string;
  nameBn: string;
}

const FACILITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Bus,
  PartyPopper,
  ShieldCheck,
  MonitorPlay,
  Palette,
  Trophy,
  BookOpen,
  HeartPulse,
  Smartphone,
  Sparkles,
};

function formatBdt(amount: number, isBn: boolean) {
  const formatted = Math.round(amount).toLocaleString(isBn ? 'bn-BD' : 'en-US');
  return `৳ ${formatted}`;
}

export function AdmissionInteractiveView({
  locale,
  classes,
  feeItems,
  facilities,
  infoSections,
}: {
  locale: Locale;
  classes: PublicClassOption[];
  feeItems: PublicFeeItem[];
  facilities: PublicFacility[];
  infoSections: PublicInfoSection[];
}) {
  const isBn = locale === 'bn';
  const [version, setVersion] = useState<'BANGLA' | 'ENGLISH'>('ENGLISH');
  const [classId, setClassId] = useState<string>(classes[0]?.id ?? '');
  const [selectedOptionals, setSelectedOptionals] = useState<Set<string>>(new Set());

  const cycleLabel = (c: string) => {
    const map: Record<string, { en: string; bn: string }> = {
      ONE_TIME: { en: 'One-Time', bn: 'এককালীন' },
      YEARLY: { en: 'Yearly', bn: 'বার্ষিক' },
      MONTHLY: { en: 'Monthly', bn: 'মাসিক' },
      PER_TERM: { en: 'Per Term', bn: 'প্রতি টার্ম' },
      OPTIONAL: { en: 'Optional', bn: 'ঐচ্ছিক' },
    };
    return isBn ? map[c]?.bn ?? c : map[c]?.en ?? c;
  };

  const categoryLabel = (c: string) => {
    const map: Record<string, { en: string; bn: string }> = {
      ADMISSION: { en: 'Admission Fee', bn: 'ভর্তি ফি' },
      SESSION: { en: 'Session Charge', bn: 'সেশন চার্জ' },
      MONTHLY_TUITION: { en: 'Monthly Tuition', bn: 'মাসিক বেতন' },
      BOOKS_STATIONERY: { en: 'Books & Notebooks', bn: 'বই ও খাতা' },
      UNIFORM_ID: { en: 'Uniform, ID & Diary', bn: 'ইউনিফর্ম, আইডি ও ডায়েরি' },
      EXAM_FEE: { en: 'Examination Fee', bn: 'পরীক্ষার ফি' },
      OPTIONAL_SERVICE: { en: 'Optional & Activities', bn: 'ঐচ্ছিক সেবা ও উৎসব' },
      OTHER: { en: 'Additional Charges', bn: 'অন্যান্য চার্জ' },
    };
    return isBn ? map[c]?.bn ?? c : map[c]?.en ?? c;
  };

  const applicableFees = useMemo(() => {
    return feeItems.filter((item) => {
      const versionOk = item.versionCode === 'ALL' || item.versionCode === version;
      const classOk = !item.classLevelId || !classId || item.classLevelId === classId;
      return versionOk && classOk;
    });
  }, [feeItems, version, classId]);

  const mandatoryInitial = applicableFees.filter(
    (f) =>
      f.category !== 'OPTIONAL_SERVICE' &&
      f.category !== 'EXAM_FEE' &&
      (f.billingCycle === 'ONE_TIME' || f.billingCycle === 'YEARLY'),
  );
  const monthlyCore = applicableFees.filter(
    (f) => f.category !== 'OPTIONAL_SERVICE' && f.billingCycle === 'MONTHLY',
  );
  const optionalItems = applicableFees.filter(
    (f) => f.category === 'OPTIONAL_SERVICE' || f.billingCycle === 'OPTIONAL',
  );
  const examItems = applicableFees.filter((f) => f.category === 'EXAM_FEE');

  const initialTotal = mandatoryInitial.reduce((acc, f) => acc + f.amount, 0);
  const monthlyTotal = monthlyCore.reduce((acc, f) => acc + f.amount, 0);
  const optionalAddTotal = optionalItems
    .filter((f) => selectedOptionals.has(f.id))
    .reduce((acc, f) => acc + f.amount, 0);

  const toggleOptional = (id: string) => {
    setSelectedOptionals((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const infoIcon = (type: string) => {
    if (type === 'SCHOLARSHIP_DISCOUNT') return Gift;
    if (type === 'DOCUMENT') return FileText;
    return Info;
  };

  return (
    <div className="space-y-16">
      {/* HERO HEADER */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-950 via-brand-900 to-slate-950 py-16 text-white sm:py-20">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-gold-400/15 blur-3xl" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-400/40 bg-white/10 px-3.5 py-1 text-xs font-bold text-gold-300">
            <Sparkles className="h-3.5 w-3.5" />
            {isBn ? 'ভর্তি চলছে · শিক্ষাবর্ষ ২০২৭' : 'Admissions Open · Academic Year 2027'}
          </span>
          <h1
            className={`mt-4 max-w-3xl text-3xl font-bold leading-tight sm:text-5xl ${
              isBn ? 'font-bn' : 'font-display'
            }`}
          >
            {isBn
              ? 'ভর্তি ফি, সম্পূর্ণ খরচ ও আমাদের সুবিধাসমূহ'
              : 'Transparent Fees, Facilities & Admission Guide'}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-emerald-100/85 sm:text-base">
            {isBn
              ? 'ভর্তি ফি, সেশন চার্জ, মাসিক বেতন, বই-খাতা, ইউনিফর্ম, ক্লাস পার্টি, শিক্ষা সফর এবং স্কুলের সকল সুযোগ-সুবিধার হালনাগাদ তথ্য এক নজরে দেখুন।'
              : 'Explore live, up-to-date admission fees, session charges, monthly tuition, books & notebooks, uniform, optional activities, and campus facilities.'}
          </p>
          <div className="mt-7 flex flex-wrap gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-bold text-white backdrop-blur hover:bg-white/20 transition"
            >
              <Printer className="h-4 w-4" />
              {isBn ? 'ফি বিবরণী প্রিন্ট করুন' : 'Print Fee Summary'}
            </button>
            <NavLink
              href={`/${locale}/register`}
              className="inline-flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-gold-400 transition"
            >
              {isBn ? 'অভিভাবক রেজিস্ট্রেশন' : 'Parent Registration'}
              <ArrowRight className="h-4 w-4" />
            </NavLink>
          </div>
        </div>
      </section>

      {/* INTERACTIVE FEE CALCULATOR & LIVE BREAKDOWN */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border surface p-6 shadow-soft sm:p-8">
          <div className="flex flex-col justify-between gap-4 border-b pb-6 lg:flex-row lg:items-center dark:border-slate-800">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-widest text-brand-700 dark:text-brand-400">
                <Calculator className="h-3.5 w-3.5" />
                {isBn ? 'লাইভ ফি ক্যালকুলেটর' : 'Interactive Fee Breakdown'}
              </span>
              <h2 className={`mt-1 text-2xl font-bold sm:text-3xl ${isBn ? 'font-bn' : 'font-display'}`}>
                {isBn ? 'ভার্সন ও শ্রেণি অনুযায়ী সম্পূর্ণ খরচ' : 'Complete Fee Structure at a Glance'}
              </h2>
            </div>

            {/* Version & Class Selectors */}
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              <div className="grid grid-cols-2 rounded-xl border surface-muted p-1">
                {(['BANGLA', 'ENGLISH'] as const).map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => setVersion(v)}
                    className={`rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                      version === v
                        ? 'bg-brand-700 text-white shadow-sm'
                        : 'text-muted hover:text-brand-700'
                    }`}
                  >
                    {v === 'BANGLA'
                      ? isBn
                        ? 'বাংলা ভার্সন'
                        : 'Bangla Version'
                      : isBn
                        ? 'ইংরেজি ভার্সন'
                        : 'English Version'}
                  </button>
                ))}
              </div>
              {classes.length > 0 && (
                <select
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  className="rounded-xl border surface px-3.5 py-2.5 text-xs font-bold outline-none focus:border-brand-500"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isBn ? c.nameBn : c.nameEn}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Summary KPI Cards */}
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-gradient-to-br from-brand-800 to-brand-950 p-5 text-white">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-200">
                <Wallet className="h-4 w-4 text-gold-400" />
                {isBn ? 'ভর্তির সময় আনুমানিক মোট (এককালীন + বার্ষিক)' : 'Estimated Initial Admission Total'}
              </div>
              <div className="mt-2 text-3xl font-extrabold">{formatBdt(initialTotal, isBn)}</div>
              <div className="mt-1 text-[11px] text-emerald-200/80">
                {isBn ? 'ভর্তি, সেশন, বই, খাতা, ইউনিফর্ম ও আইডি' : 'Admission + Session + Books + Uniform/ID'}
              </div>
            </div>

            <div className="rounded-2xl border surface-muted p-5">
              <div className="text-xs font-bold text-muted">
                {isBn ? 'মাসিক বেতন (টিউশন)' : 'Standard Monthly Tuition'}
              </div>
              <div className="mt-2 text-3xl font-extrabold text-brand-700 dark:text-brand-300">
                {formatBdt(monthlyTotal, isBn)}
              </div>
              <div className="mt-1 text-[11px] text-muted">
                {isBn ? 'প্রতি মাসের ১০ তারিখের মধ্যে প্রদেয়' : 'Payable by the 10th of each month'}
              </div>
            </div>

            <div className="rounded-2xl border surface-muted p-5">
              <div className="text-xs font-bold text-muted">
                {isBn ? 'নির্বাচিত ঐচ্ছিক সেবা ও উৎসব' : 'Selected Optional Items'}
              </div>
              <div className="mt-2 text-3xl font-extrabold text-gold-600 dark:text-gold-400">
                {formatBdt(optionalAddTotal, isBn)}
              </div>
              <div className="mt-1 text-[11px] text-muted">
                {isBn ? 'নিচের তালিকা থেকে টিক দিয়ে হিসাব করুন' : 'Tick optional items below to preview'}
              </div>
            </div>
          </div>

          {/* Itemized Fee Tables */}
          <div className="mt-8 space-y-6">
            <div>
              <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                {isBn ? '১. ভর্তি ও আবশ্যিক ফি তালিকা' : '1. Mandatory Admission & Recurring Fees'}
              </h3>
              <div className="overflow-x-auto rounded-2xl border dark:border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="surface-muted text-xs uppercase tracking-wider text-muted">
                    <tr>
                      <th className="px-4 py-3 font-bold">{isBn ? 'খাত' : 'Fee Item'}</th>
                      <th className="hidden px-4 py-3 font-bold sm:table-cell">
                        {isBn ? 'ক্যাটাগরি' : 'Category'}
                      </th>
                      <th className="px-4 py-3 font-bold">{isBn ? 'ধরন' : 'Cycle'}</th>
                      <th className="px-4 py-3 text-right font-bold">{isBn ? 'পরিমাণ' : 'Amount'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y dark:divide-slate-800">
                    {[...mandatoryInitial, ...monthlyCore, ...examItems].map((item) => (
                      <tr key={item.id} className="hover:bg-brand-50/40 dark:hover:bg-brand-950/20">
                        <td className="px-4 py-3.5">
                          <div className="font-bold">{isBn ? item.labelBn : item.labelEn}</div>
                          {(isBn ? item.noteBn : item.noteEn) && (
                            <div className="text-xs text-muted">
                              {isBn ? item.noteBn : item.noteEn}
                            </div>
                          )}
                        </td>
                        <td className="hidden px-4 py-3.5 text-xs font-medium text-muted sm:table-cell">
                          {categoryLabel(item.category)}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-full surface-muted px-2.5 py-1 text-[11px] font-bold">
                            {cycleLabel(item.billingCycle)}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right font-extrabold">
                          {formatBdt(item.amount, isBn)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {optionalItems.length > 0 && (
              <div>
                <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wider text-gold-600 dark:text-gold-400">
                  {isBn
                    ? '২. ঐচ্ছিক সেবা, ক্লাস পার্টি ও শিক্ষা সফর (প্রয়োজন হলে টিক দিন)'
                    : '2. Optional Services, Class Parties & Study Tour'}
                </h3>
                <div className="grid gap-3 md:grid-cols-2">
                  {optionalItems.map((item) => {
                    const checked = selectedOptionals.has(item.id);
                    return (
                      <label
                        key={item.id}
                        className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border p-4 transition ${
                          checked
                            ? 'border-gold-500 bg-gold-400/10'
                            : 'surface hover:border-brand-400'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleOptional(item.id)}
                            className="mt-1 h-4 w-4 accent-brand-600 print:hidden"
                          />
                          <div>
                            <div className="text-sm font-bold">
                              {isBn ? item.labelBn : item.labelEn}
                            </div>
                            <div className="text-xs text-muted">
                              {isBn ? item.noteBn : item.noteEn}
                            </div>
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="text-sm font-extrabold">{formatBdt(item.amount, isBn)}</div>
                          <div className="text-[10px] font-semibold text-muted">
                            {cycleLabel(item.billingCycle)}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FACILITIES AT A GLANCE */}
      <section className="border-y surface-muted py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-700 dark:text-brand-400">
              {isBn ? 'এক নজরে সুবিধাসমূহ' : 'Facilities at a Glance'}
            </span>
            <h2 className={`mt-2 text-3xl font-bold sm:text-4xl ${isBn ? 'font-bn' : 'font-display'}`}>
              {isBn
                ? 'পড়াশোনার পাশাপাশি শিশুর আনন্দ ও নিরাপত্তার সব ব্যবস্থা'
                : 'Everything That Makes Campus Life Memorable'}
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {facilities.map((fac) => {
              const Icon = FACILITY_ICONS[fac.icon] || Sparkles;
              return (
                <div
                  key={fac.id}
                  className={`rounded-3xl border p-6 shadow-card transition hover:-translate-y-0.5 hover:shadow-soft ${
                    fac.isFeatured
                      ? 'border-brand-400/60 bg-white dark:bg-[#0e1a2b]'
                      : 'surface'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600/10 text-brand-700 dark:text-brand-300">
                      <Icon className="h-6 w-6" />
                    </span>
                    {fac.isFeatured && (
                      <span className="rounded-full bg-gold-400/20 px-2.5 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-400">
                        {isBn ? 'বিশেষ আকর্ষণ' : 'Highlight'}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 text-base font-extrabold">
                    {isBn ? fac.titleBn : fac.titleEn}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted">
                    {isBn ? fac.descriptionBn : fac.descriptionEn}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* EXTENDABLE INFO SECTIONS (Documents, Sibling Discounts, Notes, Custom Info) */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2">
          {infoSections.map((sec) => {
            const Icon = infoIcon(sec.sectionType);
            return (
              <div key={sec.id} className="rounded-3xl border surface p-6 shadow-card sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600/10 text-brand-700 dark:text-brand-300">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="text-lg font-extrabold">{isBn ? sec.titleBn : sec.titleEn}</h3>
                </div>
                <div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-muted">
                  {isBn ? sec.bodyBn : sec.bodyEn}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
