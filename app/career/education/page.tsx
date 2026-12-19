'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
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

function EducationContent() {
  const { data, createRecord, updateRecord, deleteRecord, pushToast } = useWorkspace();
  const [modalOpen, setModalOpen] = useState(false);

  const [university, setUniversity] = useState('');
  const [program, setProgram] = useState('');
  const [country, setCountry] = useState('Germany');
  const [tuition, setTuition] = useState('');
  const [scholarship, setScholarship] = useState('');
  const [languageRequirements, setLanguageRequirements] = useState('English C1');
  const [deadline, setDeadline] = useState('');
  const [admissionRequirements, setAdmissionRequirements] = useState('');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!university.trim() || !program.trim()) return;
    await createRecord('educationApplications', {
      university: university.trim(),
      program: program.trim(),
      country: country.trim() || 'Germany',
      tuition: tuition.trim(),
      scholarship: scholarship.trim(),
      admissionRequirements: admissionRequirements.trim(),
      languageRequirements: languageRequirements.trim(),
      deadline,
      requiredDocuments: [],
      status: 'Researching',
      notes: '',
    });
    setUniversity('');
    setProgram('');
    setModalOpen(false);
    pushToast('University program added.');
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/career" className="inline-flex items-center gap-1.5 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] mb-4">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Career Tracker
        </Link>
        <PageHeader
          title="Germany Master's Preparation"
          description="Plan university applications independently from job applications, including tuition, language requirements, and document readiness."
          actions={
            <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              Add program
            </Button>
          }
        />
      </div>

      {data.educationApplications.length === 0 ? (
        <EmptyState
          title="No education programs tracked"
          description="Add target Master's degrees, scholarships, language requirements, and application deadlines."
          action={<Button variant="primary" onClick={() => setModalOpen(true)}>Add first program</Button>}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {data.educationApplications.map((edu) => (
            <section
              key={edu.id}
              className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">
                    {edu.university}
                  </h2>
                  <p className="text-sm text-[var(--td-ink-muted)]">{edu.program}</p>
                  <p className="text-xs text-[var(--td-ink-subtle)] mt-1">
                    {edu.country}
                    {edu.deadline ? ` · Deadline ${edu.deadline}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void deleteRecord('educationApplications', edu.id)}
                  aria-label={`Delete ${edu.university}`}
                  className="text-[var(--td-ink-subtle)] hover:text-[var(--td-danger)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <dl className="grid grid-cols-2 gap-3 text-xs pt-3 border-t border-[var(--td-border)]">
                <div>
                  <dt className="text-[var(--td-ink-subtle)]">Tuition</dt>
                  <dd className="text-[var(--td-ink)] mt-0.5">{edu.tuition || 'Verify'}</dd>
                </div>
                <div>
                  <dt className="text-[var(--td-ink-subtle)]">Scholarship</dt>
                  <dd className="text-[var(--td-ink)] mt-0.5">{edu.scholarship || '—'}</dd>
                </div>
                <div>
                  <dt className="text-[var(--td-ink-subtle)]">Language</dt>
                  <dd className="text-[var(--td-ink)] mt-0.5">{edu.languageRequirements || '—'}</dd>
                </div>
                <div>
                  <dt className="text-[var(--td-ink-subtle)]">Status</dt>
                  <dd className="mt-0.5">
                    <Select
                      value={edu.status}
                      onChange={(e) =>
                        void updateRecord('educationApplications', edu.id, { status: e.target.value })
                      }
                      className="min-h-[30px] py-0.5 text-xs"
                    >
                      <option value="Researching">Researching</option>
                      <option value="Preparing">Preparing</option>
                      <option value="Submitted">Submitted</option>
                      <option value="Admitted">Admitted</option>
                      <option value="Rejected">Rejected</option>
                    </Select>
                  </dd>
                </div>
              </dl>

              {edu.requiredDocuments.length > 0 && (
                <div className="pt-3 border-t border-[var(--td-border)] space-y-2">
                  <h3 className="text-xs font-medium text-[var(--td-ink-subtle)]">Required documents</h3>
                  <ul className="space-y-1.5">
                    {edu.requiredDocuments.map((doc) => (
                      <li key={doc.id} className="flex items-center justify-between text-xs">
                        <span className="text-[var(--td-ink)]">{doc.name}</span>
                        <span className="text-[var(--td-ink-muted)]">{doc.status}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          ))}
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Master's program">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="ed-uni" required>University</FieldLabel>
              <Input id="ed-uni" required value={university} onChange={(e) => setUniversity(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="ed-prog" required>Program</FieldLabel>
              <Input id="ed-prog" required value={program} onChange={(e) => setProgram(e.target.value)} placeholder="M.Sc. Cybersecurity" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="ed-country">Country</FieldLabel>
              <Input id="ed-country" value={country} onChange={(e) => setCountry(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="ed-tuition">Tuition</FieldLabel>
              <Input id="ed-tuition" value={tuition} onChange={(e) => setTuition(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="ed-dl">Deadline</FieldLabel>
              <Input id="ed-dl" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="ed-schol">Scholarship</FieldLabel>
              <Input id="ed-schol" value={scholarship} onChange={(e) => setScholarship(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="ed-lang">Language requirements</FieldLabel>
              <Input id="ed-lang" value={languageRequirements} onChange={(e) => setLanguageRequirements(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="ed-adm">Admission requirements</FieldLabel>
            <Textarea id="ed-adm" value={admissionRequirements} onChange={(e) => setAdmissionRequirements(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save program</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function EducationPage() {
  return (
    <AppShell>
      <EducationContent />
    </AppShell>
  );
}
