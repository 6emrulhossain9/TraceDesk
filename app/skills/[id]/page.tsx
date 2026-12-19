'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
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
import { PROFICIENCY_LEVELS } from '@/lib/domain';
import type { PriorityLevel, ProficiencyLevel, SkillStatus } from '@/lib/types';

function SkillDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { data, createRecord, updateRecord, deleteRecord, pushToast } = useWorkspace();

  const skill = data.skills.find((s) => s.id === params.id);
  const evidence = useMemo(
    () => data.skillEvidence.filter((e) => e.skillId === params.id),
    [data.skillEvidence, params.id],
  );
  const relatedLabs = useMemo(
    () => data.labs.filter((l) => l.relatedSkillIds.includes(params.id)),
    [data.labs, params.id],
  );

  const [evTitle, setEvTitle] = useState('');
  const [evType, setEvType] = useState('Lab');
  const [evSummary, setEvSummary] = useState('');
  const [evUrl, setEvUrl] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!skill) {
    return (
      <EmptyState
        title="Skill not found"
        description="This skill may have been deleted or belongs to a different account."
        action={
          <Link href="/skills">
            <Button variant="secondary">Back to Skills</Button>
          </Link>
        }
      />
    );
  }

  const handleAddEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim()) return;
    const created = await createRecord('skillEvidence', {
      skillId: skill.id,
      title: evTitle.trim(),
      evidenceType: evType,
      summary: evSummary.trim(),
      url: evUrl.trim(),
      labId: null,
      projectId: null,
      loggedAt: new Date().toISOString().slice(0, 10),
    });
    if (created) {
      setEvTitle('');
      setEvSummary('');
      setEvUrl('');
      pushToast('Evidence logged.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/skills"
          className="inline-flex items-center gap-1.5 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Skills
        </Link>
        <PageHeader
          title={skill.name}
          description={`${skill.categoryName} · ${skill.status}${skill.isTemplate ? ' · Starter template' : ''}`}
          actions={
            <Button variant="danger" size="sm" onClick={() => setConfirmDelete(true)}>
              <Trash2 className="w-3.5 h-3.5" />
              Delete skill
            </Button>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Manual Assessment */}
        <section className="lg:col-span-5 bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">
            Assessment & details
          </h2>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="det-cur">Current level</FieldLabel>
              <Select
                id="det-cur"
                value={skill.currentProficiency}
                onChange={(e) => {
                  void updateRecord('skills', skill.id, {
                    currentProficiency: e.target.value as ProficiencyLevel,
                  });
                  pushToast('Proficiency updated.');
                }}
              >
                {PROFICIENCY_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="det-tgt">Target level</FieldLabel>
              <Select
                id="det-tgt"
                value={skill.targetProficiency}
                onChange={(e) => {
                  void updateRecord('skills', skill.id, {
                    targetProficiency: e.target.value as ProficiencyLevel,
                  });
                  pushToast('Target level updated.');
                }}
              >
                {PROFICIENCY_LEVELS.map((l) => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="det-status">Status</FieldLabel>
              <Select
                id="det-status"
                value={skill.status}
                onChange={(e) =>
                  void updateRecord('skills', skill.id, { status: e.target.value as SkillStatus })
                }
              >
                <option value="Planned">Planned</option>
                <option value="Learning">Learning</option>
                <option value="Practicing">Practicing</option>
                <option value="Proficient">Proficient</option>
                <option value="Paused">Paused</option>
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="det-pri">Priority</FieldLabel>
              <Select
                id="det-pri"
                value={skill.priority}
                onChange={(e) =>
                  void updateRecord('skills', skill.id, { priority: e.target.value as PriorityLevel })
                }
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </Select>
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="det-notes">Personal notes</FieldLabel>
            <Textarea
              id="det-notes"
              defaultValue={skill.personalNotes}
              onBlur={(e) => {
                if (e.target.value !== skill.personalNotes) {
                  void updateRecord('skills', skill.id, { personalNotes: e.target.value });
                  pushToast('Notes saved.');
                }
              }}
              placeholder="Record observations, weak areas, and next labs to run…"
            />
          </div>

          {relatedLabs.length > 0 && (
            <div className="pt-4 border-t border-[var(--td-border)]">
              <h3 className="text-xs font-medium text-[var(--td-ink-subtle)] mb-2">
                Related Cyber Labs
              </h3>
              <ul className="space-y-1.5">
                {relatedLabs.map((l) => (
                  <li key={l.id}>
                    <Link
                      href={`/labs/${l.id}`}
                      className="text-sm text-[var(--td-primary)] hover:underline"
                    >
                      {l.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Evidence log */}
        <section className="lg:col-span-7 bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6 space-y-6">
          <div>
            <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">
              Documented evidence ({evidence.length})
            </h2>
            <p className="text-xs text-[var(--td-ink-muted)] mt-0.5">
              Attach completed labs, writeups, scripts, or project milestones proving real capability.
            </p>
          </div>

          <form onSubmit={handleAddEvidence} className="space-y-3 pb-6 border-b border-[var(--td-border)]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="ev-title" required>Evidence title</FieldLabel>
                <Input
                  id="ev-title"
                  required
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="e.g., Built Wireshark DNS anomaly writeup"
                />
              </div>
              <div>
                <FieldLabel htmlFor="ev-type">Type</FieldLabel>
                <Select id="ev-type" value={evType} onChange={(e) => setEvType(e.target.value)}>
                  <option value="Lab">Lab</option>
                  <option value="Project">Project</option>
                  <option value="Note">Technical Note</option>
                  <option value="Certification">Certification</option>
                  <option value="Code">Code Repository</option>
                </Select>
              </div>
            </div>
            <div>
              <FieldLabel htmlFor="ev-summary">Summary</FieldLabel>
              <Input
                id="ev-summary"
                value={evSummary}
                onChange={(e) => setEvSummary(e.target.value)}
                placeholder="Concise takeaway or verification result"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3 items-end">
              <div className="flex-1 w-full">
                <FieldLabel htmlFor="ev-url">Reference link (optional)</FieldLabel>
                <Input
                  id="ev-url"
                  type="url"
                  value={evUrl}
                  onChange={(e) => setEvUrl(e.target.value)}
                  placeholder="https://github.com/..."
                />
              </div>
              <Button type="submit" variant="primary" size="sm">
                <Plus className="w-3.5 h-3.5" />
                Attach evidence
              </Button>
            </div>
          </form>

          {evidence.length === 0 ? (
            <p className="text-sm text-[var(--td-ink-muted)] text-center py-6">
              No evidence attached yet. Add practical proof above before raising your proficiency level.
            </p>
          ) : (
            <ul className="divide-y divide-[var(--td-border)]">
              {evidence.map((item) => (
                <li key={item.id} className="py-3.5 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--td-ink)]">{item.title}</div>
                    <div className="text-xs text-[var(--td-ink-muted)] mt-0.5">
                      {item.evidenceType} · <span className="font-mono-data">{item.loggedAt}</span>
                    </div>
                    {item.summary && (
                      <p className="text-xs text-[var(--td-ink-muted)] mt-1">{item.summary}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteRecord('skillEvidence', item.id)}
                    aria-label={`Remove evidence "${item.title}"`}
                    className="text-[var(--td-ink-subtle)] hover:text-[var(--td-danger)] p-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete skill?"
        message={`Delete "${skill.name}" and its attached evidence? This action cannot be undone.`}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={async () => {
          await deleteRecord('skills', skill.id);
          pushToast('Skill deleted.', 'info');
          router.push('/skills');
        }}
      />
    </div>
  );
}

export default function SkillDetailPage() {
  return (
    <AppShell>
      <SkillDetailContent />
    </AppShell>
  );
}
