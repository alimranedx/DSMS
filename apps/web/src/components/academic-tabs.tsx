'use client';

import { useState } from 'react';
import { NavLink } from './nav-link';
import { ArrowRight, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import type { Locale } from '@ais/shared';

type TabKey = 'early' | 'primary' | 'bangla' | 'english';

export function AcademicTabs({ locale }: { locale: Locale }) {
  const isBn = locale === 'bn';
  const [active, setActive] = useState<TabKey>('early');

  const tabs: Record<
    TabKey,
    {
      label: string;
      badge: string;
      title: string;
      desc: string;
      schedule: string;
      image: string;
      alt: string;
      points: string[];
    }
  > = {
    early: {
      label: isBn ? 'প্রারম্ভিক (প্লে–কেজি)' : 'Early Years (Play–KG)',
      badge: isBn ? 'প্লে · নার্সারি · কেজি' : 'Play · Nursery · KG',
      title: isBn
        ? 'আনন্দ, খেলা ও সৃজনশীলতায় শুরুর শিক্ষা'
        : 'Joyful Discovery & Play-Based Foundations',
      desc: isBn
        ? 'ছোট্ট শিশুদের নিরাপদ, রঙিন ও যত্নশীল পরিবেশে ভাষা, সংখ্যা, ছড়া, ছবি আঁকা ও সামাজিক দক্ষতার ভিত্তি গড়ে তোলা হয়।'
        : 'In sunlit, nurturing classrooms, young learners build curiosity, phonics, early numeracy, manners, and fine-motor confidence.',
      schedule: isBn ? 'প্রভাতি শিফট · সকাল ৮:০০ – ১১:৩০' : 'Morning Shift · 8:00 AM – 11:30 AM',
      image: '/images/early-years.jpg',
      alt: 'Early years children learning with Montessori blocks',
      points: isBn
        ? [
            'ছোট ব্যাচ ও নিবেদিত শ্রেণি শিক্ষক ও কেয়ারগিভার (আয়া)',
            'রুব্রিক-ভিত্তিক মূল্যায়ন (হাতের লেখা, ছড়া, আচরণ ও অংশগ্রহণ)',
            'অনুমোদিত অভিভাবক (Authorized Pickup) ছাড়া ছুটি দেওয়া হয় না',
          ]
        : [
            'Small class sizes with caring teachers & dedicated caregivers',
            'Competency rubric reports (speaking, rhymes, art & manners)',
            'Strict authorized pickup verification at dismissal',
          ],
    },
    primary: {
      label: isBn ? 'প্রাথমিক (১ম–৫ম)' : 'Primary (Class 1–5)',
      badge: isBn ? '১ম – ৫ম শ্রেণি' : 'Class 1 – Class 5',
      title: isBn
        ? 'দৃঢ় ভিত্তি ও আত্মবিশ্বাসী ভবিষ্যৎ প্রস্তুতি'
        : 'Academic Rigor Paired with Character & Curiosity',
      desc: isBn
        ? 'বাংলা, ইংরেজি, গণিত, বিজ্ঞান ও নৈতিক শিক্ষায় শক্তিশালী ভিত্তি—নিয়মিত ক্লাস টেস্ট, ডিজিটাল ডায়েরি ও GPA 5.0 মূল্যায়নসহ।'
        : 'Structured NCTB-aligned learning across core subjects with term exams, digital daily diary, creative clubs, and GPA 5.0 progress reports.',
      schedule: isBn ? 'প্রভাতি ও দিবা শিফট · সকাল ৮:০০ – বিকাল ৪:০০' : 'Morning & Day Shifts · 8:00 AM – 4:00 PM',
      image: '/images/primary-classroom.jpg',
      alt: 'Primary students raising hands in Dhaka classroom',
      points: isBn
        ? [
            'বাংলা ও ইংরেজি—উভয় ভার্সনেই আলাদা দক্ষ শিক্ষকমণ্ডলী',
            'অভিভাবক ও শিক্ষার্থীদের জন্য আলাদা নিরাপদ ডিজিটাল পোর্টাল',
            'নিয়মিত পরীক্ষা, ট্যাবুলেশন ও দ্বি-ভাষিক রিপোর্ট কার্ড',
          ]
        : [
            'Dedicated subject teachers across Bangla & English Version',
            'Daily Digital Diary & parent-controlled Kids PIN Portal',
            'Term exams, merit ranking & bilingual report cards',
          ],
    },
    bangla: {
      label: isBn ? 'বাংলা ভার্সন' : 'Bangla Version',
      badge: isBn ? 'মাধ্যম ০১ · NCTB' : 'Stream 01 · NCTB',
      title: isBn
        ? 'মাতৃভাষায় গভীর বোঝাপড়া ও আধুনিক দক্ষতা'
        : 'Deep Conceptual Mastery in Bangla Medium',
      desc: isBn
        ? 'এনসিটিবি অনুমোদিত বাংলা মাধ্যম পাঠ্যক্রম—শুদ্ধ বাংলা চর্চার পাশাপাশি বাস্তবমুখী ইংরেজি ও গণিত শিক্ষার সমন্বয়।'
        : 'National curriculum taught in Bangla with rich cultural grounding, strong literacy, and daily spoken English practice.',
      schedule: isBn ? 'প্লে থেকে ৫ম শ্রেণি · আলাদা সেকশন' : 'Play to Class 5 · Dedicated Sections',
      image: '/images/campus-art.jpg',
      alt: 'Students doing creative art together',
      points: isBn
        ? [
            'শুদ্ধ বাংলা উচ্চারণ, হাতের লেখা ও সৃজনশীল রচনা চর্চা',
            'সকল নোটিশ, রিপোর্ট কার্ড ও রসিদ বাংলায় উপলব্ধ',
            'বিনামূল্যে সহশিক্ষা কার্যক্রম ও সাংস্কৃতিক অনুষ্ঠান',
          ]
        : [
            'Strong Bangla literacy, handwriting & creative expression',
            'Native Bangla notices, receipts & report cards',
            'Cultural festivals, drawing & moral education',
          ],
    },
    english: {
      label: isBn ? 'ইংরেজি ভার্সন' : 'English Version',
      badge: isBn ? 'মাধ্যম ০২ · NCTB' : 'Stream 02 · NCTB',
      title: isBn
        ? 'বাংলাদেশের পাঠ্যক্রমে আন্তর্জাতিক ইংরেজি দক্ষতা'
        : 'Global English Fluency on National Curriculum',
      desc: isBn
        ? 'ইংরেজি মাধ্যমে এনসিটিবি পাঠ্যক্রম—যাতে শিক্ষার্থীরা সাবলীল ইংরেজি যোগাযোগ ও বাংলা সংস্কৃতি উভয়েই সমানভাবে এগিয়ে থাকে।'
        : 'NCTB curriculum delivered in English, empowering students to communicate fluently while staying proudly rooted in Bangladesh heritage.',
      schedule: isBn ? 'প্লে থেকে ৫ম শ্রেণি · আলাদা সেকশন' : 'Play to Class 5 · Dedicated Sections',
      image: '/images/hero-campus.jpg',
      alt: 'English version classroom at Advance International School',
      points: isBn
        ? [
            'প্রতিদিন Spoken English ও উচ্চারণ চর্চা',
            'বাংলা, গণিত ও বিজ্ঞানে সমান গুরুত্ব',
            'আন্তর্জাতিক মানের পরিচ্ছন্ন ও প্রযুক্তিবান্ধব শ্রেণিকক্ষ',
          ]
        : [
            'Daily spoken English & confident presentation practice',
            'Balanced excellence in Bangla, Math, Science & Ethics',
            'Modern, bright classrooms with structured parent updates',
          ],
    },
  };

  const current = tabs[active];

  return (
    <div className="space-y-8">
      {/* Pill Tab Bar */}
      <div className="flex flex-wrap justify-center gap-2">
        {(Object.keys(tabs) as TabKey[]).map((key) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActive(key)}
              className={`rounded-full px-5 py-2.5 text-xs font-bold transition sm:text-sm ${
                isActive
                  ? 'bg-brand-900 text-white shadow-md dark:bg-brand-500 dark:text-slate-950'
                  : 'border surface text-muted hover:border-brand-500 hover:text-brand-700 dark:hover:text-brand-300'
              }`}
            >
              {tabs[key].label}
            </button>
          );
        })}
      </div>

      {/* Showcase Panel */}
      <div className="overflow-hidden rounded-[2.25rem] border surface shadow-soft">
        <div className="grid lg:grid-cols-12">
          <div className="relative overflow-hidden lg:col-span-6">
            <img
              src={current.image}
              alt={current.alt}
              className="aspect-[4/3] h-full w-full object-cover transition duration-500"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-950/50 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-black/10" />
            <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-bold text-brand-900 shadow-sm backdrop-blur dark:bg-slate-900/90 dark:text-emerald-200">
              <Clock className="h-3.5 w-3.5 text-gold-500" />
              {current.schedule}
            </div>
          </div>

          <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6 lg:p-12">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-gold-400/20 px-3 py-1 text-[11px] font-bold text-gold-600 dark:text-gold-400">
              <Sparkles className="h-3 w-3" />
              {current.badge}
            </span>
            <h3
              className={`mt-4 text-2xl font-bold leading-tight sm:text-3xl ${
                isBn ? 'font-bn' : 'font-display'
              }`}
            >
              {current.title}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">{current.desc}</p>

            <ul className="mt-6 space-y-2.5 text-sm">
              {current.points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <NavLink
                href={`/${locale}/admission`}
                className="inline-flex items-center gap-2 rounded-2xl bg-brand-700 px-6 py-3 text-xs font-bold text-white shadow-sm hover:bg-brand-800 transition sm:text-sm"
              >
                {isBn ? 'ভর্তির তথ্য জানুন' : 'Explore Admissions'}
                <ArrowRight className="h-4 w-4" />
              </NavLink>
              <NavLink
                href={`/${locale}/contact`}
                className="inline-flex items-center gap-2 rounded-2xl border surface px-5 py-3 text-xs font-bold hover:border-brand-500 transition sm:text-sm"
              >
                {isBn ? 'ক্যাম্পাস ভিজিট করুন' : 'Book a Campus Tour'}
              </NavLink>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
