'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BookOpen,
  Briefcase,
  CheckSquare,
  FlaskConical,
  FolderKanban,
  Plus,
  Square,
  Timer,
} from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import { Button, EmptyState, Input, Select } from '@/components/ui-primitives';
import {
  buildWeeklyActivitySeries,
  calculatePathCompletion,
  computeDashboardSummary,
} from '@/lib/domain';

function DashboardContent() {
  const { data, createRecord, updateRecord, pushToast, loadStarterTemplates } = useWorkspace();
  const [missionTitle, setMissionTitle] = useState('');
  const [missionPriority, setMissionPriority] = useState<'Low' | 'Medium' | 'High'>('High');
  const [submitting, setSubmitting] = useState(false);

  const todayIso = new Date().toISOString().slice(0, 10);
  const formattedDate = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const summary = useMemo(() => computeDashboardSummary(data, todayIso), [data, todayIso]);
  const weeklySeries = useMemo(
    () => buildWeeklyActivitySeries(data.tasks, data.labs, data.focusSessions, todayIso),
    [data.tasks, data.labs, data.focusSessions, todayIso],
  );

  const activeProjects = useMemo(
    () =>
      data.projects
        .filter((p) => p.status !== 'Archived' && p.status !== 'Completed')
        .slice(0, 4),
    [data.projects],
  );

  const primaryPath = data.learningPaths[0];
  const pathProgress = useMemo(() => {
    if (!primaryPath) return { completed: 0, total: 0, percent: 0 };
    const steps = data.learningPathSteps.filter((s) => s.pathId === primaryPath.id);
    return calculatePathCompletion(steps);
  }, [primaryPath, data.learningPathSteps]);

  const handleAddMission = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = missionTitle.trim();
    if (!title) return;
    setSubmitting(true);
    const created = await createRecord('tasks', {
      title,
      notes: '',
      category: 'Learning',
      priority: missionPriority,
      status: 'Todo',
      dueDate: todayIso,
      recurrence: 'None',
      isDailyMission: true,
      goalId: null,
      completedAt: '',
    });
    setSubmitting(false);
    if (created) {
      setMissionTitle('');
      pushToast('Daily mission added.');
    }
  };

  const handleToggleMission = async (taskId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'Done' ? 'Todo' : 'Done';
    await updateRecord('tasks', taskId, { status: nextStatus });
  };

  const isBrandNew =
    data.skills.length === 0 &&
    data.labs.length === 0 &&
    data.projects.length === 0 &&
    data.tasks.length === 0;

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--td-border)]">
        <div>
          <p className="text-xs text-[var(--td-ink-muted)] font-mono-data">{formattedDate}</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-[var(--td-ink)]">
            Welcome back, {data.profile.displayName || 'Researcher'}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--td-ink-muted)] max-w-2xl">
            Focus on small, verifiable steps today. Every documented lab, note, and commit adds real evidence toward{' '}
            <span className="text-[var(--td-ink)] font-medium">
              {data.profile.targetRole || 'your next role'}
            </span>
            .
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Link href="/labs">
            <Button variant="primary" size="sm">
              <FlaskConical className="w-3.5 h-3.5" />
              Record lab
            </Button>
          </Link>
          <Link href="/knowledge">
            <Button variant="secondary" size="sm">
              <BookOpen className="w-3.5 h-3.5" />
              Add note
            </Button>
          </Link>
          <Link href="/productivity/focus">
            <Button variant="secondary" size="sm">
              <Timer className="w-3.5 h-3.5" />
              Start focus
            </Button>
          </Link>
        </div>
      </section>

      {isBrandNew && (
        <EmptyState
          title="Your workspace is clean and ready"
          description="Start adding your own skills, labs, and missions, or import clearly labeled starter templates to explore every TraceDeck module right away."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button variant="primary" onClick={() => void loadStarterTemplates('soc-analyst')}>
                Load SOC Starter Templates
              </Button>
              <Link href="/onboarding">
                <Button variant="secondary">Run Onboarding</Button>
              </Link>
            </div>
          }
        />
      )}

      {/* 6 Dynamic Overview Metrics (zero cards-within-cards, clean grid dividers) */}
      <section aria-label="Workspace metrics">
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-px bg-[var(--td-border)] border border-[var(--td-border)] rounded-lg overflow-hidden">
          {[
            { label: 'Active goals', value: String(summary.activeGoals), href: '/productivity/goals' },
            { label: 'Completed tasks', value: String(summary.completedTasks), href: '/productivity/tasks' },
            { label: 'Learning streak', value: `${summary.learningStreak}d`, href: '/analytics' },
            { label: 'Active projects', value: String(summary.activeProjects), href: '/projects' },
            { label: 'Logged hours', value: `${summary.totalLearningHours}h`, href: '/labs' },
            { label: 'Skills active', value: String(summary.skillsInDevelopment), href: '/skills' },
          ].map((metric) => (
            <Link
              key={metric.label}
              href={metric.href}
              className="bg-[var(--td-surface)] p-5 hover:bg-[var(--td-surface-hover)] transition-colors block"
            >
              <div className="text-xs text-[var(--td-ink-muted)]">{metric.label}</div>
              <div className="mt-2 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">
                {metric.value}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Main 2-column operational split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Daily Missions */}
        <section className="lg:col-span-6 bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--td-border)]">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">
                Daily missions
              </h2>
              <p className="text-xs text-[var(--td-ink-muted)] mt-0.5 tabular-nums">
                {summary.dailyMissions.filter((m) => m.status === 'Done').length} of{' '}
                {summary.dailyMissions.length} completed · {summary.missionCompletionPct}%
              </p>
            </div>
            <Link
              href="/productivity/tasks"
              className="text-xs font-medium text-[var(--td-primary)] hover:underline whitespace-nowrap"
            >
              All tasks
            </Link>
          </div>

          <div className="mt-3 h-1.5 w-full rounded-full bg-[var(--td-surface-subtle)] overflow-hidden">
            <div
              className="h-full bg-[var(--td-primary)] transition-all duration-200"
              style={{ width: `${summary.missionCompletionPct}%` }}
            />
          </div>

          <form onSubmit={handleAddMission} className="mt-4 flex flex-col sm:flex-row gap-2">
            <Input
              aria-label="New daily mission title"
              value={missionTitle}
              onChange={(e) => setMissionTitle(e.target.value)}
              placeholder="Add a focused mission for today…"
            />
            <div className="flex gap-2 shrink-0">
              <Select
                aria-label="Mission priority"
                value={missionPriority}
                onChange={(e) => setMissionPriority(e.target.value as 'Low' | 'Medium' | 'High')}
                className="w-28"
              >
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </Select>
              <Button type="submit" variant="primary" disabled={submitting || !missionTitle.trim()}>
                <Plus className="w-4 h-4" />
                Add
              </Button>
            </div>
          </form>

          <ul className="mt-4 divide-y divide-[var(--td-border)]">
            {summary.dailyMissions.length === 0 ? (
              <li className="py-6 text-xs text-[var(--td-ink-muted)] text-center">
                No daily missions yet. Add one above to set your focus.
              </li>
            ) : (
              summary.dailyMissions.map((task) => {
                const done = task.status === 'Done';
                return (
                  <li key={task.id} className="py-3 flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => void handleToggleMission(task.id, task.status)}
                      aria-label={done ? `Mark "${task.title}" incomplete` : `Mark "${task.title}" complete`}
                      className="mt-0.5 text-[var(--td-primary)] hover:opacity-80 cursor-pointer shrink-0"
                    >
                      {done ? (
                        <CheckSquare className="w-4 h-4" />
                      ) : (
                        <Square className="w-4 h-4 text-[var(--td-ink-subtle)]" />
                      )}
                    </button>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-sm leading-snug ${
                          done ? 'line-through text-[var(--td-ink-subtle)]' : 'text-[var(--td-ink)]'
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-[var(--td-ink-muted)] mt-0.5">
                        {task.priority} priority
                        <span aria-hidden="true"> · </span>
                        {task.category}
                        {task.dueDate ? (
                          <>
                            <span aria-hidden="true"> · </span>
                            <span className="font-mono-data">{task.dueDate}</span>
                          </>
                        ) : null}
                      </p>
                    </div>
                  </li>
                );
              })
            )}
          </ul>
        </section>

        {/* Weekly Activity Chart */}
        <section className="lg:col-span-6 bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--td-border)]">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">
                Weekly productivity
              </h2>
              <p className="text-xs text-[var(--td-ink-muted)] mt-0.5">
                Tasks completed & logged study hours over the last 7 days
              </p>
            </div>
            <Link
              href="/analytics"
              className="text-xs font-medium text-[var(--td-primary)] hover:underline whitespace-nowrap"
            >
              Analytics
            </Link>
          </div>

          <div className="mt-5 h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklySeries} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--td-border)" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fill: 'var(--td-ink-muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--td-ink-muted)', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--td-surface)',
                    borderColor: 'var(--td-border)',
                    borderRadius: 6,
                    fontSize: 12,
                    color: 'var(--td-ink)',
                  }}
                />
                <Bar
                  dataKey="tasksCompleted"
                  name="Tasks completed"
                  fill="var(--td-primary)"
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="hours"
                  name="Hours logged"
                  fill="var(--td-accent)"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Lower 2-column split: Active Projects + Learning Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-7 bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--td-border)]">
            <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">
              Active projects
            </h2>
            <Link
              href="/projects"
              className="text-xs font-medium text-[var(--td-primary)] hover:underline whitespace-nowrap"
            >
              Manage projects
            </Link>
          </div>

          {activeProjects.length === 0 ? (
            <div className="py-8 text-center text-sm text-[var(--td-ink-muted)]">
              No active projects yet. Create a project to link tasks, milestones, and public portfolio case studies.
            </div>
          ) : (
            <div className="divide-y divide-[var(--td-border)]">
              {activeProjects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.id}`}
                  className="block py-4 hover:bg-[var(--td-surface-hover)] -mx-2 px-2 rounded transition-colors"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="text-sm font-medium text-[var(--td-ink)] truncate">
                        {project.name}
                      </h3>
                      <p className="text-xs text-[var(--td-ink-muted)] mt-0.5">
                        {project.category} · {project.status}
                        {project.isPublic ? ' · Public portfolio' : ' · Private'}
                        {project.isTemplate ? ' · Template' : ''}
                      </p>
                    </div>
                    <span className="font-mono-data text-xs text-[var(--td-ink)] shrink-0">
                      {project.progress}%
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full rounded-full bg-[var(--td-surface-subtle)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--td-accent)]"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 space-y-6">
          <div className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--td-border)]">
              <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">
                Learning overview
              </h2>
              <Link
                href="/roadmaps"
                className="text-xs font-medium text-[var(--td-primary)] hover:underline whitespace-nowrap"
              >
                Roadmaps
              </Link>
            </div>

            {primaryPath ? (
              <div className="mt-4">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium text-[var(--td-ink)]">
                    {primaryPath.title}
                  </span>
                  <span className="font-mono-data text-xs text-[var(--td-ink-muted)]">
                    {pathProgress.percent}%
                  </span>
                </div>
                <p className="text-xs text-[var(--td-ink-muted)] mt-1">
                  {pathProgress.completed} of {pathProgress.total} stages verified
                </p>
                <div className="mt-2.5 h-1.5 w-full rounded-full bg-[var(--td-surface-subtle)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--td-primary)]"
                    style={{ width: `${pathProgress.percent}%` }}
                  />
                </div>
              </div>
            ) : (
              <p className="mt-4 text-xs text-[var(--td-ink-muted)]">
                No active roadmap created yet.
              </p>
            )}

            <div className="mt-5 pt-4 border-t border-[var(--td-border)] space-y-2.5">
              <div className="text-xs font-medium text-[var(--td-ink-subtle)]">
                Recently updated skills
              </div>
              {data.skills.slice(0, 4).length === 0 ? (
                <p className="text-xs text-[var(--td-ink-muted)]">No skills logged yet.</p>
              ) : (
                data.skills.slice(0, 4).map((skill) => (
                  <Link
                    key={skill.id}
                    href={`/skills/${skill.id}`}
                    className="flex items-center justify-between gap-3 text-sm hover:text-[var(--td-primary)]"
                  >
                    <span className="truncate">{skill.name}</span>
                    <span className="text-xs text-[var(--td-ink-muted)] shrink-0">
                      {skill.currentProficiency} → {skill.targetProficiency}
                    </span>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6">
            <h2 className="font-display text-sm font-semibold text-[var(--td-ink)] mb-3">
              Quick actions
            </h2>
            <div className="grid grid-cols-2 gap-2">
              <Link href="/projects" className="flex items-center gap-2 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] p-2 rounded border border-[var(--td-border)] hover:bg-[var(--td-surface-hover)]">
                <FolderKanban className="w-3.5 h-3.5" />
                Create project
              </Link>
              <Link href="/career/applications" className="flex items-center gap-2 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] p-2 rounded border border-[var(--td-border)] hover:bg-[var(--td-surface-hover)]">
                <Briefcase className="w-3.5 h-3.5" />
                Add application
              </Link>
              <Link href="/labs" className="flex items-center gap-2 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] p-2 rounded border border-[var(--td-border)] hover:bg-[var(--td-surface-hover)]">
                <FlaskConical className="w-3.5 h-3.5" />
                Log cyber lab
              </Link>
              <Link href="/ai-mentor" className="flex items-center gap-2 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] p-2 rounded border border-[var(--td-border)] hover:bg-[var(--td-surface-hover)]">
                <BookOpen className="w-3.5 h-3.5" />
                Ask AI mentor
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <AppShell>
      <DashboardContent />
    </AppShell>
  );
}
