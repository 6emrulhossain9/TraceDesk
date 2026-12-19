'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import { Button, PageHeader } from '@/components/ui-primitives';
import { computeHabitStreak } from '@/lib/domain';

function ProductivityOverviewContent() {
  const { data } = useWorkspace();
  const todayIso = new Date().toISOString().slice(0, 10);

  const stats = useMemo(() => {
    const todo = data.tasks.filter((t) => t.status !== 'Done').length;
    const done = data.tasks.filter((t) => t.status === 'Done').length;
    const activeGoals = data.goals.filter((g) => g.status === 'Active').length;
    const focusMins = data.focusSessions
      .filter((s) => s.mode === 'Focus')
      .reduce((acc, s) => acc + s.durationMinutes, 0);
    return { todo, done, activeGoals, focusHours: Math.round((focusMins / 60) * 10) / 10 };
  }, [data]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Productivity & Goals"
        description="Build sustainable consistency across tasks, milestones, focus blocks, and daily habits."
      />

      <nav className="flex flex-wrap gap-2">
        <Link href="/productivity/tasks"><Button variant="secondary" size="sm">Tasks ({data.tasks.length})</Button></Link>
        <Link href="/productivity/goals"><Button variant="secondary" size="sm">Goals ({data.goals.length})</Button></Link>
        <Link href="/productivity/habits"><Button variant="secondary" size="sm">Habits ({data.habits.length})</Button></Link>
        <Link href="/productivity/focus"><Button variant="primary" size="sm">Focus Timer</Button></Link>
      </nav>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--td-border)] border border-[var(--td-border)] rounded-lg overflow-hidden">
        <div className="bg-[var(--td-surface)] p-5">
          <div className="text-xs text-[var(--td-ink-muted)]">Open tasks</div>
          <div className="mt-2 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">{stats.todo}</div>
        </div>
        <div className="bg-[var(--td-surface)] p-5">
          <div className="text-xs text-[var(--td-ink-muted)]">Completed tasks</div>
          <div className="mt-2 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">{stats.done}</div>
        </div>
        <div className="bg-[var(--td-surface)] p-5">
          <div className="text-xs text-[var(--td-ink-muted)]">Active goals</div>
          <div className="mt-2 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">{stats.activeGoals}</div>
        </div>
        <div className="bg-[var(--td-surface)] p-5">
          <div className="text-xs text-[var(--td-ink-muted)]">Focus hours</div>
          <div className="mt-2 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">{stats.focusHours}h</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--td-border)]">
            <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">Active goals</h2>
            <Link href="/productivity/goals" className="text-xs text-[var(--td-primary)] hover:underline">Manage</Link>
          </div>
          <ul className="divide-y divide-[var(--td-border)] mt-2">
            {data.goals.filter((g) => g.status === 'Active').slice(0, 4).map((g) => (
              <li key={g.id} className="py-3">
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-[var(--td-ink)]">{g.title}</span>
                  <span className="font-mono-data text-xs text-[var(--td-ink-muted)]">{g.progress}%</span>
                </div>
                <p className="text-xs text-[var(--td-ink-muted)] mt-0.5">{g.horizon}{g.targetDate ? ` · Due ${g.targetDate}` : ''}</p>
              </li>
            ))}
            {data.goals.filter((g) => g.status === 'Active').length === 0 && (
              <li className="py-6 text-xs text-[var(--td-ink-muted)]">No active goals yet.</li>
            )}
          </ul>
        </section>

        <section className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--td-border)]">
            <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">Habit consistency</h2>
            <Link href="/productivity/habits" className="text-xs text-[var(--td-primary)] hover:underline">Track</Link>
          </div>
          <ul className="divide-y divide-[var(--td-border)] mt-2">
            {data.habits.map((h) => (
              <li key={h.id} className="py-3 flex justify-between items-center text-sm">
                <div>
                  <div className="font-medium text-[var(--td-ink)]">{h.name}</div>
                  <div className="text-xs text-[var(--td-ink-muted)]">{h.cadence} · {h.targetPerWeek}x/week</div>
                </div>
                <span className="font-mono-data text-xs text-[var(--td-primary)]">
                  {computeHabitStreak(h.id, data.habitEntries, todayIso)}d streak
                </span>
              </li>
            ))}
            {data.habits.length === 0 && (
              <li className="py-6 text-xs text-[var(--td-ink-muted)]">No habits configured yet.</li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}

export default function ProductivityPage() {
  return (
    <AppShell>
      <ProductivityOverviewContent />
    </AppShell>
  );
}
