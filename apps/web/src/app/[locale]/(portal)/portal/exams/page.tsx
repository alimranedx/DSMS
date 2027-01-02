'use client';

import { useEffect, useState, use } from 'react';
import { Award, Check, Eye, EyeOff, Loader2, Pencil, Plus, Save, X } from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

interface ExamRow {
  id: string;
  nameEn: string;
  nameBn: string;
  termCode: string;
  startDate?: string | null;
  isPublished: boolean;
  _count: { marks: number };
}

interface MarkRow {
  studentId: string;
  studentCode: string;
  nameEn: string;
  nameBn: string;
  rollNumber: number | null;
  writtenMarks: number;
  oralMarks: number;
  ctMarks: number;
  totalMarks: number;
  grade: string;
  gpa: number;
}

export default function ExamsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.EXAMS_SETUP_MANAGE);
  const canPublish = hasPermission(PERMISSIONS.EXAMS_RESULT_PUBLISH);
  const canEnter = hasPermission(PERMISSIONS.EXAMS_MARKS_ENTER);

  const [exams, setExams] = useState<ExamRow[]>([]);
  const [sections, setSections] = useState<Array<{ id: string; name: string; classLevel: { nameEn: string } }>>([]);
  const [subjects, setSubjects] = useState<Array<{ id: string; nameEn: string }>>([]);
  const [examId, setExamId] = useState('');
  const [sectionId, setSectionId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [sheet, setSheet] = useState<MarkRow[]>([]);
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState(false);
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [form, setForm] = useState({ nameEn: '', nameBn: '', termCode: 'HALF_YEARLY', startDate: '' });
  const [error, setError] = useState('');
  const [savingMarks, setSavingMarks] = useState(false);
  const [savingExam, setSavingExam] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const loadExams = () => {
    apiFetch<ExamRow[]>('/erp/exams').then((list) => {
      setExams(list);
      if (!examId && list[0]) setExamId(list[0].id);
    }).catch(() => {});
  };

  useEffect(() => {
    loadExams();
    apiFetch<{ sections: typeof sections; subjects: typeof subjects }>('/erp/academics').then((d) => {
      setSections(d.sections);
      setSubjects(d.subjects);
      if (d.sections[0]) setSectionId(d.sections[0].id);
      if (d.subjects[0]) setSubjectId(d.subjects[0].id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!examId || !sectionId || !subjectId) return;
    apiFetch<MarkRow[]>(`/erp/exams/${examId}/marks?sectionId=${sectionId}&subjectId=${subjectId}`)
      .then(setSheet)
      .catch(() => setSheet([]));
  }, [examId, sectionId, subjectId]);

  const updateMark = (studentId: string, field: 'writtenMarks' | 'oralMarks' | 'ctMarks', val: number) => {
    setSheet((prev) =>
      prev.map((r) => (r.studentId === studentId ? { ...r, [field]: val } : r)),
    );
    setSaved(false);
  };

  const saveMarks = async () => {
    setError('');
    setSavingMarks(true);
    try {
      await apiFetch(`/erp/exams/${examId}/marks/bulk`, {
        method: 'POST',
        body: JSON.stringify({
          sectionId,
          subjectId,
          fullMarks: 100,
          items: sheet.map((r) => ({
            studentId: r.studentId,
            writtenMarks: r.writtenMarks,
            oralMarks: r.oralMarks,
            ctMarks: r.ctMarks,
          })),
        }),
      });
      const refreshed = await apiFetch<MarkRow[]>(`/erp/exams/${examId}/marks?sectionId=${sectionId}&subjectId=${subjectId}`);
      setSheet(refreshed);
      setSaved(true);
      loadExams();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save marks');
    } finally {
      setSavingMarks(false);
    }
  };

  const openCreateExam = () => {
    setError('');
    setEditingExamId(null);
    setForm({ nameEn: '', nameBn: '', termCode: 'HALF_YEARLY', startDate: '' });
    setOpen(true);
  };

  const openEditExam = (ex: ExamRow) => {
    setError('');
    setEditingExamId(ex.id);
    setForm({
      nameEn: ex.nameEn,
      nameBn: ex.nameBn,
      termCode: ex.termCode,
      startDate: ex.startDate ? ex.startDate.slice(0, 10) : '',
    });
    setOpen(true);
  };

  const saveExam = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavingExam(true);
    try {
      await apiFetch(editingExamId ? `/erp/exams/${editingExamId}` : '/erp/exams', {
        method: editingExamId ? 'PATCH' : 'POST',
        body: JSON.stringify(form),
      });
      setOpen(false);
      setEditingExamId(null);
      setForm({ nameEn: '', nameBn: '', termCode: 'HALF_YEARLY', startDate: '' });
      loadExams();
    } catch (err) {
      setError(err instanceof Error ? err.message : (isBn ? 'পরীক্ষা সংরক্ষণ করা যায়নি।' : 'Failed to save exam'));
    } finally {
      setSavingExam(false);
    }
  };

  const togglePub = async (ex: ExamRow) => {
    setError('');
    setTogglingId(ex.id);
    try {
      await apiFetch(`/erp/exams/${ex.id}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ isPublished: !ex.isPublished }),
      });
      loadExams();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update publish status');
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <Award className="h-6 w-6 text-brand-600" />
            {isBn ? 'পরীক্ষা ও GPA 5.0 রেজাল্ট' : 'Exams & BD GPA 5.0 Results'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn ? 'Written + Oral + CT নম্বর দিন — অটো গ্রেড (A+ থেকে F) ও GPA হিসাব হবে।' : 'Auto-calculates Bangladesh GPA 5.0 grades (A+ to F) on save.'}
          </p>
        </div>
        {canManage && (
          <button type="button" onClick={openCreateExam} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-xs font-bold text-white">
            <Plus className="h-4 w-4" /> {isBn ? 'নতুন পরীক্ষা' : 'Create Exam'}
          </button>
        )}
      </div>

      {/* Exam List */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {exams.map((ex) => (
          <div key={ex.id} onClick={() => setExamId(ex.id)} className={`cursor-pointer rounded-2xl border p-4 transition ${examId === ex.id ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-950/30' : 'surface'}`}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-sm font-extrabold">{isBn ? ex.nameBn : ex.nameEn}</div>
                <div className="text-[11px] text-muted">{ex.termCode} · {ex._count.marks} marks</div>
              </div>
              <div className="flex items-center gap-1">
                {canManage && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditExam(ex);
                    }}
                    className="rounded-lg border surface p-1 hover:border-brand-500"
                    title={isBn ? 'পরীক্ষা এডিট' : 'Edit exam'}
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                )}
                {canPublish && (
                  <button
                    type="button"
                    disabled={togglingId === ex.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePub(ex);
                    }}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold disabled:opacity-60 ${ex.isPublished ? 'bg-brand-600 text-white' : 'surface-muted text-muted'}`}
                  >
                    {togglingId === ex.id ? <Loader2 className="h-3 w-3 animate-spin" /> : ex.isPublished ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    {ex.isPublished ? (isBn ? 'প্রকাশিত' : 'Published') : (isBn ? 'খসড়া' : 'Draft')}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Marks Entry Controls */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শ্রেণি ও সেকশন' : 'Class & Section'}</label>
            <select value={sectionId} onChange={(e) => setSectionId(e.target.value)} className="rounded-xl border surface px-3 py-2 text-xs font-bold">
              {sections.map((s) => <option key={s.id} value={s.id}>{s.classLevel.nameEn} - {s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বিষয়' : 'Subject'}</label>
            <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="rounded-xl border surface px-3 py-2 text-xs font-bold">
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.nameEn}</option>)}
            </select>
          </div>
        </div>
        {canEnter && (
          <button type="button" onClick={saveMarks} disabled={savingMarks || sheet.length === 0} className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
            {savingMarks ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {savingMarks ? (isBn ? 'সেভ হচ্ছে...' : 'Saving...') : (isBn ? 'নম্বর সেভ ও GPA হিসাব করুন' : 'Save Marks & Compute GPA')}
          </button>
        )}
      </div>

      {!open && error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-brand-200 bg-brand-50 p-3 text-xs font-bold text-brand-800 dark:border-brand-900 dark:bg-brand-950/40 dark:text-brand-300">
          <Check className="h-4 w-4" /> Marks saved & GPA calculated!
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border surface shadow-card">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="surface-muted text-[11px] uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Student</th>
              <th className="px-3 py-3 text-center">Written</th>
              <th className="px-3 py-3 text-center">Oral</th>
              <th className="px-3 py-3 text-center">CT</th>
              <th className="px-3 py-3 text-center">Total</th>
              <th className="px-3 py-3 text-center">Grade</th>
              <th className="px-3 py-3 text-center">GPA</th>
            </tr>
          </thead>
          <tbody className="divide-y dark:divide-slate-800">
            {sheet.map((r) => (
              <tr key={r.studentId}>
                <td className="px-4 py-3 font-bold">{isBn ? r.nameBn : r.nameEn}</td>
                <td className="px-3 py-2 text-center"><input type="number" min={0} max={100} value={r.writtenMarks} onChange={(e) => updateMark(r.studentId, 'writtenMarks', Number(e.target.value))} className="w-16 rounded-lg border surface px-2 py-1 text-center text-xs" /></td>
                <td className="px-3 py-2 text-center"><input type="number" min={0} max={50} value={r.oralMarks} onChange={(e) => updateMark(r.studentId, 'oralMarks', Number(e.target.value))} className="w-16 rounded-lg border surface px-2 py-1 text-center text-xs" /></td>
                <td className="px-3 py-2 text-center"><input type="number" min={0} max={50} value={r.ctMarks} onChange={(e) => updateMark(r.studentId, 'ctMarks', Number(e.target.value))} className="w-16 rounded-lg border surface px-2 py-1 text-center text-xs" /></td>
                <td className="px-3 py-3 text-center font-bold">{r.writtenMarks + r.oralMarks + r.ctMarks}</td>
                <td className="px-3 py-3 text-center font-extrabold text-brand-700 dark:text-brand-300">{r.grade}</td>
                <td className="px-3 py-3 text-center font-bold">{r.gpa.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={saveExam} className="max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">{editingExamId ? (isBn ? 'পরীক্ষা সম্পাদনা করুন' : 'Edit Exam') : (isBn ? 'নতুন পরীক্ষা তৈরি করুন' : 'Create Exam')}</h2><button type="button" onClick={() => { setError(''); setOpen(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'পরীক্ষার নাম (ইংরেজি) *' : 'Exam Name (English) *'}</label>
              <input required placeholder="e.g. Final Examination 2027" value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'পরীক্ষার নাম (বাংলা) *' : 'Exam Name (বাংলা) *'}</label>
              <input required placeholder="যেমন: বার্ষিক পরীক্ষা ২০২৭" value={form.nameBn} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'টার্ম *' : 'Exam Term *'}</label>
              <select value={form.termCode} onChange={(e) => setForm({ ...form, termCode: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                <option value="TERM_1">{isBn ? 'প্রথম সাময়িক (1st Term)' : '1st Term'}</option>
                <option value="MID_TERM">{isBn ? 'মধ্য সাময়িক (Mid-Term)' : 'Mid-Term'}</option>
                <option value="HALF_YEARLY">{isBn ? 'অর্ধবার্ষিক (Half-Yearly)' : 'Half-Yearly'}</option>
                <option value="FINAL">{isBn ? 'বার্ষিক পরীক্ষা (Final)' : 'Final / Annual'}</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শুরুর তারিখ' : 'Start Date'}</label>
              <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
            </div>
            <button type="submit" disabled={savingExam} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {savingExam && <Loader2 className="h-4 w-4 animate-spin" />}
              {savingExam ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : editingExamId ? (isBn ? 'পরিবর্তন সেভ করুন' : 'Save Changes') : (isBn ? 'পরীক্ষা তৈরি করুন' : 'Create Exam')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
