'use client';

import { useEffect, useState, use } from 'react';
import { CalendarCheck, Loader2, Pencil, Plus, Trash2, X } from 'lucide-react';
import { PERMISSIONS, type Locale } from '@ais/shared';
import { apiFetch } from '@/lib/api';
import { useAuth } from '@/components/auth-provider';

const DAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU'] as const;

interface SlotRow {
  id: string;
  sectionId?: string;
  subjectId?: string;
  teacherUserId?: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  roomNumber: string | null;
  subject: { id?: string; nameEn: string; nameBn: string };
  teacher: { id?: string; fullName: string };
}

export default function RoutinePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = use(params);
  const locale: Locale = raw === 'bn' ? 'bn' : 'en';
  const isBn = locale === 'bn';
  const { hasPermission } = useAuth();
  const canManage = hasPermission(PERMISSIONS.ACADEMIC_ROUTINE_MANAGE);

  const [sections, setSections] = useState<Array<{ id: string; name: string; classLevel: { nameEn: string; nameBn?: string }; version?: { nameEn: string; code?: string } }>>([]);
  const [subjects, setSubjects] = useState<Array<{ id: string; nameEn: string; nameBn?: string }>>([]);
  const [staff, setStaff] = useState<Array<{ id: string; fullName: string }>>([]);
  const [sectionId, setSectionId] = useState('');
  const [slots, setSlots] = useState<SlotRow[]>([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState({ subjectId: '', teacherUserId: '', dayOfWeek: 'SUN', startTime: '08:00', endTime: '08:40', roomNumber: '' });

  const loadSlots = (sid = sectionId) => {
    if (!sid) return;
    apiFetch<SlotRow[]>(`/b2/routine?sectionId=${sid}`)
      .then(setSlots)
      .catch((err) => setError(err instanceof Error ? err.message : (isBn ? 'রুটিন লোড করা যায়নি।' : 'Failed to load routine.')));
  };

  useEffect(() => {
    apiFetch<{ sections: typeof sections; subjects: typeof subjects }>('/erp/academics').then((d) => {
      setSections(d.sections);
      setSubjects(d.subjects);
      const firstSec = d.sections[0]?.id || '';
      setSectionId((prev) => prev || firstSec);
      setForm((p) => ({ ...p, subjectId: p.subjectId || d.subjects[0]?.id || '' }));
    }).catch(() => {});
    if (canManage) {
      apiFetch<typeof staff>('/erp/staff').then((st) => {
        setStaff(st);
        setForm((p) => ({ ...p, teacherUserId: p.teacherUserId || st[0]?.id || '' }));
      }).catch(() => {});
    }
  }, [canManage]);

  useEffect(() => {
    if (sectionId) loadSlots(sectionId);
  }, [sectionId]);

  const openAdd = () => {
    setError('');
    setEditingId(null);
    setForm((p) => ({
      subjectId: p.subjectId || subjects[0]?.id || '',
      teacherUserId: p.teacherUserId || staff[0]?.id || '',
      dayOfWeek: 'SUN',
      startTime: '08:00',
      endTime: '08:40',
      roomNumber: '',
    }));
    setOpen(true);
  };

  const openEdit = (slot: SlotRow) => {
    setError('');
    setEditingId(slot.id);
    setForm({
      subjectId: slot.subjectId || slot.subject.id || subjects[0]?.id || '',
      teacherUserId: slot.teacherUserId || slot.teacher.id || staff[0]?.id || '',
      dayOfWeek: slot.dayOfWeek,
      startTime: slot.startTime,
      endTime: slot.endTime,
      roomNumber: slot.roomNumber ?? '',
    });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await apiFetch(editingId ? `/b2/routine/${editingId}` : '/b2/routine', {
        method: editingId ? 'PATCH' : 'POST',
        body: JSON.stringify({ sectionId, ...form }),
      });
      setOpen(false);
      setEditingId(null);
      loadSlots();
    } catch (err) {
      setError(err instanceof Error ? err.message : (isBn ? 'রুটিন কনফ্লিক্ট পাওয়া গেছে।' : 'Conflict detected'));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (slot: SlotRow) => {
    setError('');
    const ok = window.confirm(
      isBn
        ? `${slot.dayOfWeek} (${slot.startTime}–${slot.endTime}) "${slot.subject.nameBn}" পিরিয়ডটি মুছে ফেলতে চান?`
        : `Delete ${slot.dayOfWeek} ${slot.startTime}–${slot.endTime} "${slot.subject.nameEn}" slot?`,
    );
    if (!ok) return;
    setDeletingId(slot.id);
    try {
      await apiFetch(`/b2/routine/${slot.id}`, { method: 'DELETE' });
      loadSlots();
    } catch (err) {
      setError(err instanceof Error ? err.message : (isBn ? 'পিরিয়ড মুছে ফেলা যায়নি।' : 'Failed to delete slot.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold">
            <CalendarCheck className="h-6 w-6 text-brand-600" />
            {isBn ? 'ক্লাস রুটিন ও টাইমটেবিল' : 'Class Routine & Timetable'}
          </h1>
          <p className="text-xs text-muted sm:text-sm">
            {isBn ? 'একই সময়ে একজন শিক্ষকের ডাবল ক্লাস স্বয়ংক্রিয়ভাবে ব্লক হয়।' : 'Built-in teacher double-booking conflict protection.'}
            <span className="ml-2 inline-block rounded-full bg-gold-400/20 px-2.5 py-0.5 text-[10px] font-bold text-gold-600 dark:text-gold-400">
              {isBn ? 'শুক্র–শনি: সাপ্তাহিক ছুটি' : 'Fri–Sat: Weekend'}
            </span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={sectionId}
            onChange={(e) => setSectionId(e.target.value)}
            aria-label={isBn ? 'শ্রেণি ও সেকশন নির্বাচন' : 'Select class and section'}
            className="min-w-[210px] rounded-xl border surface px-3.5 py-2 text-xs font-bold sm:text-sm"
          >
            {sections.map((s) => (
              <option key={s.id} value={s.id}>
                {isBn ? (s.classLevel.nameBn || s.classLevel.nameEn) : s.classLevel.nameEn} — {s.name}
                {s.version?.code ? ` (${s.version.code})` : ''}
              </option>
            ))}
          </select>
          {canManage && (
            <button type="button" onClick={openAdd} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-xs font-bold text-white hover:bg-brand-700 sm:text-sm">
              <Plus className="h-4 w-4" /> {isBn ? 'পিরিয়ড যোগ' : 'Add Slot'}
            </button>
          )}
        </div>
      </div>

      {!open && error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}

      <div className="grid gap-4 md:grid-cols-5">
        {DAYS.map((day) => {
          const daySlots = slots.filter((s) => s.dayOfWeek === day);
          return (
            <div key={day} className="rounded-2xl border surface p-4 shadow-card">
              <div className="mb-3 border-b pb-2 text-xs font-extrabold uppercase tracking-wider text-brand-700 dark:text-brand-400 dark:border-slate-800">{day}</div>
              <div className="space-y-2">
                {daySlots.length === 0 ? (
                  <p className="text-[11px] text-muted">{isBn ? 'কোনো পিরিয়ড নেই' : 'No periods'}</p>
                ) : (
                  daySlots.map((slot) => (
                    <div key={slot.id} className="rounded-xl surface-muted p-2.5 text-xs">
                      <div className="flex items-start justify-between">
                        <span className="font-mono text-[10px] font-bold text-brand-700 dark:text-brand-300">{slot.startTime}–{slot.endTime}</span>
                        {canManage && (
                          <div className="flex gap-1">
                            <button type="button" onClick={() => openEdit(slot)} className="text-muted hover:text-brand-600" title={isBn ? 'এডিট' : 'Edit'}><Pencil className="h-3 w-3" /></button>
                            <button type="button" onClick={() => remove(slot)} disabled={deletingId === slot.id} className="text-rose-500 disabled:opacity-50" title={isBn ? 'মুছুন' : 'Delete'}>
                              {deletingId === slot.id ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="mt-1 font-bold">{isBn ? slot.subject.nameBn : slot.subject.nameEn}</div>
                      <div className="text-[10px] text-muted">{slot.teacher.fullName}{slot.roomNumber ? ` · ${isBn ? 'রুম' : 'Rm'} ${slot.roomNumber}` : ''}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 !m-0 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <form onSubmit={submit} className="max-h-[92vh] w-full max-w-md space-y-3 overflow-y-auto rounded-3xl border surface p-6 shadow-2xl">
            <div className="flex items-center justify-between"><h2 className="font-extrabold">{editingId ? (isBn ? 'পিরিয়ড সম্পাদনা করুন' : 'Edit Routine Period') : (isBn ? 'রুটিনে পিরিয়ড যোগ করুন' : 'Add Routine Period')}</h2><button type="button" onClick={() => { setError(''); setOpen(false); }}><X className="h-5 w-5" /></button></div>
            {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">{error}</div>}
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বার *' : 'Day of Week *'}</label>
              <select value={form.dayOfWeek} onChange={(e) => setForm({ ...form, dayOfWeek: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'বিষয় *' : 'Subject *'}</label>
              <select value={form.subjectId} onChange={(e) => setForm({ ...form, subjectId: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                {subjects.map((s) => <option key={s.id} value={s.id}>{isBn ? (s.nameBn || s.nameEn) : s.nameEn}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শিক্ষক *' : 'Teacher *'}</label>
              <select value={form.teacherUserId} onChange={(e) => setForm({ ...form, teacherUserId: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm">
                {staff.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শুরুর সময় *' : 'Start Time *'}</label>
                <input type="time" required value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'শেষের সময় *' : 'End Time *'}</label>
                <input type="time" required value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
            </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 dark:text-slate-200">{isBn ? 'রুম নম্বর (ঐচ্ছিক)' : 'Room Number (optional)'}</label>
                <input placeholder="e.g. 204" value={form.roomNumber} onChange={(e) => setForm({ ...form, roomNumber: e.target.value })} className="w-full rounded-xl border surface px-3 py-2 text-sm" />
              </div>
            <button type="submit" disabled={saving} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-60 transition">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? (isBn ? 'সংরক্ষণ হচ্ছে...' : 'Saving...') : (isBn ? 'পিরিয়ড সংরক্ষণ করুন' : 'Save Slot')}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
