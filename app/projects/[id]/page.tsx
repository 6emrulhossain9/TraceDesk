'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckSquare, Globe, Lock, Plus, Square, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  FieldLabel,
  Input,
  PageHeader,
  Select,
  Textarea,
} from '@/components/ui-primitives';
import type { ProjectStatus } from '@/lib/types';

function ProjectDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data, createRecord, updateRecord, deleteRecord, pushToast } = useWorkspace();

  const project = data.projects.find((p) => p.id === params.id);
  const projectTasks = useMemo(
    () => data.projectTasks.filter((t) => t.projectId === params.id),
    [data.projectTasks, params.id],
  );
  const milestones = useMemo(
    () => data.projectMilestones.filter((m) => m.projectId === params.id),
    [data.projectMilestones, params.id],
  );

  const [newTask, setNewTask] = useState('');
  const [newMilestone, setNewMilestone] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!project) {
    return (
      <EmptyState
        title="Project not found"
        description="This project may have been deleted."
        action={
          <Link href="/projects">
            <Button variant="secondary">Back to Projects</Button>
          </Link>
        }
      />
    );
  }

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    await createRecord('projectTasks', {
      projectId: project.id,
      title: newTask.trim(),
      isCompleted: false,
      sortOrder: projectTasks.length,
    });
    setNewTask('');
  };

  const handleAddMilestone = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestone.trim()) return;
    await createRecord('projectMilestones', {
      projectId: project.id,
      title: newMilestone.trim(),
      targetDate: '',
      isCompleted: false,
    });
    setNewMilestone('');
  };

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Projects
        </Link>
        <PageHeader
          title={project.name}
          description={`${project.category} · ${project.status} · ${project.isPublic ? 'Published on /portfolio' : 'Private'}`}
          actions={
            <>
              <Button
                variant={project.isPublic ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => {
                  void updateRecord('projects', project.id, { isPublic: !project.isPublic });
                  pushToast(project.isPublic ? 'Set to private.' : 'Published to public portfolio.');
                }}
              >
                {project.isPublic ? <Globe className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                {project.isPublic ? 'Public' : 'Private'}
              </Button>
              <Select
                aria-label="Project status"
                value={project.status}
                onChange={(e) =>
                  void updateRecord('projects', project.id, { status: e.target.value as ProjectStatus })
                }
                className="w-36"
              >
                <option value="Idea">Idea</option>
                <option value="Planning">Planning</option>
                <option value="In Progress">In Progress</option>
                <option value="Paused">Paused</option>
                <option value="Completed">Completed</option>
                <option value="Archived">Archived</option>
              </Select>
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <section className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">
              Case study narrative
            </h2>
            <div>
              <FieldLabel htmlFor="pd-prob">Problem statement</FieldLabel>
              <Textarea
                id="pd-prob"
                defaultValue={project.problemStatement}
                onBlur={(e) => void updateRecord('projects', project.id, { problemStatement: e.target.value })}
              />
            </div>
            <div>
              <FieldLabel htmlFor="pd-imp">Implementation</FieldLabel>
              <Textarea
                id="pd-imp"
                defaultValue={project.implementation}
                onBlur={(e) => void updateRecord('projects', project.id, { implementation: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="pd-chal">Challenges</FieldLabel>
                <Textarea
                  id="pd-chal"
                  defaultValue={project.challenges}
                  onBlur={(e) => void updateRecord('projects', project.id, { challenges: e.target.value })}
                />
              </div>
              <div>
                <FieldLabel htmlFor="pd-sol">Solutions</FieldLabel>
                <Textarea
                  id="pd-sol"
                  defaultValue={project.solutions}
                  onBlur={(e) => void updateRecord('projects', project.id, { solutions: e.target.value })}
                />
              </div>
            </div>
            <div>
              <FieldLabel htmlFor="pd-out">Outcomes</FieldLabel>
              <Textarea
                id="pd-out"
                defaultValue={project.outcomes}
                onBlur={(e) => void updateRecord('projects', project.id, { outcomes: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--td-border)]">
              <div>
                <FieldLabel htmlFor="pd-prog">Progress ({project.progress}%)</FieldLabel>
                <Input
                  id="pd-prog"
                  type="range"
                  min={0}
                  max={100}
                  value={project.progress}
                  onChange={(e) => void updateRecord('projects', project.id, { progress: Number(e.target.value) })}
                />
              </div>
              <div>
                <FieldLabel htmlFor="pd-gh">GitHub URL</FieldLabel>
                <Input
                  id="pd-gh"
                  defaultValue={project.githubUrl}
                  onBlur={(e) => void updateRecord('projects', project.id, { githubUrl: e.target.value })}
                />
              </div>
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <section className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[var(--td-ink)]">
              Internal tasks ({projectTasks.length})
            </h2>
            <p className="text-xs text-[var(--td-ink-muted)]">
              Internal tasks stay private and are never shown on your public portfolio.
            </p>
            <form onSubmit={handleAddTask} className="flex gap-2">
              <Input
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add project task…"
              />
              <Button type="submit" variant="secondary" size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </form>
            <ul className="divide-y divide-[var(--td-border)]">
              {projectTasks.map((t) => (
                <li key={t.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <button
                    type="button"
                    onClick={() => void updateRecord('projectTasks', t.id, { isCompleted: !t.isCompleted })}
                    className="flex items-center gap-2 text-left min-w-0 cursor-pointer"
                  >
                    {t.isCompleted ? (
                      <CheckSquare className="w-4 h-4 text-[var(--td-primary)] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[var(--td-ink-subtle)] shrink-0" />
                    )}
                    <span className={t.isCompleted ? 'line-through text-[var(--td-ink-subtle)] truncate' : 'truncate'}>
                      {t.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteRecord('projectTasks', t.id)}
                    aria-label="Delete task"
                    className="text-[var(--td-ink-subtle)] hover:text-[var(--td-danger)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-[var(--td-ink)]">
              Milestones ({milestones.length})
            </h2>
            <form onSubmit={handleAddMilestone} className="flex gap-2">
              <Input
                value={newMilestone}
                onChange={(e) => setNewMilestone(e.target.value)}
                placeholder="Add milestone…"
              />
              <Button type="submit" variant="secondary" size="sm">
                <Plus className="w-4 h-4" />
              </Button>
            </form>
            <ul className="divide-y divide-[var(--td-border)]">
              {milestones.map((m) => (
                <li key={m.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                  <button
                    type="button"
                    onClick={() => void updateRecord('projectMilestones', m.id, { isCompleted: !m.isCompleted })}
                    className="flex items-center gap-2 text-left cursor-pointer"
                  >
                    {m.isCompleted ? (
                      <CheckSquare className="w-4 h-4 text-[var(--td-primary)] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[var(--td-ink-subtle)] shrink-0" />
                    )}
                    <span className={m.isCompleted ? 'line-through text-[var(--td-ink-subtle)]' : ''}>
                      {m.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteRecord('projectMilestones', m.id)}
                    aria-label="Delete milestone"
                    className="text-[var(--td-ink-subtle)] hover:text-[var(--td-danger)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete project?"
        message={`Delete "${project.name}" and its tasks and milestones?`}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await deleteRecord('projects', project.id);
          pushToast('Project deleted.', 'info');
          router.push('/projects');
        }}
      />
    </div>
  );
}

export default function ProjectDetailPage() {
  return (
    <AppShell>
      <ProjectDetailContent />
    </AppShell>
  );
}
