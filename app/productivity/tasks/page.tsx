'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckSquare, Plus, Square, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  SegmentedControl,
  Select,
  Textarea,
} from '@/components/ui-primitives';
import type { PriorityLevel, TaskStatus } from '@/lib/types';

const COLUMNS: TaskStatus[] = ['Todo', 'In Progress', 'Review', 'Done'];

function TasksContent() {
  const { data, createRecord, updateRecord, deleteRecord, pushToast } = useWorkspace();
  const [view, setView] = useState<'list' | 'kanban' | 'calendar'>('list');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState('Learning');
  const [priority, setPriority] = useState<PriorityLevel>('Medium');
  const [dueDate, setDueDate] = useState(new Date().toISOString().slice(0, 10));
  const [recurrence, setRecurrence] = useState<'None' | 'Daily' | 'Weekly' | 'Monthly'>('None');
  const [isDailyMission, setIsDailyMission] = useState(false);

  const groupedByDate = useMemo(() => {
    const map = new Map<string, typeof data.tasks>();
    for (const t of data.tasks) {
      const key = t.dueDate || 'Unscheduled';
      const arr = map.get(key) ?? [];
      arr.push(t);
      map.set(key, arr);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [data.tasks]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await createRecord('tasks', {
      title: title.trim(),
      notes: notes.trim(),
      category,
      priority,
      status: 'Todo',
      dueDate,
      recurrence,
      isDailyMission,
      goalId: null,
      completedAt: '',
    });
    setTitle('');
    setNotes('');
    setModalOpen(false);
    pushToast('Task added.');
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/productivity" className="inline-flex items-center gap-1.5 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] mb-4">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Productivity
        </Link>
        <PageHeader
          title="Task Manager"
          description="Switch between list, Kanban board, and due-date calendar views."
          actions={
            <>
              <SegmentedControl
                ariaLabel="Task view mode"
                value={view}
                onChange={setView}
                options={[
                  { label: 'List', value: 'list' },
                  { label: 'Kanban', value: 'kanban' },
                  { label: 'Calendar', value: 'calendar' },
                ]}
              />
              <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
                <Plus className="w-3.5 h-3.5" />
                Add task
              </Button>
            </>
          }
        />
      </div>

      {data.tasks.length === 0 ? (
        <EmptyState
          title="No tasks created"
          description="Add learning actions, lab deadlines, or recurring maintenance tasks."
          action={<Button variant="primary" onClick={() => setModalOpen(true)}>Create first task</Button>}
        />
      ) : view === 'list' ? (
        <div className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg divide-y divide-[var(--td-border)]">
          {data.tasks.map((task) => {
            const done = task.status === 'Done';
            return (
              <div key={task.id} className="p-4 flex items-center justify-between gap-4 hover:bg-[var(--td-surface-hover)]">
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => void updateRecord('tasks', task.id, { status: done ? 'Todo' : 'Done' })}
                    aria-label={done ? `Mark "${task.title}" incomplete` : `Complete "${task.title}"`}
                    className="mt-0.5 text-[var(--td-primary)] cursor-pointer shrink-0"
                  >
                    {done ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4 text-[var(--td-ink-subtle)]" />}
                  </button>
                  <div className="min-w-0">
                    <p className={`text-sm font-medium ${done ? 'line-through text-[var(--td-ink-subtle)]' : 'text-[var(--td-ink)]'}`}>
                      {task.title}
                    </p>
                    <p className="text-xs text-[var(--td-ink-muted)] mt-0.5">
                      {task.category} · {task.priority}
                      {task.dueDate ? ` · Due ${task.dueDate}` : ''}
                      {task.recurrence !== 'None' ? ` · ${task.recurrence}` : ''}
                      {task.isDailyMission ? ' · Daily mission' : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Select
                    aria-label={`Status for ${task.title}`}
                    value={task.status}
                    onChange={(e) => void updateRecord('tasks', task.id, { status: e.target.value as TaskStatus })}
                    className="min-h-[32px] py-1 text-xs w-32"
                  >
                    {COLUMNS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </Select>
                  <button
                    type="button"
                    onClick={() => void deleteRecord('tasks', task.id)}
                    aria-label={`Delete "${task.title}"`}
                    className="p-1.5 text-[var(--td-ink-subtle)] hover:text-[var(--td-danger)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : view === 'kanban' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
          {COLUMNS.map((col) => {
            const items = data.tasks.filter((t) => t.status === col);
            return (
              <section key={col} className="bg-[var(--td-surface-subtle)] border border-[var(--td-border)] rounded-lg p-3 space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h2 className="text-xs font-semibold text-[var(--td-ink)]">{col}</h2>
                  <span className="font-mono-data text-xs text-[var(--td-ink-muted)]">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map((task) => (
                    <div key={task.id} className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-md p-3 space-y-2">
                      <p className="text-sm font-medium text-[var(--td-ink)]">{task.title}</p>
                      <p className="text-[11px] text-[var(--td-ink-muted)]">{task.priority} · {task.category}</p>
                      <Select
                        aria-label={`Move ${task.title}`}
                        value={task.status}
                        onChange={(e) => void updateRecord('tasks', task.id, { status: e.target.value as TaskStatus })}
                        className="min-h-[28px] py-0.5 text-xs"
                      >
                        {COLUMNS.map((c) => <option key={c} value={c}>{c}</option>)}
                      </Select>
                    </div>
                  ))}
                  {items.length === 0 && (
                    <p className="text-[11px] text-[var(--td-ink-subtle)] px-1 py-4 text-center">Empty</p>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByDate.map(([dateKey, items]) => (
            <section key={dateKey} className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-5">
              <h2 className="font-mono-data text-xs font-semibold text-[var(--td-primary)] mb-3 pb-2 border-b border-[var(--td-border)]">
                {dateKey}
              </h2>
              <ul className="divide-y divide-[var(--td-border)]">
                {items.map((t) => (
                  <li key={t.id} className="py-2.5 flex justify-between items-center text-sm">
                    <span className={t.status === 'Done' ? 'line-through text-[var(--td-ink-subtle)]' : 'text-[var(--td-ink)]'}>
                      {t.title}
                    </span>
                    <span className="text-xs text-[var(--td-ink-muted)]">{t.status} · {t.priority}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create task">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel htmlFor="tk-title" required>Task title</FieldLabel>
            <Input id="tk-title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="tk-cat">Category</FieldLabel>
              <Input id="tk-cat" value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="tk-pri">Priority</FieldLabel>
              <Select id="tk-pri" value={priority} onChange={(e) => setPriority(e.target.value as PriorityLevel)}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="tk-due">Due date</FieldLabel>
              <Input id="tk-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="tk-rec">Recurrence</FieldLabel>
            <Select id="tk-rec" value={recurrence} onChange={(e) => setRecurrence(e.target.value as 'None' | 'Daily' | 'Weekly' | 'Monthly')}>
              <option value="None">One-time</option>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
            </Select>
          </div>
          <div>
            <FieldLabel htmlFor="tk-notes">Notes</FieldLabel>
            <Textarea id="tk-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <label className="flex items-center gap-2 text-sm text-[var(--td-ink)] cursor-pointer">
            <input type="checkbox" checked={isDailyMission} onChange={(e) => setIsDailyMission(e.target.checked)} className="accent-[var(--td-primary)]" />
            Pin as a Daily Mission on Command Center
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save task</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function TasksPage() {
  return (
    <AppShell>
      <TasksContent />
    </AppShell>
  );
}
