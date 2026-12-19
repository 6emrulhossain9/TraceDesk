'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Plus, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import { useWorkspace } from '@/components/workspace-provider';
import { Button, FieldLabel, Input, Modal, PageHeader } from '@/components/ui-primitives';
import { calculateCareerMetrics } from '@/lib/domain';

function CareerOverviewContent() {
  const { data, createRecord, deleteRecord, pushToast } = useWorkspace();
  const metrics = useMemo(() => calculateCareerMetrics(data.jobApplications), [data.jobApplications]);
  const [goalOpen, setGoalOpen] = useState(false);

  const [targetRole, setTargetRole] = useState('');
  const [requiredText, setRequiredText] = useState('');
  const [gapText, setGapText] = useState('');
  const [location, setLocation] = useState('Germany / Remote EU');
  const [timeline, setTimeline] = useState('6 months');

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetRole.trim()) return;
    await createRecord('careerGoals', {
      targetRole: targetRole.trim(),
      requiredSkills: requiredText.split(',').map((s) => s.trim()).filter(Boolean),
      currentSkills: [],
      skillGaps: gapText.split(',').map((s) => s.trim()).filter(Boolean),
      targetSalary: '',
      targetLocation: location.trim(),
      timeline: timeline.trim(),
      notes: '',
    });
    setTargetRole('');
    setRequiredText('');
    setGapText('');
    setGoalOpen(false);
    pushToast('Career goal saved.');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Career Tracker"
        description="Track job applications, interview preparation, skill gaps, and Master's education planning."
        actions={
          <Button variant="primary" size="sm" onClick={() => setGoalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Add career goal
          </Button>
        }
      />

      {/* Sub-navigation tabs */}
      <nav className="flex flex-wrap gap-2 pb-2">
        <Link href="/career/applications">
          <Button variant="secondary" size="sm">Job Applications ({data.jobApplications.length})</Button>
        </Link>
        <Link href="/career/interviews">
          <Button variant="secondary" size="sm">Interview Prep ({data.interviews.length})</Button>
        </Link>
        <Link href="/career/education">
          <Button variant="secondary" size="sm">Germany Master&apos;s Prep ({data.educationApplications.length})</Button>
        </Link>
      </nav>

      {/* Conversion Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-px bg-[var(--td-border)] border border-[var(--td-border)] rounded-lg overflow-hidden">
        {[
          { label: 'Submitted', value: String(metrics.submitted) },
          { label: 'Interviewed', value: String(metrics.interviewed) },
          { label: 'Conversion rate', value: `${metrics.conversionRate}%` },
          { label: 'Offers', value: String(metrics.offers) },
          { label: 'Rejections', value: String(metrics.rejections) },
        ].map((m) => (
          <div key={m.label} className="bg-[var(--td-surface)] p-5">
            <div className="text-xs text-[var(--td-ink-muted)]">{m.label}</div>
            <div className="mt-2 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">
              {m.value}
            </div>
          </div>
        ))}
      </div>

      {/* Career Goals & Skill Gaps */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-[var(--td-ink)]">
          Career goals & skill gap matrix
        </h2>
        {data.careerGoals.length === 0 ? (
          <p className="text-sm text-[var(--td-ink-muted)]">
            No career goals defined yet. Add a target role to map required skills and gaps.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.careerGoals.map((cg) => (
              <div
                key={cg.id}
                className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-6 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-semibold text-[var(--td-ink)]">
                      {cg.targetRole}
                    </h3>
                    <p className="text-xs text-[var(--td-ink-muted)] mt-0.5">
                      {cg.targetLocation} · {cg.timeline}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void deleteRecord('careerGoals', cg.id)}
                    aria-label="Delete career goal"
                    className="text-[var(--td-ink-subtle)] hover:text-[var(--td-danger)] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-xs space-y-1.5 pt-2 border-t border-[var(--td-border)]">
                  <div>
                    <span className="text-[var(--td-ink-subtle)]">Required: </span>
                    <span className="text-[var(--td-ink)]">{cg.requiredSkills.join(' · ') || 'Not specified'}</span>
                  </div>
                  <div>
                    <span className="text-[var(--td-ink-subtle)]">Gaps to close: </span>
                    <span className="text-[var(--td-warning)]">{cg.skillGaps.join(' · ') || 'None listed'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Modal open={goalOpen} onClose={() => setGoalOpen(false)} title="Add career goal">
        <form onSubmit={handleAddGoal} className="space-y-4">
          <div>
            <FieldLabel htmlFor="cg-role" required>Target role</FieldLabel>
            <Input id="cg-role" required value={targetRole} onChange={(e) => setTargetRole(e.target.value)} placeholder="e.g., SOC Analyst Tier 1" />
          </div>
          <div>
            <FieldLabel htmlFor="cg-req">Required skills (comma separated)</FieldLabel>
            <Input id="cg-req" value={requiredText} onChange={(e) => setRequiredText(e.target.value)} placeholder="SIEM, Networking, Linux" />
          </div>
          <div>
            <FieldLabel htmlFor="cg-gap">Skill gaps (comma separated)</FieldLabel>
            <Input id="cg-gap" value={gapText} onChange={(e) => setGapText(e.target.value)} placeholder="Windows Event Logs, Incident Response" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="cg-loc">Target location</FieldLabel>
              <Input id="cg-loc" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="cg-time">Timeline</FieldLabel>
              <Input id="cg-time" value={timeline} onChange={(e) => setTimeline(e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setGoalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save goal</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function CareerPage() {
  return (
    <AppShell>
      <CareerOverviewContent />
    </AppShell>
  );
}
