import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import type { Locale } from '@ais/shared';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const isBn = raw === 'bn';
  return {
    title: isBn ? 'যোগাযোগ' : 'Contact Us',
    description: isBn
      ? 'অ্যাডভান্স ইন্টারন্যাশনাল স্কুলের ঠিকানা, ফোন নম্বর ও অফিস সময়।'
      : 'Address, phone number, email, and office hours for Advance International School.',
  };
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const items = [
    { icon: MapPin, label: isBn ? 'ঠিকানা' : 'Address', value: isBn ? 'ঢাকা, বাংলাদেশ' : 'Dhaka, Bangladesh' },
    { icon: Phone, label: isBn ? 'ফোন' : 'Phone', value: '01700-000000' },
    { icon: Mail, label: isBn ? 'ইমেইল' : 'Email', value: 'info@ais.edu.bd' },
    {
      icon: Clock,
      label: isBn ? 'অফিস সময়' : 'Office Hours',
      value: isBn
        ? 'রবিবার – বৃহস্পতিবার, সকাল ৮:০০ – বিকাল ৪:০০ (শুক্র–শনি বন্ধ)'
        : 'Sun – Thu, 8:00 AM – 4:00 PM (Fri–Sat Closed)',
    },
  ];

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border surface p-6 shadow-soft sm:p-10">
        <h1 className="text-3xl font-extrabold">{isBn ? 'যোগাযোগ করুন' : 'Contact Us'}</h1>
        <p className="mt-2 text-sm text-muted">
          {isBn
            ? 'ভর্তি বা যেকোনো তথ্যের জন্য আমাদের সাথে যোগাযোগ করুন।'
            : 'Reach out to Advance International School for admissions and general inquiries.'}
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <div key={item.label} className="flex items-start gap-3 rounded-2xl border surface-muted p-5">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-600/10 text-brand-700 dark:text-brand-300">
                <item.icon className="h-5 w-5" />
              </span>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-muted">
                  {item.label}
                </div>
                <div className="mt-1 text-sm font-semibold">{item.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
