'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckSquare, Plus, Square, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import { Button, EmptyState, FieldLabel, Input, Modal, PageHeader, Select, Textarea } from '@/components/ui-primitives';
import { calculateGoalProgressFromMilestones } from '@/lib/domain';
import type { GoalHorizon } from '@/lib/types';

function GoalsContent() {
  const { data, createRecord, updateRecord, deleteRecord, pushToast } = useWorkspace();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [horizon, setHorizon] = useState<GoalHorizon>('Monthly');
  const [targetDate, setTargetDate] = useState('');
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await createRecord('goals', {
      title: title.trim(),
      description: description.trim(),
      horizon,
      targetDate,
      progress: 0,
      milestones: [],
      status: 'Active',
    });
    setTitle('');
    setDescription('');
    setTargetDate('');
    setModalOpen(false);
    pushToast('Goal created.');
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/productivity" className="inline-flex items-center gap-1.5 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] mb-4">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Productivity
        </Link>
        <PageHeader
          title="Goals & Milestones"
          description="Set daily, weekly, monthly, and long-term targets tracked through concrete milestones."
          actions={
            <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              Add goal
            </Button>
          }
        />
      </div>

      {data.goals.length === 0 ? (
        <EmptyState
          title="No goals set"
          description="Define realistic milestones across your learning paths, labs, and portfolio."
          action={<Button variant="primary" onClick={() => setModalOpen(true)}>Create first goal</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {data.goals.map((goal) => {
            const pct = calculateGoalProgressFromMilestones(goal.milestones, goal.progress);
            return (
              <section key={goal.id} className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">{goal.title}</h2>
                    <p className="text-xs text-[var(--td-ink-muted)] mt-0.5">
                      {goal.horizon} · {goal.status}
                      {goal.targetDate ? ` · Target ${goal.targetDate}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono-data text-sm font-semibold text-[var(--td-primary)]">{pct}%</span>
                    <button
                      type="button"
                      onClick={() => void deleteRecord('goals', goal.id)}
                      aria-label={`Delete goal ${goal.title}`}
                      className="text-[var(--td-ink-subtle)] hover:text-[var(--td-danger)] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {goal.description && <p className="text-xs text-[var(--td-ink-muted)]">{goal.description}</p>}

                <div className="h-1.5 w-full rounded-full bg-[var(--td-surface-subtle)] overflow-hidden">
                  <div className="h-full bg-[var(--td-primary)] transition-all" style={{ width: `${pct}%` }} />
                </div>

                <ul className="space-y-2 pt-2">
                  {goal.milestones.map((m) => (
                    <li key={m.id} className="flex items-center gap-2 text-sm">
                      <button
                        type="button"
                        onClick={() => {
                          const next = goal.milestones.map((x) =>
                            x.id === m.id ? { ...x, done: !x.done } : x,
                          );
                          const nextPct = calculateGoalProgressFromMilestones(next, 0);
                          void updateRecord('goals', goal.id, {
                            milestones: next,
                            progress: nextPct,
                            status: nextPct === 100 ? 'Completed' : 'Active',
                          });
                        }}
                        className="flex items-center gap-2 text-left cursor-pointer"
                      >
                        {m.done ? (
                          <CheckSquare className="w-4 h-4 text-[var(--td-primary)] shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-[var(--td-ink-subtle)] shrink-0" />
                        )}
                        <span className={m.done ? 'line-through text-[var(--td-ink-subtle)]' : 'text-[var(--td-ink)]'}>
                          {m.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const text = (milestoneInputs[goal.id] || '').trim();
                    if (!text) return;
                    const next = [...goal.milestones, { id: `m-${Date.now()}`, title: text, done: false }];
                    void updateRecord('goals', goal.id, {
                      milestones: next,
                      progress: calculateGoalProgressFromMilestones(next, 0),
                    });
                    setMilestoneInputs((prev) => ({ ...prev, [goal.id]: '' }));
                  }}
                  className="flex gap-2 pt-3 border-t border-[var(--td-border)]"
                >
                  <Input
                    value={milestoneInputs[goal.id] || ''}
                    onChange={(e) => setMilestoneInputs((prev) => ({ ...prev, [goal.id]: e.target.value }))}
                    placeholder="Add milestone…"
                    className="min-h-[34px] py-1 text-xs"
                  />
                  <Button type="submit" variant="secondary" size="sm">Add</Button>
                </form>
              </section>
            );
          })}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create goal">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel htmlFor="gl-title" required>Goal title</FieldLabel>
            <Input id="gl-title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="gl-hor">Horizon</FieldLabel>
              <Select id="gl-hor" value={horizon} onChange={(e) => setHorizon(e.target.value as GoalHorizon)}>
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
                <option value="Long-term">Long-term</option>
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="gl-date">Target date</FieldLabel>
              <Input id="gl-date" type="date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="gl-desc">Description</FieldLabel>
            <Textarea id="gl-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save goal</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function GoalsPage() {
  return (
    <AppShell>
      <GoalsContent />
    </AppShell>
  );
}
