'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Shield } from 'lucide-react';
import { useWorkspace } from '@/components/workspace-provider';
import { filterValidPublicProjects, sanitizeExternalUrl } from '@/lib/domain';
import { Button, EmptyState } from '@/components/ui-primitives';
import type { ProjectRecord } from '@/lib/types';

export default function PublicPortfolioPage() {
  const { data, mode } = useWorkspace();
  const [cloudPublic, setCloudPublic] = useState<ProjectRecord[] | null>(null);

  useEffect(() => {
    fetch('/api/portfolio')
      .then((res) => (res.ok ? res.json() : null))
      .then((body: { projects?: ProjectRecord[] } | null) => {
        if (body && Array.isArray(body.projects) && body.projects.length > 0) {
          setCloudPublic(body.projects);
        }
      })
      .catch(() => {});
  }, []);

  const visibleProjects =
    cloudPublic && cloudPublic.length > 0
      ? cloudPublic
      : filterValidPublicProjects(data.projects);

  return (
    <div className="min-h-screen bg-[var(--td-bg)] text-[var(--td-ink)]">
      <header className="sticky top-0 z-30 h-16 px-6 lg:px-10 bg-[var(--td-bg)]/95 backdrop-blur-sm border-b border-[var(--td-border)] flex items-center justify-between gap-8">
        <Link href="/" className="inline-flex items-center gap-2 font-display text-lg font-semibold whitespace-nowrap">
          <Shield className="w-4 h-4 text-[var(--td-primary)]" />
          TraceDeck
        </Link>
        <nav className="flex items-center gap-5 text-sm text-[var(--td-ink-muted)]">
          <Link href="/" className="hover:text-[var(--td-ink)] whitespace-nowrap">Overview</Link>
          <Link href="/dashboard" className="hover:text-[var(--td-ink)] whitespace-nowrap">Workspace</Link>
        </nav>
      </header>

      <main className="max-w-[1200px] mx-auto px-6 lg:px-10 py-14 space-y-12">
        <header className="pb-8 border-b border-[var(--td-border)]">
          <p className="text-xs font-medium text-[var(--td-accent)] mb-2">
            Public Engineering Portfolio
          </p>
          <h1 className="font-display text-4xl font-semibold tracking-tight text-[var(--td-ink)]">
            Selected technical work
          </h1>
          <p className="mt-3 text-sm text-[var(--td-ink-muted)] max-w-2xl leading-relaxed">
            Only projects explicitly marked public appear on this page. Private notes, internal tasks, credentials, and personal career records are never exposed.
          </p>
        </header>

        {visibleProjects.length === 0 ? (
          <EmptyState
            title="No public projects published yet"
            description="Open the Projects module in TraceDeck and switch any finished or documented project to Public to showcase it here."
            action={
              <Link href={mode === 'unauthenticated' ? '/login' : '/projects'}>
                <Button variant="primary">Manage projects</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-12">
            {visibleProjects.map((project) => {
              const gh = sanitizeExternalUrl(project.githubUrl);
              const live = sanitizeExternalUrl(project.liveUrl);
              return (
                <article
                  key={project.id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pb-12 border-b border-[var(--td-border)]"
                >
                  <div className="lg:col-span-5">
                    {project.coverImage ? (
                      <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[var(--td-border)] bg-[var(--td-surface)]">
                        <img
                          src={project.coverImage}
                          alt={project.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="aspect-[4/3] rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] flex items-end p-6">
                        <span className="font-mono-data text-xs text-[var(--td-ink-subtle)]">
                          {project.category}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="lg:col-span-7 space-y-4">
                    <div>
                      <p className="text-xs text-[var(--td-ink-muted)]">
                        {project.category} · {project.status}
                        {project.isTemplate ? ' · Template example' : ''}
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-semibold text-[var(--td-ink)]">
                        {project.name}
                      </h2>
                      <p className="mt-2 text-sm text-[var(--td-ink-muted)] leading-relaxed">
                        {project.description}
                      </p>
                    </div>

                    {project.problemStatement && (
                      <div>
                        <h3 className="text-xs font-semibold text-[var(--td-ink)]">Problem</h3>
                        <p className="text-sm text-[var(--td-ink-muted)] mt-1">{project.problemStatement}</p>
                      </div>
                    )}
                    {project.implementation && (
                      <div>
                        <h3 className="text-xs font-semibold text-[var(--td-ink)]">Implementation</h3>
                        <p className="text-sm text-[var(--td-ink-muted)] mt-1">{project.implementation}</p>
                      </div>
                    )}
                    {project.outcomes && (
                      <div>
                        <h3 className="text-xs font-semibold text-[var(--td-ink)]">Outcomes</h3>
                        <p className="text-sm text-[var(--td-ink-muted)] mt-1">{project.outcomes}</p>
                      </div>
                    )}

                    {project.techStack.length > 0 && (
                      <p className="text-xs font-mono-data text-[var(--td-ink-subtle)] pt-1">
                        {project.techStack.join(' · ')}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-3 pt-2">
                      {gh && (
                        <a href={gh} target="_blank" rel="noopener noreferrer">
                          <Button variant="secondary" size="sm">
                            GitHub repository
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </a>
                      )}
                      {live && (
                        <a href={live} target="_blank" rel="noopener noreferrer">
                          <Button variant="primary" size="sm">
                            Live deployment
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Button>
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
