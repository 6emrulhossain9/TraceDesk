'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { FolderPlus, Plus, Search } from 'lucide-react';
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
import {
  countEvidenceBySkill,
  PROFICIENCY_LEVELS,
  proficiencyGap,
} from '@/lib/domain';
import type { PriorityLevel, ProficiencyLevel, SkillStatus } from '@/lib/types';

function SkillsContent() {
  const { data, createRecord, pushToast } = useWorkspace();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [catModalOpen, setCatModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [categoryName, setCategoryName] = useState('Cybersecurity Fundamentals');
  const [description, setDescription] = useState('');
  const [currentProficiency, setCurrentProficiency] = useState<ProficiencyLevel>('Beginner');
  const [targetProficiency, setTargetProficiency] = useState<ProficiencyLevel>('Intermediate');
  const [status, setStatus] = useState<SkillStatus>('Learning');
  const [priority, setPriority] = useState<PriorityLevel>('High');
  const [targetDate, setTargetDate] = useState('');
  const [newCatName, setNewCatName] = useState('');

  const evidenceCounts = useMemo(
    () => countEvidenceBySkill(data.skillEvidence),
    [data.skillEvidence],
  );

  const categories = useMemo(
    () => data.skillCategories.map((c) => c.name),
    [data.skillCategories],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.skills.filter((s) => {
      if (categoryFilter !== 'All' && s.categoryName !== categoryFilter) return false;
      if (statusFilter !== 'All' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.categoryName.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
      );
    });
  }, [data.skills, search, categoryFilter, statusFilter]);

  const handleCreateSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const cat = data.skillCategories.find((c) => c.name === categoryName);
    const created = await createRecord('skills', {
      categoryId: cat?.id ?? null,
      categoryName,
      name: name.trim(),
      description: description.trim(),
      currentProficiency,
      targetProficiency,
      status,
      priority,
      startDate: new Date().toISOString().slice(0, 10),
      targetDate,
      resources: [],
      personalNotes: '',
    });
    if (created) {
      setName('');
      setDescription('');
      setTargetDate('');
      setSkillModalOpen(false);
      pushToast('Skill added to your development engine.');
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    const created = await createRecord('skillCategories', {
      name: newCatName.trim(),
      description: '',
      sortOrder: data.skillCategories.length + 1,
      isDefault: false,
    });
    if (created) {
      setCategoryName(newCatName.trim());
      setNewCatName('');
      setCatModalOpen(false);
      pushToast('Custom category created.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Skill Development Engine"
        description="Track technical competencies honestly through manual assessment and linked lab or project evidence."
        actions={
          <>
            <Link href="/roadmaps">
              <Button variant="secondary" size="sm">
                View roadmaps
              </Button>
            </Link>
            <Button variant="secondary" size="sm" onClick={() => setCatModalOpen(true)}>
              <FolderPlus className="w-3.5 h-3.5" />
              New category
            </Button>
            <Button variant="primary" size="sm" onClick={() => setSkillModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              Add skill
            </Button>
          </>
        }
      />

      {/* Filter toolbar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--td-ink-subtle)] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            aria-label="Search skills"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills or descriptions…"
            className="pl-9"
          />
        </div>
        <Select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="md:w-64"
        >
          <option value="All">All categories ({categories.length})</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="md:w-44"
        >
          <option value="All">All statuses</option>
          <option value="Planned">Planned</option>
          <option value="Learning">Learning</option>
          <option value="Practicing">Practicing</option>
          <option value="Proficient">Proficient</option>
          <option value="Paused">Paused</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No skills match your view"
          description="Add a technical skill to define your current level, target level, and attach real lab or project evidence."
          action={
            <Button variant="primary" onClick={() => setSkillModalOpen(true)}>
              Add your first skill
            </Button>
          }
        />
      ) : (
        <div className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[760px]">
            <thead className="border-b border-[var(--td-border)] text-xs font-medium text-[var(--td-ink-muted)] bg-[var(--td-surface-subtle)]">
              <tr>
                <th className="py-3 px-4">Skill</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Proficiency</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Priority</th>
                <th className="py-3 px-4 text-right">Evidence</th>
                <th className="py-3 px-4 text-right">Gap</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--td-border)]">
              {filtered.map((skill) => {
                const gap = proficiencyGap(skill.currentProficiency, skill.targetProficiency);
                const evCount = evidenceCounts[skill.id] || 0;
                return (
                  <tr
                    key={skill.id}
                    className="hover:bg-[var(--td-surface-hover)] transition-colors"
                  >
                    <td className="py-3 px-4">
                      <Link
                        href={`/skills/${skill.id}`}
                        className="font-medium text-[var(--td-ink)] hover:text-[var(--td-primary)]"
                      >
                        {skill.name}
                      </Link>
                      {skill.isTemplate && (
                        <span className="ml-2 text-[11px] text-[var(--td-ink-subtle)]">
                          · Template
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-[var(--td-ink-muted)]">{skill.categoryName}</td>
                    <td className="py-3 px-4 text-[var(--td-ink)] tabular-nums">
                      {skill.currentProficiency} → {skill.targetProficiency}
                    </td>
                    <td className="py-3 px-4 text-[var(--td-ink-muted)]">{skill.status}</td>
                    <td className="py-3 px-4 text-[var(--td-ink-muted)]">{skill.priority}</td>
                    <td className="py-3 px-4 text-right font-mono-data text-[var(--td-ink)]">
                      {evCount}
                    </td>
                    <td className="py-3 px-4 text-right font-mono-data text-[var(--td-ink-muted)]">
                      {gap === 0 ? 'On target' : `+${gap} lvl`}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Skill Modal */}
      <Modal
        open={skillModalOpen}
        onClose={() => setSkillModalOpen(false)}
        title="Add technical skill"
        description="Proficiency is assessed manually and supported by attached evidence."
      >
        <form onSubmit={handleCreateSkill} className="space-y-4">
          <div>
            <FieldLabel htmlFor="sk-name" required>Skill name</FieldLabel>
            <Input
              id="sk-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Windows Event Log Triage"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="sk-cat">Category</FieldLabel>
              <Select
                id="sk-cat"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="sk-status">Learning status</FieldLabel>
              <Select
                id="sk-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as SkillStatus)}
              >
                <option value="Planned">Planned</option>
                <option value="Learning">Learning</option>
                <option value="Practicing">Practicing</option>
                <option value="Proficient">Proficient</option>
                <option value="Paused">Paused</option>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="sk-cur">Current</FieldLabel>
              <Select
                id="sk-cur"
                value={currentProficiency}
                onChange={(e) => setCurrentProficiency(e.target.value as ProficiencyLevel)}
              >
                {PROFICIENCY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="sk-tgt">Target</FieldLabel>
              <Select
                id="sk-tgt"
                value={targetProficiency}
                onChange={(e) => setTargetProficiency(e.target.value as ProficiencyLevel)}
              >
                {PROFICIENCY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>{lvl}</option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="sk-pri">Priority</FieldLabel>
              <Select
                id="sk-pri"
                value={priority}
                onChange={(e) => setPriority(e.target.value as PriorityLevel)}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </Select>
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="sk-desc">Description</FieldLabel>
            <Textarea
              id="sk-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What practical capabilities define competence for this skill?"
            />
          </div>
          <div>
            <FieldLabel htmlFor="sk-date">Target completion date</FieldLabel>
            <Input
              id="sk-date"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setSkillModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">Save skill</Button>
          </div>
        </form>
      </Modal>

      {/* New Category Modal */}
      <Modal
        open={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="Create skill category"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateCategory} className="space-y-4">
          <div>
            <FieldLabel htmlFor="cat-name" required>Category name</FieldLabel>
            <Input
              id="cat-name"
              required
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              placeholder="e.g., Threat Intelligence"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setCatModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">Create category</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function SkillsPage() {
  return (
    <AppShell>
      <SkillsContent />
    </AppShell>
  );
}
