'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Save } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import {
  Button,
  FieldLabel,
  Input,
  PageHeader,
  Textarea,
} from '@/components/ui-primitives';
import { useWorkspace } from '@/components/workspace-provider';
import { computeDashboardSummary, countEvidenceBySkill } from '@/lib/domain';
import type { ProfileRecord } from '@/lib/types';

function ProfileForm({
  profile,
  onSave,
}: {
  profile: ProfileRecord;
  onSave: (patch: Partial<ProfileRecord>) => Promise<boolean>;
}) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [roleTitle, setRoleTitle] = useState(profile.roleTitle);
  const [targetRole, setTargetRole] = useState(profile.targetRole);
  const [location, setLocation] = useState(profile.location);
  const [bio, setBio] = useState(profile.bio);
  const [githubUrl, setGithubUrl] = useState(profile.githubUrl);
  const [linkedinUrl, setLinkedinUrl] = useState(profile.linkedinUrl);
  const [interestsInput, setInterestsInput] = useState(profile.interests.join(', '));
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const interests = interestsInput
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(0, 20);
      await onSave({
        displayName: displayName.trim() || 'Researcher',
        roleTitle: roleTitle.trim(),
        targetRole: targetRole.trim(),
        location: location.trim(),
        bio: bio.trim(),
        githubUrl: githubUrl.trim(),
        linkedinUrl: linkedinUrl.trim(),
        interests,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={(e) => void handleSave(e)}
      className="lg:col-span-8 rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] p-6 space-y-5"
    >
      <h2 className="font-display text-base font-semibold text-[var(--td-ink)] pb-3 border-b border-[var(--td-border)]">
        Edit Profile Details
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <FieldLabel htmlFor="prof-name" required>
            Display Name
          </FieldLabel>
          <Input
            id="prof-name"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
          />
        </div>
        <div>
          <FieldLabel htmlFor="prof-title">Current Role / Headline</FieldLabel>
          <Input
            id="prof-title"
            value={roleTitle}
            onChange={(e) => setRoleTitle(e.target.value)}
            placeholder="Computer Science Student"
          />
        </div>
        <div>
          <FieldLabel htmlFor="prof-target">Target Role</FieldLabel>
          <Input
            id="prof-target"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="SOC Analyst"
          />
        </div>
        <div>
          <FieldLabel htmlFor="prof-location">Location</FieldLabel>
          <Input
            id="prof-location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="City, Country"
          />
        </div>
      </div>

      <div>
        <FieldLabel htmlFor="prof-bio">Short Bio</FieldLabel>
        <Textarea
          id="prof-bio"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Summarize your technical focus, labs you practice, and career goals."
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <FieldLabel htmlFor="prof-github">GitHub URL</FieldLabel>
          <Input
            id="prof-github"
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            placeholder="https://github.com/username"
          />
        </div>
        <div>
          <FieldLabel htmlFor="prof-linkedin">LinkedIn URL</FieldLabel>
          <Input
            id="prof-linkedin"
            type="url"
            value={linkedinUrl}
            onChange={(e) => setLinkedinUrl(e.target.value)}
            placeholder="https://linkedin.com/in/username"
          />
        </div>
      </div>

      <div>
        <FieldLabel htmlFor="prof-interests">Focus Interests (comma-separated)</FieldLabel>
        <Input
          id="prof-interests"
          value={interestsInput}
          onChange={(e) => setInterestsInput(e.target.value)}
          placeholder="SOC Analysis, Networking, Web Application Security"
        />
      </div>

      <div className="pt-2 flex justify-end">
        <Button type="submit" variant="primary" disabled={saving}>
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save Profile'}
        </Button>
      </div>
    </form>
  );
}

export default function ProfilePage() {
  const { data, mode, updateProfile } = useWorkspace();
  const profile = data.profile;

  const summary = useMemo(() => computeDashboardSummary(data), [data]);
  const evidenceCounts = useMemo(() => countEvidenceBySkill(data.skillEvidence), [data.skillEvidence]);
  const evidenceBacked = useMemo(
    () => data.skills.filter((s) => (evidenceCounts[s.id] ?? 0) > 0).length,
    [data.skills, evidenceCounts],
  );
  const publicProjects = useMemo(
    () => data.projects.filter((p) => p.isPublic).length,
    [data.projects],
  );

  const profileKey = `${profile.uid}-${profile.displayName}-${profile.roleTitle}-${profile.targetRole}-${profile.location}-${profile.githubUrl}-${profile.linkedinUrl}`;

  return (
    <AppShell>
      <PageHeader
        title="Profile"
        description="Your operator identity, target role, and public portfolio links."
        actions={
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[36px] text-xs font-medium rounded-md bg-[var(--td-surface)] border border-[var(--td-border)] text-[var(--td-ink)] hover:bg-[var(--td-surface-hover)] transition-colors"
          >
            Open Portfolio
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 space-y-5">
          <div className="rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] p-6">
            <div className="flex items-center gap-4">
              <img
                src="/images/avatar-operator.jpg"
                alt={profile.displayName || 'TraceDeck user portrait'}
                className="w-16 h-16 rounded-md object-cover border border-[var(--td-border)] shrink-0"
              />
              <div className="min-w-0">
                <h2 className="font-display text-lg font-semibold text-[var(--td-ink)] truncate">
                  {profile.displayName || 'Researcher'}
                </h2>
                <p className="text-xs text-[var(--td-ink-muted)] truncate">
                  {profile.roleTitle || 'Computer Science Student'}
                </p>
                <p className="mt-1 text-[11px] font-mono-data text-[var(--td-ink-subtle)] truncate">
                  {mode === 'cloud' ? profile.email || 'Cloud account' : 'Local preview sandbox'}
                </p>
              </div>
            </div>

            {profile.bio && (
              <p className="mt-4 text-xs text-[var(--td-ink-muted)] leading-relaxed border-t border-[var(--td-border)] pt-4">
                {profile.bio}
              </p>
            )}

            <div className="mt-5 pt-4 border-t border-[var(--td-border)] divide-y divide-[var(--td-border)] text-xs">
              <div className="py-2 flex items-center justify-between">
                <span className="text-[var(--td-ink-muted)]">Evidence-Backed Skills</span>
                <span className="font-mono-data text-[var(--td-ink)]">{evidenceBacked}</span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <span className="text-[var(--td-ink-muted)]">Completed Labs</span>
                <span className="font-mono-data text-[var(--td-ink)]">
                  {data.labs.filter((l) => l.status === 'Completed').length}
                </span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <span className="text-[var(--td-ink-muted)]">Public Portfolio Projects</span>
                <span className="font-mono-data text-[var(--td-ink)]">{publicProjects}</span>
              </div>
              <div className="py-2 flex items-center justify-between">
                <span className="text-[var(--td-ink-muted)]">Total Learning Hours</span>
                <span className="font-mono-data text-[var(--td-ink)]">{summary.totalLearningHours}h</span>
              </div>
            </div>
          </div>
        </aside>

        <ProfileForm key={profileKey} profile={profile} onSave={updateProfile} />
      </div>
    </AppShell>
  );
}
