import type {
  FocusSessionRecord,
  GoalRecord,
  HabitEntryRecord,
  JobApplicationRecord,
  LabRecord,
  LearningPathStepRecord,
  NotificationRecord,
  ProficiencyLevel,
  ProjectRecord,
  SkillEvidenceRecord,
  SkillRecord,
  TaskRecord,
  WorkspaceSnapshot,
} from './types';

export const PROFICIENCY_LEVELS: ProficiencyLevel[] = [
  'Beginner',
  'Elementary',
  'Intermediate',
  'Advanced',
  'Expert',
];

export const DEFAULT_SKILL_CATEGORIES = [
  'Cybersecurity Fundamentals',
  'Networking',
  'Linux Administration',
  'Windows Administration',
  'SOC Analysis',
  'SIEM',
  'Incident Response',
  'Digital Forensics',
  'Web Application Security',
  'Penetration Testing',
  'Cloud Security',
  'Programming',
  'DevSecOps',
  'Professional Skills',
] as const;

export function proficiencyToScore(level: ProficiencyLevel): number {
  const index = PROFICIENCY_LEVELS.indexOf(level);
  return index === -1 ? 1 : index + 1;
}

export function proficiencyGap(current: ProficiencyLevel, target: ProficiencyLevel): number {
  return Math.max(0, proficiencyToScore(target) - proficiencyToScore(current));
}

export function calculateGoalProgressFromMilestones(
  milestones: Array<{ done: boolean }>,
  fallbackProgress = 0,
): number {
  if (!milestones.length) return Math.min(100, Math.max(0, Math.round(fallbackProgress)));
  const doneCount = milestones.filter((m) => m.done).length;
  return Math.round((doneCount / milestones.length) * 100);
}

export function calculatePathCompletion(
  steps: Array<{ isCompleted: boolean }>,
): { completed: number; total: number; percent: number } {
  const total = steps.length;
  const completed = steps.filter((s) => s.isCompleted).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { completed, total, percent };
}

export function computeLearningStreak(
  dates: string[],
  todayIso: string = new Date().toISOString().slice(0, 10),
): number {
  const uniqueDates = new Set(dates.filter(Boolean).map((d) => d.slice(0, 10)));
  if (uniqueDates.size === 0) return 0;

  let streak = 0;
  const cursor = new Date(`${todayIso}T00:00:00Z`);

  // Allow streak to continue if user hasn't logged yet today but logged yesterday
  if (!uniqueDates.has(todayIso)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (!uniqueDates.has(key)) break;
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return streak;
}

export function computeHabitStreak(
  habitId: string,
  entries: HabitEntryRecord[],
  todayIso: string = new Date().toISOString().slice(0, 10),
): number {
  const completedDates = entries
    .filter((e) => e.habitId === habitId && e.completed)
    .map((e) => e.entryDate);
  return computeLearningStreak(completedDates, todayIso);
}

export function calculateTotalLearningHours(
  labs: LabRecord[],
  focusSessions: FocusSessionRecord[],
): number {
  const labMinutes = labs.reduce((acc, lab) => acc + Math.max(0, lab.durationMinutes || 0), 0);
  const focusMinutes = focusSessions
    .filter((s) => s.mode === 'Focus')
    .reduce((acc, s) => acc + Math.max(0, s.durationMinutes || 0), 0);
  return Math.round(((labMinutes + focusMinutes) / 60) * 10) / 10;
}

export function calculateCareerMetrics(apps: JobApplicationRecord[]) {
  const submittedStatuses = new Set(['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected', 'Withdrawn']);
  const submitted = apps.filter((a) => submittedStatuses.has(a.status)).length;
  const interviewed = apps.filter((a) => a.status === 'Interview' || a.status === 'Offer').length;
  const offers = apps.filter((a) => a.status === 'Offer').length;
  const rejections = apps.filter((a) => a.status === 'Rejected').length;
  const conversionRate = submitted === 0 ? 0 : Math.round((interviewed / submitted) * 100);
  return { submitted, interviewed, offers, rejections, conversionRate };
}

export function buildWeeklyActivitySeries(
  tasks: TaskRecord[],
  labs: LabRecord[],
  focusSessions: FocusSessionRecord[],
  todayIso: string = new Date().toISOString().slice(0, 10),
) {
  const result: Array<{ day: string; date: string; tasksCompleted: number; hours: number }> = [];
  const base = new Date(`${todayIso}T00:00:00Z`);

  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(base);
    d.setUTCDate(d.getUTCDate() - offset);
    const iso = d.toISOString().slice(0, 10);
    const day = d.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });

    const tasksCompleted = tasks.filter(
      (t) => t.status === 'Done' && (t.completedAt || t.updatedAt).slice(0, 10) === iso,
    ).length;

    const labMins = labs
      .filter((l) => l.status === 'Completed' && (l.dateCompleted || l.updatedAt).slice(0, 10) === iso)
      .reduce((sum, l) => sum + (l.durationMinutes || 0), 0);

    const focusMins = focusSessions
      .filter((s) => s.mode === 'Focus' && s.completedAt.slice(0, 10) === iso)
      .reduce((sum, s) => sum + (s.durationMinutes || 0), 0);

    result.push({
      day,
      date: iso,
      tasksCompleted,
      hours: Math.round(((labMins + focusMins) / 60) * 10) / 10,
    });
  }

  return result;
}

export function computeDashboardSummary(
  data: WorkspaceSnapshot,
  todayIso: string = new Date().toISOString().slice(0, 10),
) {
  const activeGoals = data.goals.filter((g) => g.status === 'Active').length;
  const completedTasks = data.tasks.filter((t) => t.status === 'Done').length;
  const activeProjects = data.projects.filter(
    (p) => p.status === 'In Progress' || p.status === 'Planning',
  ).length;
  const skillsInDevelopment = data.skills.filter(
    (s) => s.status === 'Learning' || s.status === 'Practicing',
  ).length;
  const totalLearningHours = calculateTotalLearningHours(data.labs, data.focusSessions);

  const activityDates = [
    ...data.labs
      .filter((l) => l.status === 'Completed' && l.dateCompleted)
      .map((l) => l.dateCompleted),
    ...data.focusSessions.filter((s) => s.mode === 'Focus').map((s) => s.completedAt),
    ...data.habitEntries.filter((h) => h.completed).map((h) => h.entryDate),
    ...data.tasks
      .filter((t) => t.status === 'Done' && t.completedAt)
      .map((t) => t.completedAt),
  ];

  const learningStreak = computeLearningStreak(activityDates, todayIso);

  const dailyMissions = data.tasks.filter((t) => t.isDailyMission || t.dueDate === todayIso);
  const completedMissions = dailyMissions.filter((t) => t.status === 'Done').length;
  const missionCompletionPct =
    dailyMissions.length === 0 ? 0 : Math.round((completedMissions / dailyMissions.length) * 100);

  return {
    activeGoals,
    completedTasks,
    learningStreak,
    activeProjects,
    totalLearningHours,
    skillsInDevelopment,
    dailyMissions,
    missionCompletionPct,
  };
}

export function countEvidenceBySkill(evidence: SkillEvidenceRecord[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of evidence) {
    counts[item.skillId] = (counts[item.skillId] || 0) + 1;
  }
  return counts;
}

export function deriveNotifications(
  data: WorkspaceSnapshot,
  todayIso: string = new Date().toISOString().slice(0, 10),
): NotificationRecord[] {
  const derived: NotificationRecord[] = [...data.notifications];
  const existingKeys = new Set(derived.map((n) => n.title));

  for (const task of data.tasks) {
    if (task.status !== 'Done' && task.dueDate && task.dueDate < todayIso) {
      const title = `Overdue task: ${task.title}`;
      if (!existingKeys.has(title)) {
        derived.push({
          id: `overdue-${task.id}`,
          title,
          body: `Due ${task.dueDate}. Update status or reschedule.`,
          type: 'task',
          href: '/productivity/tasks',
          isRead: false,
          createdAt: task.dueDate,
        });
      }
    }
  }

  for (const interview of data.interviews) {
    const datePart = interview.scheduledAt.slice(0, 10);
    if (datePart >= todayIso) {
      const title = `Upcoming interview: ${interview.company || interview.stageTitle}`;
      if (!existingKeys.has(title)) {
        derived.push({
          id: `int-${interview.id}`,
          title,
          body: `${interview.stageTitle} scheduled for ${datePart}.`,
          type: 'interview',
          href: '/career/interviews',
          isRead: false,
          createdAt: datePart,
        });
      }
    }
  }

  for (const app of data.jobApplications) {
    if (app.deadline && app.deadline >= todayIso && app.status === 'Preparing') {
      const title = `Application deadline: ${app.company}`;
      if (!existingKeys.has(title)) {
        derived.push({
          id: `dead-${app.id}`,
          title,
          body: `${app.position} closes on ${app.deadline}.`,
          type: 'deadline',
          href: '/career/applications',
          isRead: false,
          createdAt: app.deadline,
        });
      }
    }
  }

  return derived.slice(0, 20);
}

export function sanitizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'project';
}

export function formatLabToMarkdown(lab: LabRecord): string {
  const lines = [
    `# ${lab.title}`,
    '',
    `- **Platform**: ${lab.platform}`,
    `- **Category**: ${lab.category}`,
    `- **Difficulty**: ${lab.difficulty}`,
    `- **Status**: ${lab.status}`,
    `- **Date Completed**: ${lab.dateCompleted || 'In progress'}`,
    `- **Duration**: ${lab.durationMinutes} minutes`,
    `- **Tools Used**: ${lab.toolsUsed.join(', ') || 'None recorded'}`,
    `- **Technologies**: ${lab.technologies.join(', ') || 'None recorded'}`,
    '',
    '## Learning Objectives',
    lab.objectives || 'Not specified.',
    '',
    '## Methodology',
    lab.methodology || 'Not specified.',
    '',
    '## Technical Notes',
    lab.technicalNotes || 'Not specified.',
    '',
    '## Challenges Encountered',
    lab.challenges || 'Not specified.',
    '',
    '## Findings',
    lab.findings || 'Not specified.',
    '',
  ];

  if (lab.securityFinding && lab.securityFinding.title) {
    const f = lab.securityFinding;
    lines.push(
      '## Security Report Finding',
      '',
      `- **Finding Title**: ${f.title}`,
      `- **Vulnerability Category**: ${f.vulnerabilityCategory}`,
      `- **Severity**: ${f.severity}`,
      `- **Affected Component**: ${f.affectedComponent}`,
      '',
      '### Description',
      f.description || 'N/A',
      '',
      '### Evidence',
      f.evidence || 'N/A',
      '',
      '### Potential Impact',
      f.potentialImpact || 'N/A',
      '',
      '### Remediation',
      f.remediation || 'N/A',
      '',
      '### References',
      f.references || 'N/A',
      '',
    );
  }

  lines.push('## Lessons Learned', lab.lessonsLearned || 'Not specified.');
  return lines.join('\n');
}

export function searchWorkspace(data: WorkspaceSnapshot, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) {
    return {
      skills: [] as SkillRecord[],
      labs: [] as LabRecord[],
      notes: [] as WorkspaceSnapshot['notes'],
      projects: [] as ProjectRecord[],
      tasks: [] as TaskRecord[],
      applications: [] as JobApplicationRecord[],
      steps: [] as LearningPathStepRecord[],
      goals: [] as GoalRecord[],
    };
  }

  return {
    skills: data.skills.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.categoryName.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q),
    ),
    labs: data.labs.filter(
      (l) =>
        l.title.toLowerCase().includes(q) ||
        l.platform.toLowerCase().includes(q) ||
        l.category.toLowerCase().includes(q) ||
        l.toolsUsed.some((t) => t.toLowerCase().includes(q)) ||
        l.findings.toLowerCase().includes(q),
    ),
    notes: data.notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.folderName.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q)),
    ),
    projects: data.projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.techStack.some((t) => t.toLowerCase().includes(q)),
    ),
    tasks: data.tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.notes.toLowerCase().includes(q),
    ),
    applications: data.jobApplications.filter(
      (a) =>
        a.company.toLowerCase().includes(q) ||
        a.position.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q),
    ),
    steps: data.learningPathSteps.filter((st) => st.title.toLowerCase().includes(q)),
    goals: data.goals.filter((g) => g.title.toLowerCase().includes(q)),
  };
}

export function extractMarkdownCodeBlocks(markdown: string): string[] {
  const matches = markdown.match(/```[\w-]*\n([\s\S]*?)```/g) ?? [];
  return matches.map((block) => block.replace(/^```[\w-]*\n/, '').replace(/```$/, '').trim());
}

export function filterValidPublicProjects(projects: ProjectRecord[]): ProjectRecord[] {
  return projects.filter((p) => p.isPublic);
}
