import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCareerMetrics,
  calculateGoalProgressFromMilestones,
  calculatePathCompletion,
  calculateTotalLearningHours,
  computeLearningStreak,
  proficiencyGap,
  sanitizeExternalUrl,
  slugify,
  formatLabToMarkdown,
  filterValidPublicProjects,
} from './domain';
import type { JobApplicationRecord, LabRecord, ProjectRecord } from './types';

test('proficiencyGap computes remaining steps without going negative', () => {
  assert.equal(proficiencyGap('Beginner', 'Intermediate'), 2);
  assert.equal(proficiencyGap('Advanced', 'Elementary'), 0);
  assert.equal(proficiencyGap('Intermediate', 'Expert'), 2);
});

test('calculateGoalProgressFromMilestones handles empty and partial arrays', () => {
  assert.equal(calculateGoalProgressFromMilestones([], 42), 42);
  assert.equal(
    calculateGoalProgressFromMilestones([{ done: true }, { done: false }, { done: true }]),
    67,
  );
  assert.equal(calculateGoalProgressFromMilestones([{ done: true }, { done: true }]), 100);
});

test('calculatePathCompletion calculates completion percentages cleanly', () => {
  assert.deepEqual(calculatePathCompletion([]), { completed: 0, total: 0, percent: 0 });
  assert.deepEqual(
    calculatePathCompletion([
      { isCompleted: true },
      { isCompleted: false },
      { isCompleted: true },
      { isCompleted: false },
    ]),
    { completed: 2, total: 4, percent: 50 },
  );
});

test('computeLearningStreak counts consecutive days ending today or yesterday', () => {
  assert.equal(computeLearningStreak([], '2026-12-18'), 0);
  assert.equal(
    computeLearningStreak(['2026-12-18', '2026-12-17', '2026-12-16', '2026-12-14'], '2026-12-18'),
    3,
  );
  assert.equal(
    computeLearningStreak(['2026-12-17', '2026-12-16'], '2026-12-18'),
    2,
  );
  assert.equal(computeLearningStreak(['2026-12-15'], '2026-12-18'), 0);
});

test('calculateTotalLearningHours sums completed lab duration and focus sessions', () => {
  const labs = [{ durationMinutes: 90 }, { durationMinutes: 60 }] as LabRecord[];
  const sessions = [
    { mode: 'Focus', durationMinutes: 50 },
    { mode: 'Short Break', durationMinutes: 10 },
  ] as const;
  assert.equal(calculateTotalLearningHours(labs, [...sessions]), 3.3);
});

test('calculateCareerMetrics computes conversion rates accurately', () => {
  const apps = [
    { status: 'Interested' },
    { status: 'Applied' },
    { status: 'Interview' },
    { status: 'Offer' },
    { status: 'Rejected' },
  ] as JobApplicationRecord[];
  assert.deepEqual(calculateCareerMetrics(apps), {
    submitted: 4,
    interviewed: 2,
    offers: 1,
    rejections: 1,
    conversionRate: 50,
  });
});

test('sanitizeExternalUrl blocks javascript and data URLs', () => {
  assert.equal(sanitizeExternalUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeExternalUrl('data:text/html,<h1>x</h1>'), '');
  assert.equal(sanitizeExternalUrl('https://github.com/example/repo'), 'https://github.com/example/repo');
  assert.equal(sanitizeExternalUrl('http://localhost:8080/lab'), 'http://localhost:8080/lab');
});

test('slugify creates clean URL-safe slugs', () => {
  assert.equal(slugify('SOC Home Lab: Wazuh + Sysmon!'), 'soc-home-lab-wazuh-sysmon');
});

test('formatLabToMarkdown includes security finding section when populated', () => {
  const md = formatLabToMarkdown({
    id: '1',
    title: 'Windows Event Log Triage',
    platform: 'LetsDefend',
    category: 'SOC Analysis',
    difficulty: 'Easy',
    status: 'Completed',
    dateCompleted: '2026-12-18',
    durationMinutes: 75,
    objectives: 'Identify suspicious Event ID 4688.',
    toolsUsed: ['Sysmon', 'Event Viewer'],
    technologies: ['Windows 11'],
    technicalNotes: 'Checked parent-child process tree.',
    challenges: 'Noise from scheduled tasks.',
    methodology: 'Filtered by Event ID 1 and 3.',
    findings: 'Encoded PowerShell execution observed.',
    lessonsLearned: 'Baseline normal admin scripts first.',
    referencesList: [],
    relatedSkillIds: [],
    securityFinding: {
      title: 'Suspicious Encoded Execution',
      vulnerabilityCategory: 'Execution Monitoring',
      severity: 'Medium',
      affectedComponent: 'Workstation Endpoint',
      description: 'Detected encoded command line.',
      evidence: 'Event ID 4688 snippet',
      potentialImpact: 'Unverified script execution.',
      remediation: 'Enable PowerShell Script Block Logging.',
      references: 'MITRE T1059.001',
    },
    isTemplate: false,
    updatedAt: '2026-12-18',
  });
  assert.match(md, /# Windows Event Log Triage/);
  assert.match(md, /## Security Report Finding/);
  assert.match(md, /MITRE T1059\.001/);
});

test('filterValidPublicProjects keeps only published public projects', () => {
  const projects = [
    { id: '1', isPublic: true },
    { id: '2', isPublic: false },
  ] as ProjectRecord[];
  assert.equal(filterValidPublicProjects(projects).length, 1);
  assert.equal(filterValidPublicProjects(projects)[0]?.id, '1');
});
