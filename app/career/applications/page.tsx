'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, Plus, Trash2 } from 'lucide-react';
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
import { exportAsCsv } from '@/lib/export-utils';
import type { ApplicationStatus } from '@/lib/types';

const STATUSES: ApplicationStatus[] = [
  'Interested',
  'Preparing',
  'Applied',
  'Assessment',
  'Interview',
  'Offer',
  'Rejected',
  'Withdrawn',
];

function ApplicationsContent() {
  const { data, createRecord, updateRecord, deleteRecord, pushToast } = useWorkspace();
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [location, setLocation] = useState('');
  const [jobType, setJobType] = useState('Internship');
  const [salaryRange, setSalaryRange] = useState('');
  const [applicationUrl, setApplicationUrl] = useState('');
  const [status, setStatus] = useState<ApplicationStatus>('Preparing');
  const [deadline, setDeadline] = useState('');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(
    () => data.jobApplications.filter((a) => statusFilter === 'All' || a.status === statusFilter),
    [data.jobApplications, statusFilter],
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !position.trim()) return;
    const created = await createRecord('jobApplications', {
      company: company.trim(),
      position: position.trim(),
      location: location.trim(),
      jobType,
      salaryRange: salaryRange.trim(),
      applicationUrl: applicationUrl.trim(),
      appliedDate: status === 'Applied' ? new Date().toISOString().slice(0, 10) : '',
      deadline,
      status,
      contactPerson: '',
      interviewDate: '',
      followUpDate: '',
      notes: notes.trim(),
    });
    if (created) {
      setCompany('');
      setPosition('');
      setNotes('');
      setModalOpen(false);
      pushToast('Application added.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <Link href="/career" className="inline-flex items-center gap-1.5 text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] mb-4">
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Career Tracker
        </Link>
        <PageHeader
          title="Job Applications"
          description="Monitor cybersecurity roles, internships, deadlines, and follow-ups."
          actions={
            <>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  exportAsCsv(
                    'tracedeck-applications.csv',
                    data.jobApplications.map((a) => ({
                      company: a.company,
                      position: a.position,
                      location: a.location,
                      status: a.status,
                      jobType: a.jobType,
                      deadline: a.deadline,
                      appliedDate: a.appliedDate,
                    })),
                  );
                  pushToast('Applications exported to CSV.');
                }}
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </Button>
              <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
                <Plus className="w-3.5 h-3.5" />
                Add application
              </Button>
            </>
          }
        />
      </div>

      <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-48">
        <option value="All">All statuses</option>
        {STATUSES.map((s) => (
          <option key={s} value={s}>{s}</option>
        ))}
      </Select>

      {filtered.length === 0 ? (
        <EmptyState
          title="No applications logged"
          description="Track target internships, working student positions, and full-time security roles."
          action={<Button variant="primary" onClick={() => setModalOpen(true)}>Add first application</Button>}
        />
      ) : (
        <div className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[760px]">
            <thead className="border-b border-[var(--td-border)] text-xs font-medium text-[var(--td-ink-muted)] bg-[var(--td-surface-subtle)]">
              <tr>
                <th className="py-3 px-4">Company</th>
                <th className="py-3 px-4">Position</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Deadline</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--td-border)]">
              {filtered.map((app) => (
                <tr key={app.id} className="hover:bg-[var(--td-surface-hover)]">
                  <td className="py-3 px-4 font-medium text-[var(--td-ink)]">{app.company}</td>
                  <td className="py-3 px-4 text-[var(--td-ink-muted)]">{app.position}</td>
                  <td className="py-3 px-4 text-[var(--td-ink-muted)]">{app.location || '—'}</td>
                  <td className="py-3 px-4">
                    <Select
                      aria-label={`Status for ${app.company}`}
                      value={app.status}
                      onChange={(e) =>
                        void updateRecord('jobApplications', app.id, { status: e.target.value as ApplicationStatus })
                      }
                      className="min-h-[32px] py-1 text-xs w-36"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </Select>
                  </td>
                  <td className="py-3 px-4 font-mono-data text-xs text-[var(--td-ink-muted)]">
                    {app.deadline || '—'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => void deleteRecord('jobApplications', app.id)}
                      aria-label={`Delete application ${app.company}`}
                      className="p-1.5 text-[var(--td-ink-subtle)] hover:text-[var(--td-danger)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add job application">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="ap-co" required>Company</FieldLabel>
              <Input id="ap-co" required value={company} onChange={(e) => setCompany(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="ap-pos" required>Position</FieldLabel>
              <Input id="ap-pos" required value={position} onChange={(e) => setPosition(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="ap-loc">Location</FieldLabel>
              <Input id="ap-loc" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="ap-type">Job type</FieldLabel>
              <Select id="ap-type" value={jobType} onChange={(e) => setJobType(e.target.value)}>
                <option value="Internship">Internship</option>
                <option value="Working Student">Working Student</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="ap-stat">Status</FieldLabel>
              <Select id="ap-stat" value={status} onChange={(e) => setStatus(e.target.value as ApplicationStatus)}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="ap-sal">Salary range</FieldLabel>
              <Input id="ap-sal" value={salaryRange} onChange={(e) => setSalaryRange(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="ap-dl">Deadline</FieldLabel>
              <Input id="ap-dl" type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="ap-url">Application URL</FieldLabel>
            <Input id="ap-url" type="url" value={applicationUrl} onChange={(e) => setApplicationUrl(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="ap-notes">Notes</FieldLabel>
            <Textarea id="ap-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save application</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function ApplicationsPage() {
  return (
    <AppShell>
      <ApplicationsContent />
    </AppShell>
  );
}
