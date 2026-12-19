'use client';

import React, { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AppShell } from '@/components/app-shell';
import { EmptyState, PageHeader } from '@/components/ui-primitives';
import { useWorkspace } from '@/components/workspace-provider';
import {
  buildWeeklyActivitySeries,
  calculateCareerMetrics,
  computeDashboardSummary,
  countEvidenceBySkill,
  PROFICIENCY_LEVELS,
} from '@/lib/domain';
import { BarChart3 } from 'lucide-react';

export default function AnalyticsPage() {
  const { data, theme } = useWorkspace();

  const summary = useMemo(() => computeDashboardSummary(data), [data]);
  const weekly = useMemo(
    () => buildWeeklyActivitySeries(data.tasks, data.labs, data.focusSessions),
    [data.tasks, data.labs, data.focusSessions],
  );
  const career = useMemo(() => calculateCareerMetrics(data.jobApplications), [data.jobApplications]);
  const evidenceCounts = useMemo(() => countEvidenceBySkill(data.skillEvidence), [data.skillEvidence]);

  const evidenceBackedSkills = useMemo(
    () => data.skills.filter((s) => (evidenceCounts[s.id] ?? 0) > 0).length,
    [data.skills, evidenceCounts],
  );

  const proficiencySeries = useMemo(
    () =>
      PROFICIENCY_LEVELS.map((level) => ({
        level,
        count: data.skills.filter((s) => s.currentProficiency === level).length,
      })),
    [data.skills],
  );

  const labsByPlatform = useMemo(() => {
    const map = new Map<string, number>();
    for (const lab of data.labs) {
      map.set(lab.platform, (map.get(lab.platform) ?? 0) + 1);
    }
    return Array.from(map.entries())
      .map(([platform, count]) => ({ platform, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [data.labs]);

  const labsByDifficulty = useMemo(() => {
    const levels = ['Beginner', 'Easy', 'Medium', 'Hard', 'Expert'] as const;
    return levels.map((difficulty) => ({
      difficulty,
      count: data.labs.filter((l) => l.difficulty === difficulty).length,
    }));
  }, [data.labs]);

  const focusTotals = useMemo(() => {
    const focus = data.focusSessions
      .filter((s) => s.mode === 'Focus')
      .reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
    const labMins = data.labs.reduce((acc, l) => acc + (l.durationMinutes || 0), 0);
    const breaks = data.focusSessions
      .filter((s) => s.mode !== 'Focus')
      .reduce((acc, s) => acc + (s.durationMinutes || 0), 0);
    return {
      focusHours: Math.round((focus / 60) * 10) / 10,
      labHours: Math.round((labMins / 60) * 10) / 10,
      breakHours: Math.round((breaks / 60) * 10) / 10,
    };
  }, [data.focusSessions, data.labs]);

  const axisColor = theme === 'dark' ? '#95A69E' : '#58645D';
  const gridColor = theme === 'dark' ? '#24302B' : '#E1E4DE';
  const primaryBar = theme === 'dark' ? '#52A684' : '#163A2E';
  const secondaryBar = theme === 'dark' ? '#81C3A8' : '#2A6F56';
  const tooltipBg = theme === 'dark' ? '#141B18' : '#FFFFFF';
  const tooltipBorder = theme === 'dark' ? '#2E3D36' : '#C9CFC6';

  const hasAnyData =
    data.skills.length > 0 ||
    data.labs.length > 0 ||
    data.tasks.length > 0 ||
    data.jobApplications.length > 0 ||
    data.focusSessions.length > 0;

  return (
    <AppShell>
      <PageHeader
        title="Analytics"
        description="Cross-module telemetry computed directly from your recorded skills, labs, focus sessions, and career applications."
      />

      {!hasAnyData ? (
        <EmptyState
          icon={<BarChart3 className="w-8 h-8" />}
          title="No recorded activity yet"
          description="Log a lab, track a skill, complete a task, or start a focus session to populate live charts."
        />
      ) : (
        <div className="space-y-8">
          <section className="grid grid-cols-2 lg:grid-cols-4 border border-[var(--td-border)] rounded-lg bg-[var(--td-surface)] divide-y lg:divide-y-0 lg:divide-x divide-[var(--td-border)]">
            <div className="p-5">
              <div className="text-xs text-[var(--td-ink-muted)]">Evidence-Backed Skills</div>
              <div className="mt-2 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">
                {evidenceBackedSkills}
                <span className="text-sm font-normal text-[var(--td-ink-subtle)]">
                  {' '}
                  / {data.skills.length}
                </span>
              </div>
            </div>
            <div className="p-5">
              <div className="text-xs text-[var(--td-ink-muted)]">Completed Labs</div>
              <div className="mt-2 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">
                {data.labs.filter((l) => l.status === 'Completed').length}
                <span className="text-sm font-normal text-[var(--td-ink-subtle)]">
                  {' '}
                  / {data.labs.length}
                </span>
              </div>
            </div>
            <div className="p-5">
              <div className="text-xs text-[var(--td-ink-muted)]">Total Learning Hours</div>
              <div className="mt-2 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">
                {summary.totalLearningHours}h
              </div>
            </div>
            <div className="p-5">
              <div className="text-xs text-[var(--td-ink-muted)]">Interview Conversion</div>
              <div className="mt-2 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">
                {career.conversionRate}%
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] p-5">
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-display text-base font-semibold text-[var(--td-ink)]">
                  7-Day Execution & Hours
                </h2>
                <span className="text-xs text-[var(--td-ink-muted)]">Tasks completed · Logged hours</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weekly} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        border: `1px solid ${tooltipBorder}`,
                        borderRadius: 6,
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="tasksCompleted" name="Tasks Done" fill={primaryBar} radius={[3, 3, 0, 0]} />
                    <Bar dataKey="hours" name="Hours Logged" fill={secondaryBar} radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] p-5">
              <div className="flex items-baseline justify-between mb-4">
                <h2 className="font-display text-base font-semibold text-[var(--td-ink)]">
                  Skills by Current Proficiency
                </h2>
                <span className="text-xs text-[var(--td-ink-muted)] font-mono-data">{data.skills.length} total</span>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={proficiencySeries} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="level" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        border: `1px solid ${tooltipBorder}`,
                        borderRadius: 6,
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="count" name="Skills" fill={primaryBar} radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <section className="rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] p-5">
              <h2 className="font-display text-base font-semibold text-[var(--td-ink)] mb-4">
                Labs by Difficulty
              </h2>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={labsByDifficulty} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="difficulty" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: tooltipBg,
                        border: `1px solid ${tooltipBorder}`,
                        borderRadius: 6,
                        fontSize: 12,
                      }}
                    />
                    <Bar dataKey="count" name="Labs" fill={secondaryBar} radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            <section className="rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] p-5">
              <h2 className="font-display text-base font-semibold text-[var(--td-ink)] mb-4">
                Top Lab Platforms
              </h2>
              {labsByPlatform.length === 0 ? (
                <p className="text-xs text-[var(--td-ink-subtle)]">No labs logged yet.</p>
              ) : (
                <div className="divide-y divide-[var(--td-border)]">
                  {labsByPlatform.map((item) => (
                    <div key={item.platform} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                      <span className="text-[var(--td-ink)] truncate">{item.platform}</span>
                      <span className="font-mono-data text-xs text-[var(--td-ink-muted)] shrink-0">
                        {item.count}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] p-5">
              <h2 className="font-display text-base font-semibold text-[var(--td-ink)] mb-4">
                Pipeline & Hours Breakdown
              </h2>
              <div className="divide-y divide-[var(--td-border)] text-sm">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[var(--td-ink-muted)]">Applications Submitted</span>
                  <span className="font-mono-data text-[var(--td-ink)]">{career.submitted}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[var(--td-ink-muted)]">Interviews Reached</span>
                  <span className="font-mono-data text-[var(--td-ink)]">{career.interviewed}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[var(--td-ink-muted)]">Offers</span>
                  <span className="font-mono-data text-[var(--td-ink)]">{career.offers}</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[var(--td-ink-muted)]">Lab Hours Logged</span>
                  <span className="font-mono-data text-[var(--td-ink)]">{focusTotals.labHours}h</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[var(--td-ink-muted)]">Deep Focus Sessions</span>
                  <span className="font-mono-data text-[var(--td-ink)]">{focusTotals.focusHours}h</span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-[var(--td-ink-muted)]">Break Time Recorded</span>
                  <span className="font-mono-data text-[var(--td-ink)]">{focusTotals.breakHours}h</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </AppShell>
  );
}
