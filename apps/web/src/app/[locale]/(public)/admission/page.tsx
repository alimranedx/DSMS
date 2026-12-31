import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle2, FileText } from 'lucide-react';
import type { Locale } from '@ais/shared';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const isBn = raw === 'bn';
  return {
    title: isBn ? 'ভর্তি তথ্য (প্লে – ৫ম শ্রেণি)' : 'Admission Information (Play to Class 5)',
    description: isBn
      ? 'অ্যাডভান্স ইন্টারন্যাশনাল স্কুলে বাংলা ও ইংরেজি ভার্সনে ভর্তির নিয়মাবলি ও প্রয়োজনীয় কাগজপত্র।'
      : 'Admission guidelines and required documents for Bangla and English Version at Advance International School.',
  };
}

export default async function AdmissionPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const docs = isBn
    ? [
        'শিক্ষার্থীর ১৭ ডিজিটের জন্ম নিবন্ধন সনদের ফটোকপি (BRN)',
        'বাবা ও মায়ের জাতীয় পরিচয়পত্রের (NID) ফটোকপি',
        'শিক্ষার্থীর পাসপোর্ট সাইজের ৩ কপি রঙিন ছবি',
        'বাবা/মা ও অনুমোদিত অভিভাবকের (Pickup Person) ছবি ও মোবাইল নম্বর',
        'পূর্ববর্তী স্কুলের ছাড়পত্র (TC) — ক্লাস ১ থেকে ৫ এর ক্ষেত্রে প্রযোজ্য',
      ]
    : [
        'Copy of student 17-digit Birth Registration Certificate (BRN)',
        'Copy of Father and Mother National ID (NID)',
        '3 passport-size color photographs of the student',
        'Photos & phone numbers of parents / authorized pickup person',
        'Transfer Certificate (TC) from previous school (for Classes 1–5)',
      ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border surface p-6 shadow-soft sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-bold text-brand-800 dark:bg-brand-950 dark:text-brand-300">
          <FileText className="h-3.5 w-3.5" />
          {isBn ? 'শিক্ষাবর্ষ ২০২৭' : 'Academic Year 2027'}
        </span>
        <h1 className="mt-4 text-3xl font-extrabold">
          {isBn ? 'ভর্তির তথ্য ও প্রয়োজনীয় কাগজপত্র' : 'Admission Information'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
          {isBn
            ? 'বাংলা ও ইংরেজি—উভয় ভার্সনেই প্লে, নার্সারি, কেজি এবং ১ম থেকে ৫ম শ্রেণিতে ভর্তি চলছে। সাপ্তাহিক ছুটি শুক্রবার ও শনিবার।'
            : 'Admissions are open across Play, Nursery, KG, and Classes 1–5 for both Bangla Version and English Version. Office days: Sunday to Thursday (Friday–Saturday weekend).'}
        </p>

        <h2 className="mt-8 text-lg font-bold">
          {isBn ? 'প্রয়োজনীয় কাগজপত্র' : 'Required Documents'}
        </h2>
        <ul className="mt-4 space-y-3">
          {docs.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <span>{item}</span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href={`/${locale}/register`}
            className="rounded-xl bg-brand-600 px-6 py-3 text-center text-sm font-bold text-white hover:bg-brand-700"
          >
            {isBn ? 'অভিভাবক অ্যাকাউন্ট তৈরি করুন' : 'Create Parent Account'}
          </Link>
          <Link
            href={`/${locale}/contact`}
            className="rounded-xl border surface px-6 py-3 text-center text-sm font-bold"
          >
            {isBn ? 'স্কুল অফিসে যোগাযোগ' : 'Contact School Office'}
          </Link>
        </div>
      </div>
    </div>
  );
}
