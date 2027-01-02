'use client';

import { useEffect, useState, use } from 'react';
import { Award, Loader2, Printer, Search, Sparkles } from 'lucide-react';
import type { Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';

interface ExamOpt {
  id: string;
  nameEn: string;
  nameBn: string;
}

interface LookupResult {
  student: {
    studentCode: string;
    nameEn: string;
    nameBn: string;
    classNameEn: string;
    classNameBn: string;
    sectionName: string;
    versionCode: string;
    rollNumber: number | null;
  };
  exam: { nameEn: string; nameBn: string };
  marks: Array<{
    subjectNameEn: string;
    subjectNameBn: string;
    writtenMarks: number;
    oralMarks: number;
    ctMarks: number;
    totalMarks: number;
    fullMarks: number;
    grade: string;
    gpa: number;
  }>;
  summary: { totalObtained: number; totalFull: number; averageGpa: number; status: string };
  rubric: {
    handwriting: string;
    rhymes: string;
    speaking: string;
    manners: string;
    hygiene: string;
    art: string;
    participation: string;
    teacherNote: string | null;
  } | null;
}

export default function PublicResultsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';

  const [exams, setExams] = useState<ExamOpt[]>([]);
  const [examsLoading, setExamsLoading] = useState(true);
  const [examId, setExamId] = useState('');
  const [studentCode, setStudentCode] = useState('');
  const [dob, setDob] = useState('');
  const [result, setResult] = useState<LookupResult | null>(null);
  const [error, setError] = useState('');
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    setExamsLoading(true);
    apiFetch<ExamOpt[]>('/public/results/exams')
      .then((list) => {
        setExams(list);
        if (list[0]) setExamId(list[0].id);
      })
      .catch(() => {})
      .finally(() => setExamsLoading(false));
  }, []);

  const search = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setSearching(true);
    try {
      const data = await apiFetch<LookupResult>(
        `/public/results/lookup?studentCode=${encodeURIComponent(studentCode)}&examId=${encodeURIComponent(examId)}&dob=${encodeURIComponent(dob)}`,
      );
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No published result found');
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border surface p-6 shadow-soft sm:p-10 print:hidden">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/20 px-3 py-1 text-xs font-bold text-gold-600 dark:text-gold-400">
          <Award className="h-3.5 w-3.5" />
          {isBn ? 'অনলাইন রেজাল্ট পোর্টাল' : 'Online Result Lookup'}
        </span>
        <h1 className={`mt-3 text-3xl font-bold ${isBn ? 'font-bn' : 'font-display'}`}>
          {isBn ? 'প্রকাশিত পরীক্ষার ফলাফল দেখুন' : 'Check Published Exam Results'}
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          {isBn
            ? 'নিরাপত্তার জন্য শিক্ষার্থীর Student ID, পরীক্ষা ও জন্ম তারিখ প্রদান করুন।'
            : 'Enter Student ID, Exam, and Date of Birth for privacy-protected result lookup.'}
        </p>

        <form onSubmit={search} className="mt-6 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="res-code" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
              {isBn ? 'শিক্ষার্থী আইডি (Student ID) *' : 'Student ID *'}
            </label>
            <input id="res-code" required placeholder="AIS-2027-EV-501" value={studentCode} onChange={(e) => setStudentCode(e.target.value.toUpperCase())} className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm font-mono uppercase outline-none focus:border-brand-500" />
          </div>
          <div>
            <label htmlFor="res-exam" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
              {isBn ? 'পরীক্ষা *' : 'Examination *'}
            </label>
            <select id="res-exam" required value={examId} disabled={examsLoading} onChange={(e) => setExamId(e.target.value)} className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 disabled:opacity-60">
              {examsLoading && <option value="">{isBn ? 'পরীক্ষা লোড হচ্ছে...' : 'Loading exams...'}</option>}
              {exams.map((ex) => <option key={ex.id} value={ex.id}>{isBn ? ex.nameBn : ex.nameEn}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="res-dob" className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
              {isBn ? 'শিক্ষার্থীর জন্ম তারিখ *' : 'Student Date of Birth *'}
            </label>
            <input id="res-dob" type="date" required value={dob} onChange={(e) => setDob(e.target.value)} className="w-full rounded-xl border surface px-3.5 py-2.5 text-sm outline-none focus:border-brand-500" />
          </div>
          <button type="submit" disabled={searching} className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-bold text-white hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-75 sm:col-span-3 transition">
            {searching ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {isBn ? 'ফলাফল খোঁজা হচ্ছে...' : 'Checking result...'}
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                {isBn ? 'ফলাফল খুঁজুন' : 'View Report Card'}
              </>
            )}
          </button>
        </form>

        {error && <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">{error}</div>}
      </div>

      {result && (
        <div className="rounded-[2rem] border-2 border-brand-700/30 surface p-6 shadow-soft sm:p-10">
          <div className="border-b pb-5 text-center dark:border-slate-800">
            <div className="text-xs font-extrabold uppercase tracking-widest text-brand-700 dark:text-brand-400">
              {isBn ? 'অ্যাডভান্স ইন্টারন্যাশনাল স্কুল' : 'Advance International School'}
            </div>
            <h2 className={`mt-1 text-2xl font-bold ${isBn ? 'font-bn' : 'font-display'}`}>
              {isBn ? result.exam.nameBn : result.exam.nameEn}
            </h2>
            <div className="mt-2 text-sm font-semibold">
              {isBn ? result.student.nameBn : result.student.nameEn} ({result.student.studentCode})
            </div>
            <div className="text-xs text-muted">
              {isBn ? result.student.classNameBn : result.student.classNameEn} ({result.student.sectionName}) · {result.student.versionCode} · Roll: {result.student.rollNumber ?? '—'}
            </div>
          </div>

          {result.marks.length > 0 && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="surface-muted text-xs uppercase tracking-wider text-muted">
                  <tr>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-3 py-3 text-center">Written</th>
                    <th className="px-3 py-3 text-center">Oral</th>
                    <th className="px-3 py-3 text-center">CT</th>
                    <th className="px-3 py-3 text-center">Total</th>
                    <th className="px-3 py-3 text-center">Grade</th>
                    <th className="px-3 py-3 text-center">GPA</th>
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-slate-800">
                  {result.marks.map((m) => (
                    <tr key={m.subjectNameEn}>
                      <td className="px-4 py-3 font-bold">{isBn ? m.subjectNameBn : m.subjectNameEn}</td>
                      <td className="px-3 py-3 text-center">{m.writtenMarks}</td>
                      <td className="px-3 py-3 text-center">{m.oralMarks}</td>
                      <td className="px-3 py-3 text-center">{m.ctMarks}</td>
                      <td className="px-3 py-3 text-center font-bold">{m.totalMarks}/{m.fullMarks}</td>
                      <td className="px-3 py-3 text-center font-extrabold text-brand-700">{m.grade}</td>
                      <td className="px-3 py-3 text-center font-bold">{m.gpa.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-950 p-5 text-white">
                <div>
                  <div className="text-xs text-emerald-200">Total Marks</div>
                  <div className="text-xl font-extrabold">{result.summary.totalObtained} / {result.summary.totalFull}</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-emerald-200">Overall GPA</div>
                  <div className="text-3xl font-extrabold text-gold-300">{result.summary.averageGpa.toFixed(2)}</div>
                </div>
                <span className={`rounded-full px-4 py-1.5 text-xs font-extrabold ${result.summary.status === 'PASSED' ? 'bg-emerald-500 text-slate-950' : 'bg-rose-500 text-white'}`}>
                  {result.summary.status}
                </span>
              </div>
            </div>
          )}

          {result.rubric && (
            <div className="mt-6 rounded-2xl border surface-muted p-5">
              <h3 className="flex items-center gap-1.5 text-sm font-extrabold">
                <Sparkles className="h-4 w-4 text-gold-500" />
                {isBn ? 'প্রারম্ভিক মূল্যায়ন (Play–KG Rubric)' : 'Early Years Competency Rubric'}
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
                {(['handwriting', 'rhymes', 'speaking', 'manners', 'hygiene', 'art', 'participation'] as const).map((k) => (
                  <div key={k} className="rounded-xl border surface p-2.5">
                    <div className="capitalize text-muted">{k}</div>
                    <div className="font-bold text-brand-700 dark:text-brand-300">{result.rubric![k].replace(/_/g, ' ')}</div>
                  </div>
                ))}
              </div>
              {result.rubric.teacherNote && <p className="mt-3 text-xs italic text-muted">“{result.rubric.teacherNote}”</p>}
            </div>
          )}

          <div className="mt-6 text-right print:hidden">
            <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-xs font-bold text-white">
              <Printer className="h-4 w-4" /> {isBn ? 'রিপোর্ট কার্ড প্রিন্ট করুন' : 'Print Report Card'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
