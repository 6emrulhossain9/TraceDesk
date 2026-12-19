'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import { Button, EmptyState, FieldLabel, Input, Modal, PageHeader, Select } from '@/components/ui-primitives';
import { computeHabitStreak } from '@/lib/domain';

function HabitsContent() {
  const { data, createRecord, deleteRecord, pushToast } = useWorkspace();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [cadence, setCadence] = useState<'Daily' | 'Weekdays' | 'Weekly'>('Daily');
  const [targetPerWeek, setTargetPerWeek] = useState(5);

  const todayIso = new Date().toISOString().slice(0, 10);
  const last7Days = useMemo(() => {
    const out: Array<{ iso: string; label: string }> = [];
    const base = new Date(`${todayIso}T00:00:00Z`);
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(base);
      d.setUTCDate(d.getUTCDate() - i);
      out.push({
        iso: d.toISOString().slice(0, 10),
        label: d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' }).slice(0, 2),
      });
    }
    return out;
  }, [todayIso]);

  const isCompleted = (habitId: string, entryDate: string) =>
    data.habitEntries.some((e) => e.habitId === habitId && e.entryDate === entryDate && e.completed);

  const handleToggleDay = async (habitId: string, entryDate: string) => {
    const existing = data.habitEntries.find((e) => e.habitId === habitId && e.entryDate === entryDate);
    if (existing && existing.completed) {
      await deleteRecord('habitEntries', existing.id);
    } else {
      await createRecord('habitEntries', { habitId, entryDate, completed: true });
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await createRecord('habits', {
      name: name.trim(),
      description: description.trim(),
      cadence,
      targetPerWeek: Number(targetPerWeek) || 5,
    });
    setName('');
    setDescription('');
    setModalOpen(false);
    pushToast('Habit added.');
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/productivity" className="inline-flex items-center gap-1.5 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] mb-4">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Productivity
        </Link>
        <PageHeader
          title="Habit Tracker"
          description="Prioritize steady consistency over burnout. Check off completed days across your rolling 7-day window."
          actions={
            <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              New habit
            </Button>
          }
        />
      </div>

      {data.habits.length === 0 ? (
        <EmptyState
          title="No habits tracked"
          description="Add sustainable study habits such as one focused lab block or one technical note per day."
          action={<Button variant="primary" onClick={() => setModalOpen(true)}>Create first habit</Button>}
        />
      ) : (
        <div className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="border-b border-[var(--td-border)] bg-[var(--td-surface-subtle)] text-xs text-[var(--td-ink-muted)]">
              <tr>
                <th className="py-3 px-4 text-left">Habit</th>
                {last7Days.map((d) => (
                  <th key={d.iso} className="py-3 px-2 text-center font-mono-data">{d.label}</th>
                ))}
                <th className="py-3 px-4 text-right">Streak</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--td-border)]">
              {data.habits.map((h) => (
                <tr key={h.id}>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-[var(--td-ink)]">{h.name}</div>
                    <div className="text-xs text-[var(--td-ink-muted)]">{h.cadence} · {h.targetPerWeek}x/week</div>
                  </td>
                  {last7Days.map((d) => {
                    const done = isCompleted(h.id, d.iso);
                    return (
                      <td key={d.iso} className="py-3 px-2 text-center">
                        <button
                          type="button"
                          onClick={() => void handleToggleDay(h.id, d.iso)}
                          aria-label={`Toggle ${h.name} on ${d.iso}`}
                          className={`w-7 h-7 mx-auto rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
                            done
                              ? 'bg-[var(--td-primary)] border-[var(--td-primary)] text-white'
                              : 'bg-[var(--td-bg)] border-[var(--td-border)] hover:border-[var(--td-accent)]'
                          }`}
                        >
                          {done && <Check className="w-3.5 h-3.5" />}
                        </button>
                      </td>
                    );
                  })}
                  <td className="py-3 px-4 text-right font-mono-data text-xs text-[var(--td-primary)]">
                    {computeHabitStreak(h.id, data.habitEntries, todayIso)}d
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => void deleteRecord('habits', h.id)}
                      aria-label={`Delete habit ${h.name}`}
                      className="text-[var(--td-ink-subtle)] hover:text-[var(--td-danger)] cursor-pointer p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create habit" maxWidth="max-w-md">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel htmlFor="hb-name" required>Habit name</FieldLabel>
            <Input id="hb-name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="45m focused lab block" />
          </div>
          <div>
            <FieldLabel htmlFor="hb-desc">Description</FieldLabel>
            <Input id="hb-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="hb-cad">Cadence</FieldLabel>
              <Select id="hb-cad" value={cadence} onChange={(e) => setCadence(e.target.value as 'Daily' | 'Weekdays' | 'Weekly')}>
                <option value="Daily">Daily</option>
                <option value="Weekdays">Weekdays</option>
                <option value="Weekly">Weekly</option>
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="hb-tgt">Target / week</FieldLabel>
              <Input id="hb-tgt" type="number" min={1} max={7} value={targetPerWeek} onChange={(e) => setTargetPerWeek(Number(e.target.value))} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save habit</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function HabitsPage() {
  return (
    <AppShell>
      <HabitsContent />
    </AppShell>
  );
}
