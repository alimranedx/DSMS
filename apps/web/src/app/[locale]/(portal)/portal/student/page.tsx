'use client';

import { use } from 'react';
import { BookOpen, Calendar, Music, Sparkles, Star, Trophy } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { useAuth } from '@/components/auth-provider';

export default function StudentKidsDashboard({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { me } = useAuth();

  const cards = [
    {
      icon: Calendar,
      title: isBn ? 'আজকের রুটিন' : 'My Day',
      desc: isBn ? 'আজ কী কী ক্লাস আছে দেখো' : 'See today’s classes',
      color: 'from-emerald-500 to-teal-600',
    },
    {
      icon: BookOpen,
      title: isBn ? 'হোমওয়ার্ক' : 'Homework',
      desc: isBn ? 'আজকের পড়া ও লেখা' : 'Today’s fun tasks',
      color: 'from-sky-500 to-blue-600',
    },
    {
      icon: Music,
      title: isBn ? 'ছড়া ও পড়া' : 'Learning Corner',
      desc: isBn ? 'ছবি, ছড়া ও ওয়ার্কশিট' : 'Rhymes & worksheets',
      color: 'from-amber-400 to-orange-500',
    },
    {
      icon: Star,
      title: isBn ? 'আমার স্টার' : 'Attendance Stars',
      desc: isBn ? 'নিয়মিত স্কুলে আসার ব্যাজ' : 'Collect daily stars',
      color: 'from-purple-500 to-indigo-600',
    },
    {
      icon: Trophy,
      title: isBn ? 'আমার রেজাল্ট' : 'My Result',
      desc: isBn ? 'প্রকাশিত গ্রেড ও মন্তব্য' : 'Published grades',
      color: 'from-rose-500 to-pink-600',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-brand-600 via-emerald-500 to-teal-500 p-6 text-white shadow-soft sm:p-8">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white/90">
          <Sparkles className="h-4 w-4 text-gold-400" />
          {isBn ? 'নিরাপদ স্টুডেন্ট পোর্টাল' : 'Safe Kids Portal'}
        </div>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
          {isBn ? `হ্যালো, ${me?.user.fullName ?? 'বন্ধু'}!` : `Hi, ${me?.user.fullName ?? 'Friend'}!`}
        </h1>
        <p className="mt-1 text-sm text-white/90">
          {isBn
            ? 'আজ নতুন কিছু শেখার জন্য প্রস্তুত? তোমার পছন্দের কার্ডে ট্যাপ করো।'
            : 'Ready to learn something fun today? Pick a card below!'}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.title}
            className="rounded-3xl border surface p-6 shadow-card hover:-translate-y-0.5 hover:shadow-soft transition"
          >
            <span
              className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${c.color} text-white shadow-sm`}
            >
              <c.icon className="h-6 w-6" />
            </span>
            <h2 className="mt-4 text-lg font-extrabold">{c.title}</h2>
            <p className="mt-1 text-sm text-muted">{c.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
