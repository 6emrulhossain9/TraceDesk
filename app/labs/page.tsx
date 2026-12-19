'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Plus, Search } from 'lucide-react';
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
import type { LabDifficulty, LabPlatform, LabStatus } from '@/lib/types';

const PLATFORMS: LabPlatform[] = [
  'TryHackMe',
  'Hack The Box',
  'PortSwigger Web Security Academy',
  'DVWA',
  'bWAPP',
  'LetsDefend',
  'Custom home lab',
  'Network experiment',
  'Linux experiment',
  'Windows investigation',
  'SIEM exercise',
  'Security research',
];

function LabsContent() {
  const { data, createRecord, pushToast } = useWorkspace();
  const [search, setSearch] = useState('');
  const [platformFilter, setPlatformFilter] = useState('All');
  const [difficultyFilter, setDifficultyFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState<'newest' | 'duration'>('newest');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [platform, setPlatform] = useState<LabPlatform>('Custom home lab');
  const [category, setCategory] = useState('SOC Analysis');
  const [difficulty, setDifficulty] = useState<LabDifficulty>('Easy');
  const [status, setStatus] = useState<LabStatus>('Completed');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [toolsText, setToolsText] = useState('');
  const [objectives, setObjectives] = useState('');
  const [methodology, setMethodology] = useState('');
  const [findings, setFindings] = useState('');
  const [lessonsLearned, setLessonsLearned] = useState('');
  const [findingTitle, setFindingTitle] = useState('');
  const [findingSeverity, setFindingSeverity] = useState<'Low' | 'Medium' | 'High' | 'Critical'>('Medium');
  const [findingRemediation, setFindingRemediation] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = data.labs.filter((l) => {
      if (platformFilter !== 'All' && l.platform !== platformFilter) return false;
      if (difficultyFilter !== 'All' && l.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        l.title.toLowerCase().includes(q) ||
        l.platform.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        l.findings.toLowerCase().includes(q)
      );
    });
    return [...list].sort((a, b) =>
      sortOrder === 'duration'
        ? b.durationMinutes - a.durationMinutes
        : (b.dateCompleted || b.updatedAt).localeCompare(a.dateCompleted || a.updatedAt),
    );
  }, [data.labs, search, platformFilter, difficultyFilter, sortOrder]);

  const analytics = useMemo(() => {
    const completed = data.labs.filter((l) => l.status === 'Completed');
    const totalHours = Math.round((data.labs.reduce((s, l) => s + l.durationMinutes, 0) / 60) * 10) / 10;
    const byPlatformMap = new Map<string, number>();
    for (const l of data.labs) {
      byPlatformMap.set(l.platform, (byPlatformMap.get(l.platform) || 0) + 1);
    }
    const byPlatform = Array.from(byPlatformMap.entries()).map(([name, count]) => ({
      name: name.length > 14 ? `${name.slice(0, 14)}…` : name,
      count,
    }));
    return { completedCount: completed.length, totalHours, byPlatform };
  }, [data.labs]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const toolsUsed = toolsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const created = await createRecord('labs', {
      title: title.trim(),
      platform,
      category: category.trim() || 'SOC Analysis',
      difficulty,
      status,
      dateCompleted: status === 'Completed' ? new Date().toISOString().slice(0, 10) : '',
      durationMinutes: Number(durationMinutes) || 0,
      objectives: objectives.trim(),
      toolsUsed,
      technologies: [],
      technicalNotes: '',
      challenges: '',
      methodology: methodology.trim(),
      findings: findings.trim(),
      lessonsLearned: lessonsLearned.trim(),
      referencesList: [],
      relatedSkillIds: [],
      securityFinding: findingTitle.trim()
        ? {
            title: findingTitle.trim(),
            vulnerabilityCategory: category.trim(),
            severity: findingSeverity,
            affectedComponent: platform,
            description: findings.trim(),
            evidence: methodology.trim(),
            potentialImpact: '',
            remediation: findingRemediation.trim(),
            references: '',
          }
        : null,
    });

    if (created) {
      setTitle('');
      setObjectives('');
      setMethodology('');
      setFindings('');
      setLessonsLearned('');
      setToolsText('');
      setFindingTitle('');
      setFindingRemediation('');
      setModalOpen(false);
      pushToast('Lab record saved.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cyber Lab Journal"
        description="Document authorized practical labs, methodology, findings, and defensive remediation notes."
        actions={
          <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            Record lab
          </Button>
        }
      />

      {/* Compact Lab Analytics strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-4 grid grid-cols-2 gap-px bg-[var(--td-border)] border border-[var(--td-border)] rounded-lg overflow-hidden">
          <div className="bg-[var(--td-surface)] p-5 flex flex-col justify-center">
            <span className="text-xs text-[var(--td-ink-muted)]">Total labs</span>
            <span className="mt-1 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">
              {data.labs.length}
            </span>
          </div>
          <div className="bg-[var(--td-surface)] p-5 flex flex-col justify-center">
            <span className="text-xs text-[var(--td-ink-muted)]">Completed</span>
            <span className="mt-1 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">
              {analytics.completedCount}
            </span>
          </div>
          <div className="bg-[var(--td-surface)] p-5 flex flex-col justify-center col-span-2">
            <span className="text-xs text-[var(--td-ink-muted)]">Total lab practice time</span>
            <span className="mt-1 font-mono-data text-2xl font-semibold text-[var(--td-ink)]">
              {analytics.totalHours} hours
            </span>
          </div>
        </div>

        <div className="lg:col-span-8 bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg p-5">
          <div className="text-xs font-medium text-[var(--td-ink-muted)] mb-3">
            Labs by platform
          </div>
          {analytics.byPlatform.length === 0 ? (
            <div className="h-[140px] flex items-center justify-center text-xs text-[var(--td-ink-subtle)]">
              Chart populates once lab entries are recorded.
            </div>
          ) : (
            <div className="h-[140px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.byPlatform} margin={{ top: 4, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--td-border)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: 'var(--td-ink-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--td-ink-muted)', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--td-surface)', borderColor: 'var(--td-border)', fontSize: 12, color: 'var(--td-ink)' }} />
                  <Bar dataKey="count" name="Labs" fill="var(--td-primary)" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--td-ink-subtle)] absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            aria-label="Search labs"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search lab titles, categories, or findings…"
            className="pl-9"
          />
        </div>
        <Select value={platformFilter} onChange={(e) => setPlatformFilter(e.target.value)} className="md:w-56">
          <option value="All">All platforms</option>
          {PLATFORMS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </Select>
        <Select value={difficultyFilter} onChange={(e) => setDifficultyFilter(e.target.value)} className="md:w-40">
          <option value="All">All difficulty</option>
          <option value="Beginner">Beginner</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
          <option value="Expert">Expert</option>
        </Select>
        <Select value={sortOrder} onChange={(e) => setSortOrder(e.target.value as 'newest' | 'duration')} className="md:w-40">
          <option value="newest">Sort: Newest</option>
          <option value="duration">Sort: Duration</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No lab entries found"
          description="Record authorized home labs, SIEM triage exercises, or TryHackMe walkthroughs to build verifiable evidence."
          action={<Button variant="primary" onClick={() => setModalOpen(true)}>Record first lab</Button>}
        />
      ) : (
        <div className="bg-[var(--td-surface)] border border-[var(--td-border)] rounded-lg overflow-x-auto">
          <table className="w-full text-sm text-left min-w-[760px]">
            <thead className="border-b border-[var(--td-border)] text-xs font-medium text-[var(--td-ink-muted)] bg-[var(--td-surface-subtle)]">
              <tr>
                <th className="py-3 px-4">Lab title</th>
                <th className="py-3 px-4">Platform</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Difficulty</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Duration</th>
                <th className="py-3 px-4 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--td-border)]">
              {filtered.map((lab) => (
                <tr key={lab.id} className="hover:bg-[var(--td-surface-hover)] transition-colors">
                  <td className="py-3 px-4">
                    <Link
                      href={`/labs/${lab.id}`}
                      className="font-medium text-[var(--td-ink)] hover:text-[var(--td-primary)]"
                    >
                      {lab.title}
                    </Link>
                    {lab.isTemplate && (
                      <span className="ml-2 text-[11px] text-[var(--td-ink-subtle)]">· Template</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-[var(--td-ink-muted)]">{lab.platform}</td>
                  <td className="py-3 px-4 text-[var(--td-ink-muted)]">{lab.category}</td>
                  <td className="py-3 px-4 text-[var(--td-ink-muted)]">{lab.difficulty}</td>
                  <td className="py-3 px-4 text-[var(--td-ink-muted)]">{lab.status}</td>
                  <td className="py-3 px-4 text-right font-mono-data">{lab.durationMinutes}m</td>
                  <td className="py-3 px-4 text-right font-mono-data text-xs text-[var(--td-ink-muted)]">
                    {lab.dateCompleted || 'Active'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record cyber lab"
        description="Focus strictly on authorized testing environments and defensive security takeaways."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel htmlFor="lab-title" required>Lab title</FieldLabel>
            <Input
              id="lab-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Sysmon PowerShell Detection Lab"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="lab-plat">Platform</FieldLabel>
              <Select id="lab-plat" value={platform} onChange={(e) => setPlatform(e.target.value as LabPlatform)}>
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="lab-cat">Category</FieldLabel>
              <Input id="lab-cat" value={category} onChange={(e) => setCategory(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <FieldLabel htmlFor="lab-diff">Difficulty</FieldLabel>
              <Select id="lab-diff" value={difficulty} onChange={(e) => setDifficulty(e.target.value as LabDifficulty)}>
                <option value="Beginner">Beginner</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
                <option value="Expert">Expert</option>
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="lab-stat">Status</FieldLabel>
              <Select id="lab-stat" value={status} onChange={(e) => setStatus(e.target.value as LabStatus)}>
                <option value="Planned">Planned</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </Select>
            </div>
            <div>
              <FieldLabel htmlFor="lab-dur">Duration (min)</FieldLabel>
              <Input
                id="lab-dur"
                type="number"
                min={0}
                max={2400}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
              />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="lab-tools">Tools used (comma separated)</FieldLabel>
            <Input
              id="lab-tools"
              value={toolsText}
              onChange={(e) => setToolsText(e.target.value)}
              placeholder="Wireshark, Sysmon, grep"
            />
          </div>
          <div>
            <FieldLabel htmlFor="lab-obj">Learning objectives</FieldLabel>
            <Textarea id="lab-obj" value={objectives} onChange={(e) => setObjectives(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="lab-meth">Methodology</FieldLabel>
              <Textarea id="lab-meth" value={methodology} onChange={(e) => setMethodology(e.target.value)} />
            </div>
            <div>
              <FieldLabel htmlFor="lab-find">Findings</FieldLabel>
              <Textarea id="lab-find" value={findings} onChange={(e) => setFindings(e.target.value)} />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="lab-learn">Lessons learned</FieldLabel>
            <Textarea id="lab-learn" value={lessonsLearned} onChange={(e) => setLessonsLearned(e.target.value)} />
          </div>
          <div className="pt-4 border-t border-[var(--td-border)] space-y-3">
            <p className="text-xs font-medium text-[var(--td-ink)]">Optional Security Finding Report</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <Input
                  value={findingTitle}
                  onChange={(e) => setFindingTitle(e.target.value)}
                  placeholder="Finding title (optional)"
                />
              </div>
              <Select
                value={findingSeverity}
                onChange={(e) => setFindingSeverity(e.target.value as 'Low' | 'Medium' | 'High' | 'Critical')}
              >
                <option value="Low">Low severity</option>
                <option value="Medium">Medium severity</option>
                <option value="High">High severity</option>
                <option value="Critical">Critical severity</option>
              </Select>
            </div>
            <Input
              value={findingRemediation}
              onChange={(e) => setFindingRemediation(e.target.value)}
              placeholder="Recommended remediation"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save lab record</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function LabsPage() {
  return (
    <AppShell>
      <LabsContent />
    </AppShell>
  );
}
