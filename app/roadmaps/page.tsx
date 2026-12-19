'use client';

import React, { useMemo, useState } from 'react';
import { Check, Plus, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import {
  Button,
  EmptyState,
  FieldLabel,
  Input,
  Modal,
  PageHeader,
  Textarea,
} from '@/components/ui-primitives';
import { calculatePathCompletion } from '@/lib/domain';
import { ROADMAP_TEMPLATES } from '@/lib/starter-templates';

function RoadmapsContent() {
  const { data, createRecord, updateRecord, deleteRecord, pushToast } = useWorkspace();
  const [selectedPathId, setSelectedPathId] = useState<string>(data.learningPaths[0]?.id ?? '');
  const [pathModalOpen, setPathModalOpen] = useState(false);
  const [newPathTitle, setNewPathTitle] = useState('');
  const [newPathRole, setNewPathRole] = useState('');
  const [newPathDesc, setNewPathDesc] = useState('');
  const [stepTitle, setStepTitle] = useState('');
  const [stepMilestone, setStepMilestone] = useState('');

  const activePath =
    data.learningPaths.find((p) => p.id === selectedPathId) ?? data.learningPaths[0] ?? null;

  const steps = useMemo(() => {
    if (!activePath) return [];
    return data.learningPathSteps
      .filter((s) => s.pathId === activePath.id)
      .sort((a, b) => a.stageOrder - b.stageOrder);
  }, [activePath, data.learningPathSteps]);

  const progress = useMemo(() => calculatePathCompletion(steps), [steps]);

  const handleCreatePath = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPathTitle.trim()) return;
    const created = await createRecord('learningPaths', {
      title: newPathTitle.trim(),
      targetRole: newPathRole.trim(),
      description: newPathDesc.trim(),
    });
    if (created) {
      setSelectedPathId(created.id);
      setNewPathTitle('');
      setNewPathRole('');
      setNewPathDesc('');
      setPathModalOpen(false);
      pushToast('Learning roadmap created.');
    }
  };

  const handleAddTemplatePath = async (templateId: string) => {
    const tpl = ROADMAP_TEMPLATES.find((t) => t.id === templateId);
    if (!tpl) return;
    const created = await createRecord('learningPaths', {
      title: `${tpl.title} Roadmap`,
      targetRole: tpl.title,
      description: tpl.description,
    });
    if (!created) return;
    for (let i = 0; i < tpl.steps.length; i += 1) {
      await createRecord('learningPathSteps', {
        pathId: created.id,
        title: tpl.steps[i],
        description: '',
        stageOrder: i + 1,
        prerequisiteStepId: null,
        milestoneLabel: `Stage ${i + 1}`,
        resources: [],
        skillId: null,
        isCompleted: false,
        completedAt: '',
      });
    }
    setSelectedPathId(created.id);
    pushToast(`Imported "${tpl.title}" roadmap template.`);
  };

  const handleAddStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePath || !stepTitle.trim()) return;
    const created = await createRecord('learningPathSteps', {
      pathId: activePath.id,
      title: stepTitle.trim(),
      description: '',
      stageOrder: steps.length + 1,
      prerequisiteStepId: steps[steps.length - 1]?.id ?? null,
      milestoneLabel: stepMilestone.trim() || `Stage ${steps.length + 1}`,
      resources: [],
      skillId: null,
      isCompleted: false,
      completedAt: '',
    });
    if (created) {
      setStepTitle('');
      setStepMilestone('');
      pushToast('Stage added.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skill Roadmaps"
        description="Build sequential learning paths with prerequisites, milestones, and stage-by-stage completion tracking."
        actions={
          <Button variant="primary" size="sm" onClick={() => setPathModalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            New roadmap
          </Button>
        }
      />

      {data.learningPaths.length === 0 ? (
        <div className="space-y-6">
          <EmptyState
            title="No learning roadmaps yet"
            description="Create a custom roadmap or start from one of the editable role templates below."
            action={
              <Button variant="primary" onClick={() => setPathModalOpen(true)}>
                Create custom roadmap
              </Button>
            }
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {ROADMAP_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="p-5 rounded-lg bg-[var(--td-surface)] border border-[var(--td-border)] flex flex-col justify-between gap-4"
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-[var(--td-ink)]">
                    {tpl.title}
                  </h3>
                  <p className="text-xs text-[var(--td-ink-muted)] mt-1 leading-relaxed">
                    {tpl.description}
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={() => void handleAddTemplatePath(tpl.id)}>
                  Import editable template
                </Button>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Roadmap selector rail */}
          <aside className="lg:col-span-4 space-y-2">
            {data.learningPaths.map((p) => {
              const pSteps = data.learningPathSteps.filter((s) => s.pathId === p.id);
              const pct = calculatePathCompletion(pSteps).percent;
              const isSelected = activePath?.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPathId(p.id)}
                  className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--td-accent-soft)] border-[var(--td-primary)]'
                      : 'bg-[var(--td-surface)] border-[var(--td-border)] hover:border-[var(--td-border-strong)]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-[var(--td-ink)] truncate">{p.title}</span>
                    <span className="font-mono-data text-xs text-[var(--td-ink-muted)]">{pct}%</span>
                  </div>
                  <p className="text-xs text-[var(--td-ink-muted)] mt-1 line-clamp-2">
                    {p.description || p.targetRole || 'Custom learning path'}
                  </p>
                </button>
              );
            })}

            <div className="pt-4 border-t border-[var(--td-border)]">
              <p className="text-xs font-medium text-[var(--td-ink-subtle)] mb-2">
                Add role template
              </p>
              <div className="space-y-1.5">
                {ROADMAP_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => void handleAddTemplatePath(tpl.id)}
                    className="w-full text-left px-3 py-2 rounded text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] hover:bg-[var(--td-surface)] border border-transparent hover:border-[var(--td-border)] cursor-pointer"
                  >
                    + {tpl.title}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Visual Stage Tree */}
          {activePath && (
            <section className="lg:col-span-8 bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--td-border)]">
                <div>
                  <h2 className="font-display text-xl font-semibold text-[var(--td-ink)]">
                    {activePath.title}
                  </h2>
                  <p className="text-xs text-[var(--td-ink-muted)] mt-1">
                    {progress.completed} of {progress.total} milestones completed · {progress.percent}%
                  </p>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={async () => {
                    await deleteRecord('learningPaths', activePath.id);
                    setSelectedPathId('');
                    pushToast('Roadmap removed.', 'info');
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </Button>
              </div>

              <div className="mt-4 h-1.5 w-full rounded-full bg-[var(--td-surface-subtle)] overflow-hidden">
                <div
                  className="h-full bg-[var(--td-primary)] transition-all duration-200"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>

              {/* Connected sequential stages */}
              <ol className="mt-6 relative space-y-4">
                {steps.map((step, index) => (
                  <li key={step.id} className="relative flex items-start gap-4">
                    <div className="flex flex-col items-center shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          void updateRecord('learningPathSteps', step.id, {
                            isCompleted: !step.isCompleted,
                            completedAt: !step.isCompleted ? new Date().toISOString().slice(0, 10) : '',
                          })
                        }
                        aria-label={step.isCompleted ? `Mark stage "${step.title}" incomplete` : `Complete stage "${step.title}"`}
                        className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                          step.isCompleted
                            ? 'bg-[var(--td-primary)] border-[var(--td-primary)] text-white'
                            : 'bg-[var(--td-surface)] border-[var(--td-border-strong)] text-[var(--td-ink-subtle)] hover:border-[var(--td-primary)]'
                        }`}
                      >
                        {step.isCompleted ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <span className="font-mono-data text-[11px]">{index + 1}</span>
                        )}
                      </button>
                      {index < steps.length - 1 && (
                        <div className="w-px h-8 bg-[var(--td-border-strong)] my-1" aria-hidden="true" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 pt-0.5 flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-mono-data text-[var(--td-ink-subtle)]">
                          {step.milestoneLabel || `Stage ${index + 1}`}
                          {index > 0 ? ` · Prereq: Stage ${index}` : ' · Foundation'}
                        </p>
                        <p
                          className={`text-sm font-medium mt-0.5 ${
                            step.isCompleted
                              ? 'line-through text-[var(--td-ink-subtle)]'
                              : 'text-[var(--td-ink)]'
                          }`}
                        >
                          {step.title}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void deleteRecord('learningPathSteps', step.id)}
                        aria-label={`Remove stage "${step.title}"`}
                        className="text-[var(--td-ink-subtle)] hover:text-[var(--td-danger)] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ol>

              <form onSubmit={handleAddStep} className="mt-6 pt-5 border-t border-[var(--td-border)] flex flex-col sm:flex-row gap-2">
                <Input
                  value={stepTitle}
                  onChange={(e) => setStepTitle(e.target.value)}
                  placeholder="Add next learning stage or prerequisite milestone…"
                  className="flex-1"
                />
                <Input
                  value={stepMilestone}
                  onChange={(e) => setStepMilestone(e.target.value)}
                  placeholder="Milestone label"
                  className="sm:w-36"
                />
                <Button type="submit" variant="secondary" disabled={!stepTitle.trim()}>
                  <Plus className="w-4 h-4" />
                  Add stage
                </Button>
              </form>
            </section>
          )}
        </div>
      )}

      <Modal
        open={pathModalOpen}
        onClose={() => setPathModalOpen(false)}
        title="Create learning roadmap"
      >
        <form onSubmit={handleCreatePath} className="space-y-4">
          <div>
            <FieldLabel htmlFor="lp-title" required>Roadmap title</FieldLabel>
            <Input
              id="lp-title"
              required
              value={newPathTitle}
              onChange={(e) => setNewPathTitle(e.target.value)}
              placeholder="e.g., Detection Engineering Path"
            />
          </div>
          <div>
            <FieldLabel htmlFor="lp-role">Target role</FieldLabel>
            <Input
              id="lp-role"
              value={newPathRole}
              onChange={(e) => setNewPathRole(e.target.value)}
              placeholder="e.g., SOC Analyst Tier 1"
            />
          </div>
          <div>
            <FieldLabel htmlFor="lp-desc">Description</FieldLabel>
            <Textarea
              id="lp-desc"
              value={newPathDesc}
              onChange={(e) => setNewPathDesc(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setPathModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">Create roadmap</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function RoadmapsPage() {
  return (
    <AppShell>
      <RoadmapsContent />
    </AppShell>
  );
}
