'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Globe, Lock, Plus } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  Select,
  Textarea,
} from '@/components/ui-primitives';
import { slugify } from '@/lib/domain';
import type { ProjectCategory, ProjectStatus } from '@/lib/types';

function ProjectsContent() {
  const { data, createRecord, pushToast } = useWorkspace();
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Cybersecurity');
  const [status, setStatus] = useState<ProjectStatus>('In Progress');
  const [description, setDescription] = useState('');
  const [techStackText, setTechStackText] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [isPublic, setIsPublic] = useState(false);

  const filtered = useMemo(
    () => data.projects.filter((p) => statusFilter === 'All' || p.status === statusFilter),
    [data.projects, statusFilter],
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const created = await createRecord('projects', {
      name: name.trim(),
      slug: `${slugify(name)}-${Date.now().toString(36).slice(-3)}`,
      description: description.trim(),
      category,
      status,
      progress: 0,
      startDate: new Date().toISOString().slice(0, 10),
      deadline: '',
      techStack: techStackText.split(',').map((s) => s.trim()).filter(Boolean),
      githubUrl: githubUrl.trim(),
      liveUrl: '',
      docsUrl: '',
      coverImage: category === 'Cybersecurity' ? '/images/portfolio-homelab.jpg' : '/images/portfolio-network.jpg',
      problemStatement: '',
      implementation: '',
      challenges: '',
      solutions: '',
      outcomes: '',
      lessonsLearned: '',
      isPublic,
    });
    if (created) {
      setName('');
      setDescription('');
      setTechStackText('');
      setGithubUrl('');
      setIsPublic(false);
      setModalOpen(false);
      pushToast('Project created.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Project Portfolio"
        description="Manage tasks, architecture notes, and milestones. Choose explicitly which projects publish to your public portfolio."
        actions={
          <>
            <Link href="/portfolio">
              <Button variant="secondary" size="sm">
                <Globe className="w-3.5 h-3.5" />
                View public portfolio
              </Button>
            </Link>
            <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              New project
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {['All', 'Idea', 'Planning', 'In Progress', 'Paused', 'Completed', 'Archived'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
              statusFilter === s
                ? 'bg-[var(--td-primary)] text-[var(--td-primary-ink)] border-[var(--td-primary)]'
                : 'bg-[var(--td-surface)] text-[var(--td-ink-muted)] border-[var(--td-border)] hover:text-[var(--td-ink)]'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No projects in this view"
          description="Document home labs, defensive scripts, or web engineering builds and publish selected case studies."
          action={<Button variant="primary" onClick={() => setModalOpen(true)}>Create project</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => (
            <Link
              key={project.id}
              href={`/projects/${project.id}`}
              className="group bg-[var(--td-surface)] border border-[var(--td-border)] hover:border-[var(--td-border-strong)] rounded-lg overflow-hidden flex flex-col transition-colors"
            >
              {project.coverImage ? (
                <div className="aspect-[16/9] overflow-hidden border-b border-[var(--td-border)] bg-[var(--td-surface-subtle)]">
                  <img
                    src={project.coverImage}
                    alt={project.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div className="aspect-[16/9] border-b border-[var(--td-border)] bg-[var(--td-surface-subtle)] flex items-end p-5">
                  <span className="font-mono-data text-xs text-[var(--td-ink-subtle)]">
                    {project.category}
                  </span>
                </div>
              )}

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-display text-base font-semibold text-[var(--td-ink)] group-hover:text-[var(--td-primary)]">
                      {project.name}
                    </h2>
                    {project.isPublic ? (
                      <Globe className="w-3.5 h-3.5 text-[var(--td-accent)] shrink-0 mt-1" aria-label="Public" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[var(--td-ink-subtle)] shrink-0 mt-1" aria-label="Private" />
                    )}
                  </div>
                  <p className="text-xs text-[var(--td-ink-muted)] mt-1.5 line-clamp-2 leading-relaxed">
                    {project.description || 'No description added yet.'}
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs text-[var(--td-ink-muted)] mb-1.5">
                    <span>{project.status}{project.isTemplate ? ' · Template' : ''}</span>
                    <span className="font-mono-data">{project.progress}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--td-surface-subtle)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--td-primary)]"
                      style={{ width: `${project.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create project">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel htmlFor="pr-name" required>Project name</FieldLabel>
            <Input id="pr-name" required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="pr-cat">Category</FieldLabel>
              <Select id="pr-cat" value={category} onChange={(e) => setCategory(e.target.value as ProjectCategory)}>
                <option value="Cybersecurity">Cybersecurity</option>
                <option value="Web development">Web development</option>
                <option value="AI and machine learning">AI and machine learning</option>
                <option value="Automation">Automation</option>
                <option value="Research">Research</option>
                <option value="Academic">Academic</option>
                <option value="Personal experiment">Personal experiment</option>
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="pr-stat">Status</FieldLabel>
              <Select id="pr-stat" value={status} onChange={(e) => setStatus(e.target.value as ProjectStatus)}>
                <option value="Idea">Idea</option>
                <option value="Planning">Planning</option>
                <option value="In Progress">In Progress</option>
                <option value="Paused">Paused</option>
                <option value="Completed">Completed</option>
              </Select>
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="pr-desc">Short description</FieldLabel>
            <Textarea id="pr-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="pr-stack">Tech stack (comma separated)</FieldLabel>
            <Input id="pr-stack" value={techStackText} onChange={(e) => setTechStackText(e.target.value)} placeholder="Python, Wireshark, Docker" />
          </div>
          <div>
            <FieldLabel htmlFor="pr-gh">GitHub URL</FieldLabel>
            <Input id="pr-gh" type="url" value={githubUrl} onChange={(e) => setGithubUrl(e.target.value)} placeholder="https://github.com/..." />
          </div>
          <label className="flex items-center gap-2 text-sm text-[var(--td-ink)] cursor-pointer">
            <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} className="accent-[var(--td-primary)]" />
            Publish summary to public portfolio (/portfolio)
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Create project</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <AppShell>
      <ProjectsContent />
    </AppShell>
  );
}
