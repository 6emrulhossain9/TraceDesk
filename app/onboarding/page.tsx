'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Shield } from 'lucide-react';
import { ROADMAP_TEMPLATES } from '@/lib/starter-templates';
import { DEFAULT_SKILL_CATEGORIES } from '@/lib/domain';
import { useWorkspace } from '@/components/workspace-provider';
import { Button, FieldLabel, Input, Select } from '@/components/ui-primitives';

export default function OnboardingPage() {
  const router = useRouter();
  const { data, theme, setTheme, updateProfile, loadStarterTemplates, enterSandbox, mode } = useWorkspace();

  const [step, setStep] = useState(1);
  const [displayName, setDisplayName] = useState(data.profile.displayName || '');
  const [roleTitle, setRoleTitle] = useState(data.profile.roleTitle || 'Computer Science Student');
  const [targetRole, setTargetRole] = useState(data.profile.targetRole || 'SOC Analyst');
  const [selectedInterests, setSelectedInterests] = useState<string[]>(
    data.profile.interests.length ? data.profile.interests : ['SOC Analysis', 'Networking'],
  );
  const [roadmapId, setRoadmapId] = useState<string>('soc-analyst');
  const [importStarter, setImportStarter] = useState(true);
  const [saving, setSaving] = useState(false);

  const toggleInterest = (name: string) => {
    setSelectedInterests((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name],
    );
  };

  const handleFinish = async () => {
    setSaving(true);
    try {
      if (mode === 'unauthenticated') {
        enterSandbox(importStarter, roadmapId);
      } else {
        await updateProfile({
          displayName: displayName.trim() || 'Researcher',
          roleTitle: roleTitle.trim(),
          targetRole,
          interests: selectedInterests,
          theme,
          onboardingCompleted: true,
        });
        if (importStarter) {
          await loadStarterTemplates(roadmapId);
        }
      }
      router.push('/dashboard');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--td-bg)] flex items-center justify-center p-6 td-drafting-grid">
      <div className="w-full max-w-2xl rounded-lg bg-[var(--td-surface)] border border-[var(--td-border)] p-8">
        <div className="flex items-center justify-between gap-4 pb-6 mb-6 border-b border-[var(--td-border)]">
          <div className="flex items-center gap-2 font-display text-lg font-semibold text-[var(--td-ink)]">
            <Shield className="w-4 h-4 text-[var(--td-primary)]" />
            TraceDeck Setup
          </div>
          <span className="font-mono-data text-xs text-[var(--td-ink-muted)]">
            Step {step} of 3
          </span>
        </div>

        {step === 1 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-2xl font-semibold text-[var(--td-ink)]">
                Welcome to TraceDeck
              </h1>
              <p className="mt-1 text-sm text-[var(--td-ink-muted)]">
                Tell us a bit about your focus so your workspace starts organized. You can change everything later.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="onb-name">Display name</FieldLabel>
                <Input
                  id="onb-name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Alex Mercer"
                />
              </div>
              <div>
                <FieldLabel htmlFor="onb-role">Current role / stage</FieldLabel>
                <Input
                  id="onb-role"
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  placeholder="CS Student"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel htmlFor="onb-target">Target career role</FieldLabel>
                <Select
                  id="onb-target"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                >
                  {ROADMAP_TEMPLATES.map((t) => (
                    <option key={t.id} value={t.title}>
                      {t.title}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <FieldLabel htmlFor="onb-theme">Preferred theme</FieldLabel>
                <Select
                  id="onb-theme"
                  value={theme}
                  onChange={(e) => void setTheme(e.target.value === 'dark' ? 'dark' : 'light')}
                >
                  <option value="light">Light (Default alabaster & forest)</option>
                  <option value="dark">Dark (Slate & muted emerald)</option>
                </Select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-2xl font-semibold text-[var(--td-ink)]">
                Primary learning interests
              </h1>
              <p className="mt-1 text-sm text-[var(--td-ink-muted)]">
                Select the domains you are actively studying or plan to explore next.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_SKILL_CATEGORIES.map((cat) => {
                const active = selectedInterests.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleInterest(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--td-primary)] text-[var(--td-primary-ink)] border-[var(--td-primary)]'
                        : 'bg-[var(--td-surface)] text-[var(--td-ink-muted)] border-[var(--td-border)] hover:text-[var(--td-ink)]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div>
              <h1 className="font-display text-2xl font-semibold text-[var(--td-ink)]">
                Optional starter roadmap template
              </h1>
              <p className="mt-1 text-sm text-[var(--td-ink-muted)]">
                Starter templates never claim unverified skills. Everything is clearly labeled as a template and can be removed in one click from Settings.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ROADMAP_TEMPLATES.map((tpl) => {
                const active = roadmapId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setRoadmapId(tpl.id)}
                    className={`text-left p-4 rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--td-primary)] bg-[var(--td-accent-soft)]'
                        : 'border-[var(--td-border)] hover:border-[var(--td-border-strong)]'
                    }`}
                  >
                    <div className="text-sm font-medium text-[var(--td-ink)]">{tpl.title}</div>
                    <div className="text-xs text-[var(--td-ink-muted)] mt-1 leading-relaxed">
                      {tpl.description}
                    </div>
                  </button>
                );
              })}
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[var(--td-ink)] pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={importStarter}
                onChange={(e) => setImportStarter(e.target.checked)}
                className="w-4 h-4 accent-[var(--td-primary)]"
              />
              Import starter template labs, skills, notes, and goals for this track
            </label>
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-[var(--td-border)] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              if (mode === 'unauthenticated') enterSandbox(false);
              router.push('/dashboard');
            }}
            className="text-xs text-[var(--td-ink-muted)] hover:text-[var(--td-ink)] cursor-pointer"
          >
            Skip onboarding
          </button>

          <div className="flex items-center gap-2">
            {step > 1 && (
              <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
                Back
              </Button>
            )}
            {step < 3 ? (
              <Button variant="primary" onClick={() => setStep((s) => s + 1)}>
                Continue
              </Button>
            ) : (
              <Button variant="primary" disabled={saving} onClick={() => void handleFinish()}>
                {saving ? 'Preparing…' : 'Open Command Center'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
