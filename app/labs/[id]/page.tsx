'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Download, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import { Button, ConfirmDialog, EmptyState, PageHeader, Select } from '@/components/ui-primitives';
import { formatLabToMarkdown, slugify } from '@/lib/domain';
import { exportAsMarkdown } from '@/lib/export-utils';
import type { LabStatus } from '@/lib/types';

function LabDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data, updateRecord, deleteRecord, pushToast } = useWorkspace();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const lab = data.labs.find((l) => l.id === params.id);
  if (!lab) {
    return (
      <EmptyState
        title="Lab record not found"
        description="This entry may have been removed or belongs to another workspace."
        action={
          <Link href="/labs">
            <Button variant="secondary">Back to Cyber Lab Journal</Button>
          </Link>
        }
      />
    );
  }

  const handleExport = () => {
    exportAsMarkdown(`${slugify(lab.title)}.md`, formatLabToMarkdown(lab));
    pushToast('Exported lab report as Markdown.');
  };

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/labs"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Cyber Lab Journal
        </Link>
        <PageHeader
          title={lab.title}
          description={`${lab.platform} · ${lab.category} · ${lab.difficulty} · ${lab.durationMinutes} min${lab.dateCompleted ? ` · Completed ${lab.dateCompleted}` : ''}`}
          actions={
            <>
              <Select
                aria-label="Update lab status"
                value={lab.status}
                onChange={(e) => {
                  const status = e.target.value as LabStatus;
                  void updateRecord('labs', lab.id, {
                    status,
                    dateCompleted: status === 'Completed' ? new Date().toISOString().slice(0, 10) : '',
                  });
                  pushToast('Lab status updated.');
                }}
                className="w-36"
              >
                <option value="Planned">Planned</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </Select>
              <Button variant="secondary" size="sm" onClick={handleExport}>
                <Download className="w-3.5 h-3.5" />
                Export Markdown
              </Button>
              <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
                <Trash2 className="w-3.5 h-3.5" />
                Delete
              </Button>
            </>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <article className="lg:col-span-8 space-y-6">
          {[
            { heading: 'Learning objectives', body: lab.objectives },
            { heading: 'Methodology', body: lab.methodology },
            { heading: 'Technical notes', body: lab.technicalNotes },
            { heading: 'Challenges encountered', body: lab.challenges },
            { heading: 'Findings', body: lab.findings },
            { heading: 'Lessons learned', body: lab.lessonsLearned },
          ].map((sec) => (
            <section
              key={sec.heading}
              className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6"
            >
              <h2 className="font-display text-base font-semibold text-[var(--td-ink)] mb-2">
                {sec.heading}
              </h2>
              <p className="text-sm text-[var(--td-ink-muted)] leading-relaxed whitespace-pre-wrap">
                {sec.body || 'No details recorded yet.'}
              </p>
            </section>
          ))}

          {lab.securityFinding && (
            <section className="bg-[var(--td-surface)] border border-[var(--td-border-strong)] rounded-lg p-6 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-[var(--td-border)]">
                <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">
                  Security finding: {lab.securityFinding.title}
                </h2>
                <span className="text-xs font-medium text-[var(--td-warning)]">
                  {lab.securityFinding.severity} severity
                </span>
              </div>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-[var(--td-ink-subtle)]">Category</dt>
                  <dd className="text-[var(--td-ink)]">{lab.securityFinding.vulnerabilityCategory}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[var(--td-ink-subtle)]">Affected component</dt>
                  <dd className="text-[var(--td-ink)]">{lab.securityFinding.affectedComponent}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[var(--td-ink-subtle)]">Evidence</dt>
                  <dd className="text-[var(--td-ink-muted)] whitespace-pre-wrap">{lab.securityFinding.evidence || 'N/A'}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs text-[var(--td-ink-subtle)]">Remediation</dt>
                  <dd className="text-[var(--td-ink)] whitespace-pre-wrap">{lab.securityFinding.remediation || 'N/A'}</dd>
                </div>
              </dl>
            </section>
          )}
        </article>

        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-5 space-y-4">
            <h2 className="font-display text-sm font-semibold text-[var(--td-ink)]">Tools used</h2>
            <p className="text-xs text-[var(--td-ink-muted)] font-mono-data">
              {lab.toolsUsed.length ? lab.toolsUsed.join(' · ') : 'None recorded'}
            </p>
            <div className="pt-3 border-t border-[var(--td-border)]">
              <h2 className="font-display text-sm font-semibold text-[var(--td-ink)] mb-1">
                Technologies
              </h2>
              <p className="text-xs text-[var(--td-ink-muted)]">
                {lab.technologies.length ? lab.technologies.join(' · ') : 'None recorded'}
              </p>
            </div>
          </div>
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete lab record?"
        message={`Delete "${lab.title}" permanently from your Cyber Lab Journal?`}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await deleteRecord('labs', lab.id);
          pushToast('Lab record deleted.', 'info');
          router.push('/labs');
        }}
      />
    </div>
  );
}

export default function LabDetailPage() {
  return (
    <AppShell>
      <LabDetailContent />
    </AppShell>
  );
}
