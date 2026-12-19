'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckSquare, Plus, Square, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import { Button, EmptyState, FieldLabel, Input, Modal, PageHeader, Textarea } from '@/components/ui-primitives';

function InterviewsContent() {
  const { data, createRecord, updateRecord, deleteRecord, pushToast } = useWorkspace();
  const [modalOpen, setModalOpen] = useState(false);
  const [company, setCompany] = useState('');
  const [stageTitle, setStageTitle] = useState('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [notes, setNotes] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stageTitle.trim()) return;
    await createRecord('interviews', {
      applicationId: null,
      company: company.trim(),
      stageTitle: stageTitle.trim(),
      scheduledAt,
      technicalQuestions: [],
      hrQuestions: [],
      prepChecklist: [],
      notes: notes.trim(),
      feedback: '',
      improvementAreas: '',
    });
    setCompany('');
    setStageTitle('');
    setNotes('');
    setModalOpen(false);
    pushToast('Interview stage added.');
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/career" className="inline-flex items-center gap-1.5 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] mb-4">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Career Tracker
        </Link>
        <PageHeader
          title="Interview Preparation"
          description="Prepare technical questions, HR stories, checklists, and post-interview feedback."
          actions={
            <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              Add interview
            </Button>
          }
        />
      </div>

      {data.interviews.length === 0 ? (
        <EmptyState
          title="No interviews scheduled"
          description="Add upcoming screening or technical interviews to keep your prep checklists and notes together."
          action={<Button variant="primary" onClick={() => setModalOpen(true)}>Add interview prep</Button>}
        />
      ) : (
        <div className="space-y-6">
          {data.interviews.map((item) => (
            <section
              key={item.id}
              className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--td-border)]">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">
                    {item.company ? `${item.company} — ` : ''}{item.stageTitle}
                  </h2>
                  {item.scheduledAt && (
                    <p className="font-mono-data text-xs text-[var(--td-ink-muted)] mt-0.5">
                      {item.scheduledAt.replace('T', ' ')}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void deleteRecord('interviews', item.id)}
                  aria-label="Delete interview"
                  className="text-[var(--td-ink-subtle)] hover:text-[var(--td-danger)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[var(--td-ink-subtle)]">
                    Technical questions ({item.technicalQuestions.length})
                  </h3>
                  {item.technicalQuestions.length === 0 ? (
                    <p className="text-xs text-[var(--td-ink-muted)]">None added yet.</p>
                  ) : (
                    item.technicalQuestions.map((q) => (
                      <div key={q.id} className="p-3 rounded border border-[var(--td-border)] text-xs space-y-1">
                        <p className="font-medium text-[var(--td-ink)]">{q.question}</p>
                        <p className="text-[var(--td-ink-muted)]">{q.answer}</p>
                      </div>
                    ))
                  )}
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-[var(--td-ink-subtle)]">
                    Prep checklist ({item.prepChecklist.length})
                  </h3>
                  {item.prepChecklist.length === 0 ? (
                    <p className="text-xs text-[var(--td-ink-muted)]">No checklist items yet.</p>
                  ) : (
                    item.prepChecklist.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          const next = item.prepChecklist.map((x) =>
                            x.id === c.id ? { ...x, done: !x.done } : x,
                          );
                          void updateRecord('interviews', item.id, { prepChecklist: next });
                        }}
                        className="w-full flex items-center gap-2 text-left text-xs py-1.5 cursor-pointer"
                      >
                        {c.done ? (
                          <CheckSquare className="w-4 h-4 text-[var(--td-primary)] shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-[var(--td-ink-subtle)] shrink-0" />
                        )}
                        <span className={c.done ? 'line-through text-[var(--td-ink-subtle)]' : 'text-[var(--td-ink)]'}>
                          {c.text}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add interview prep">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="in-co">Company</FieldLabel>
              <Input id="in-co" value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="in-dt">Scheduled date/time</FieldLabel>
              <Input id="in-dt" type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="in-stage" required>Stage title</FieldLabel>
            <Input id="in-stage" required value={stageTitle} onChange={(e) => setStageTitle(e.target.value)} placeholder="Technical screen" />
          </div>
          <div>
            <FieldLabel htmlFor="in-notes">Preparation notes</FieldLabel>
            <Textarea id="in-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save interview</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function InterviewsPage() {
  return (
    <AppShell>
      <InterviewsContent />
    </AppShell>
  );
}
