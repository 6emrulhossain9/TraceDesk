'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, Layers, Moon, Sun, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/app-shell';
import {
  Button,
  ConfirmDialog,
  FieldLabel,
  PageHeader,
  Select,
} from '@/components/ui-primitives';
import { useWorkspace } from '@/components/workspace-provider';
import { exportAsCsv, exportAsJson } from '@/lib/export-utils';
import { ROADMAP_TEMPLATES } from '@/lib/starter-templates';

export default function SettingsPage() {
  const router = useRouter();
  const {
    mode,
    data,
    theme,
    setTheme,
    updateProfile,
    loadStarterTemplates,
    clearStarterTemplates,
    deleteAllAccountData,
    pushToast,
  } = useWorkspace();

  const [selectedRoadmap, setSelectedRoadmap] = useState<string>(ROADMAP_TEMPLATES[0].id);
  const [importing, setImporting] = useState(false);
  const [clearingTemplates, setClearingTemplates] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const templateCount =
    data.skills.filter((s) => s.isTemplate).length +
    data.learningPaths.filter((p) => p.isTemplate).length +
    data.labs.filter((l) => l.isTemplate).length +
    data.notes.filter((n) => n.isTemplate).length +
    data.projects.filter((p) => p.isTemplate).length +
    data.goals.filter((g) => g.isTemplate).length +
    data.tasks.filter((t) => t.isTemplate).length;

  const handleImportTemplates = async () => {
    setImporting(true);
    try {
      await loadStarterTemplates(selectedRoadmap);
    } finally {
      setImporting(false);
    }
  };

  const handleClearTemplates = async () => {
    setClearingTemplates(true);
    setConfirmClearOpen(false);
    try {
      await clearStarterTemplates();
    } finally {
      setClearingTemplates(false);
    }
  };

  const handleDeleteAccount = async () => {
    setConfirmDeleteOpen(false);
    const ok = await deleteAllAccountData();
    if (ok) {
      router.push('/');
    }
  };

  const handleExportJson = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    exportAsJson(`tracedeck-backup-${stamp}.json`, data);
    pushToast('Exported full JSON backup.');
  };

  const handleExportSkillsCsv = () => {
    exportAsCsv(
      'tracedeck-skills.csv',
      data.skills.map((s) => ({
        name: s.name,
        category: s.categoryName,
        currentProficiency: s.currentProficiency,
        targetProficiency: s.targetProficiency,
        status: s.status,
        priority: s.priority,
        targetDate: s.targetDate,
      })),
    );
    pushToast('Exported skills CSV.');
  };

  const handleExportLabsCsv = () => {
    exportAsCsv(
      'tracedeck-labs.csv',
      data.labs.map((l) => ({
        title: l.title,
        platform: l.platform,
        category: l.category,
        difficulty: l.difficulty,
        status: l.status,
        durationMinutes: l.durationMinutes,
        dateCompleted: l.dateCompleted,
        toolsUsed: l.toolsUsed.join('; '),
      })),
    );
    pushToast('Exported labs CSV.');
  };

  const handleExportApplicationsCsv = () => {
    exportAsCsv(
      'tracedeck-applications.csv',
      data.jobApplications.map((a) => ({
        company: a.company,
        position: a.position,
        location: a.location,
        status: a.status,
        appliedDate: a.appliedDate,
        deadline: a.deadline,
        salaryRange: a.salaryRange,
      })),
    );
    pushToast('Exported applications CSV.');
  };

  const handleExportTasksCsv = () => {
    exportAsCsv(
      'tracedeck-tasks.csv',
      data.tasks.map((t) => ({
        title: t.title,
        category: t.category,
        priority: t.priority,
        status: t.status,
        dueDate: t.dueDate,
        isDailyMission: t.isDailyMission,
      })),
    );
    pushToast('Exported tasks CSV.');
  };

  return (
    <AppShell>
      <PageHeader
        title="Settings"
        description="Manage appearance, notifications, starter roadmap templates, data exports, and account storage."
      />

      <div className="max-w-3xl space-y-6">
        <section className="rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] p-6">
          <h2 className="font-display text-base font-semibold text-[var(--td-ink)]">
            Appearance & Notifications
          </h2>
          <p className="mt-1 text-xs text-[var(--td-ink-muted)]">
            Preferences persist to PostgreSQL when signed in with Google, or locally in preview mode.
          </p>

          <div className="mt-5 divide-y divide-[var(--td-border)]">
            <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-[var(--td-ink)]">Color Theme</div>
                <div className="text-xs text-[var(--td-ink-muted)]">
                  Light editorial canvas by default; switch to low-glare dark workspace anytime.
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant={theme === 'light' ? 'primary' : 'secondary'}
                  onClick={() => void setTheme('light')}
                >
                  <Sun className="w-3.5 h-3.5" />
                  Light
                </Button>
                <Button
                  size="sm"
                  variant={theme === 'dark' ? 'primary' : 'secondary'}
                  onClick={() => void setTheme('dark')}
                >
                  <Moon className="w-3.5 h-3.5" />
                  Dark
                </Button>
              </div>
            </div>

            <div className="py-4 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-[var(--td-ink)]">In-app Notifications</div>
                <div className="text-xs text-[var(--td-ink-muted)]">
                  Surface overdue tasks, upcoming interviews, and application deadlines in the top bar.
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-[var(--td-ink)] cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={data.profile.notificationsEnabled}
                  onChange={(e) => void updateProfile({ notificationsEnabled: e.target.checked })}
                  className="accent-[var(--td-primary)] w-4 h-4"
                />
                <span>{data.profile.notificationsEnabled ? 'Enabled' : 'Muted'}</span>
              </label>
            </div>
          </div>
        </section>

        <section className="rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-base font-semibold text-[var(--td-ink)]">
                Starter Roadmap Templates
              </h2>
              <p className="mt-1 text-xs text-[var(--td-ink-muted)]">
                Import an editable learning track with sample labs, notes, skills, and goals. Every imported
                item is tagged as a template so you can clear it in one click.
              </p>
            </div>
            <span className="font-mono-data text-xs text-[var(--td-ink-muted)] shrink-0">
              {templateCount} template rows
            </span>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
            <div>
              <FieldLabel htmlFor="roadmap-select">Select Track Template</FieldLabel>
              <Select
                id="roadmap-select"
                value={selectedRoadmap}
                onChange={(e) => setSelectedRoadmap(e.target.value)}
              >
                {ROADMAP_TEMPLATES.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.title} — {tpl.description.slice(0, 48)}...
                  </option>
                ))}
              </Select>
            </div>
            <Button variant="primary" onClick={() => void handleImportTemplates()} disabled={importing}>
              <Layers className="w-4 h-4" />
              {importing ? 'Importing...' : 'Import Template'}
            </Button>
          </div>

          <div className="mt-4 pt-4 border-t border-[var(--td-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-[var(--td-ink-muted)]">
              Removes only records flagged as starter templates. Your personal entries stay intact.
            </span>
            <Button
              variant="secondary"
              size="sm"
              disabled={templateCount === 0 || clearingTemplates}
              onClick={() => setConfirmClearOpen(true)}
            >
              {clearingTemplates ? 'Removing...' : 'Remove all template records'}
            </Button>
          </div>
        </section>

        <section className="rounded-lg border border-[var(--td-border)] bg-[var(--td-surface)] p-6">
          <h2 className="font-display text-base font-semibold text-[var(--td-ink)]">Data Export</h2>
          <p className="mt-1 text-xs text-[var(--td-ink-muted)]">
            Download portable backups directly in your browser. No third-party transfer occurs.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button variant="primary" size="sm" onClick={handleExportJson}>
              <Download className="w-3.5 h-3.5" />
              Full JSON Backup
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportSkillsCsv}>
              Skills CSV
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportLabsCsv}>
              Labs CSV
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportApplicationsCsv}>
              Applications CSV
            </Button>
            <Button variant="secondary" size="sm" onClick={handleExportTasksCsv}>
              Tasks CSV
            </Button>
          </div>
        </section>

        <section className="rounded-lg border border-[var(--td-danger)]/35 bg-[var(--td-danger-soft)]/50 p-6">
          <h2 className="font-display text-base font-semibold text-[var(--td-danger)]">Danger Zone</h2>
          <p className="mt-1 text-xs text-[var(--td-ink-muted)] leading-relaxed">
            {mode === 'cloud'
              ? 'Permanently delete your TraceDeck profile and all associated PostgreSQL records. This action cannot be undone.'
              : 'Clear your local browser preview sandbox and return to the landing page.'}
          </p>
          <div className="mt-4">
            <Button variant="danger" size="sm" onClick={() => setConfirmDeleteOpen(true)}>
              <Trash2 className="w-3.5 h-3.5" />
              {mode === 'cloud' ? 'Delete Account & All Data' : 'Clear Local Sandbox'}
            </Button>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmClearOpen}
        title="Remove template records?"
        message={`This will permanently remove ${templateCount} records flagged as starter templates across skills, roadmaps, labs, notes, projects, goals, and tasks.`}
        confirmLabel="Remove templates"
        onConfirm={() => void handleClearTemplates()}
        onCancel={() => setConfirmClearOpen(false)}
      />

      <ConfirmDialog
        open={confirmDeleteOpen}
        title={mode === 'cloud' ? 'Delete all account data?' : 'Clear local preview sandbox?'}
        message={
          mode === 'cloud'
            ? 'Every record linked to your account in PostgreSQL will be deleted permanently, and you will be signed out.'
            : 'All records stored in this browser preview will be removed.'
        }
        confirmLabel={mode === 'cloud' ? 'Delete permanently' : 'Clear sandbox'}
        onConfirm={() => void handleDeleteAccount()}
        onCancel={() => setConfirmDeleteOpen(false)}
      />
    </AppShell>
  );
}
