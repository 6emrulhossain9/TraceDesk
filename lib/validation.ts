import { z } from 'zod';

export const safeUrlSchema = z
  .string()
  .max(500)
  .refine((val) => {
    if (!val.trim()) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'URL must start with https:// or http://')
  .default('');

export const profilePatchSchema = z.object({
  displayName: z.string().min(1).max(120).optional(),
  roleTitle: z.string().max(120).optional(),
  bio: z.string().max(1000).optional(),
  targetRole: z.string().max(120).optional(),
  location: z.string().max(120).optional(),
  githubUrl: safeUrlSchema.optional(),
  linkedinUrl: safeUrlSchema.optional(),
  interests: z.array(z.string().max(60)).max(20).optional(),
  theme: z.enum(['light', 'dark']).optional(),
  notificationsEnabled: z.boolean().optional(),
  onboardingCompleted: z.boolean().optional(),
});

export const skillSchema = z.object({
  name: z.string().min(1).max(120),
  categoryName: z.string().min(1).max(80).default('Cybersecurity Fundamentals'),
  description: z.string().max(1000).default(''),
  currentProficiency: z.enum(['Beginner', 'Elementary', 'Intermediate', 'Advanced', 'Expert']).default('Beginner'),
  targetProficiency: z.enum(['Beginner', 'Elementary', 'Intermediate', 'Advanced', 'Expert']).default('Intermediate'),
  status: z.enum(['Planned', 'Learning', 'Practicing', 'Proficient', 'Paused']).default('Planned'),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).default('Medium'),
  startDate: z.string().max(32).default(''),
  targetDate: z.string().max(32).default(''),
  personalNotes: z.string().max(4000).default(''),
  resources: z.array(z.object({ label: z.string().max(120), url: safeUrlSchema })).max(20).default([]),
});

export const labSchema = z.object({
  title: z.string().min(1).max(160),
  platform: z.string().min(1).max(80).default('Custom home lab'),
  category: z.string().min(1).max(80).default('SOC Analysis'),
  difficulty: z.enum(['Beginner', 'Easy', 'Medium', 'Hard', 'Expert']).default('Beginner'),
  status: z.enum(['Planned', 'In Progress', 'Completed']).default('In Progress'),
  dateCompleted: z.string().max(32).default(''),
  durationMinutes: z.number().int().min(0).max(2400).default(60),
  objectives: z.string().max(2000).default(''),
  toolsUsed: z.array(z.string().max(60)).max(30).default([]),
  technologies: z.array(z.string().max(60)).max(30).default([]),
  technicalNotes: z.string().max(8000).default(''),
  challenges: z.string().max(4000).default(''),
  methodology: z.string().max(4000).default(''),
  findings: z.string().max(4000).default(''),
  lessonsLearned: z.string().max(4000).default(''),
  securityFinding: z
    .object({
      title: z.string().max(160),
      vulnerabilityCategory: z.string().max(100),
      severity: z.enum(['Informational', 'Low', 'Medium', 'High', 'Critical']),
      affectedComponent: z.string().max(160),
      description: z.string().max(2000),
      evidence: z.string().max(3000),
      potentialImpact: z.string().max(2000),
      remediation: z.string().max(2000),
      references: z.string().max(1000),
    })
    .nullable()
    .default(null),
});

export const noteSchema = z.object({
  title: z.string().min(1).max(160),
  folderName: z.string().max(80).default('General'),
  contentType: z.string().max(60).default('Technical note'),
  content: z.string().max(20000).default(''),
  summary: z.string().max(500).default(''),
  tags: z.array(z.string().max(40)).max(20).default([]),
  status: z.enum(['Draft', 'Published']).default('Draft'),
  isFavorite: z.boolean().default(false),
  isArchived: z.boolean().default(false),
});

export const projectSchema = z.object({
  name: z.string().min(1).max(140),
  description: z.string().max(1500).default(''),
  category: z.string().max(60).default('Cybersecurity'),
  status: z.enum(['Idea', 'Planning', 'In Progress', 'Paused', 'Completed', 'Archived']).default('Planning'),
  progress: z.number().int().min(0).max(100).default(0),
  startDate: z.string().max(32).default(''),
  deadline: z.string().max(32).default(''),
  techStack: z.array(z.string().max(50)).max(25).default([]),
  githubUrl: safeUrlSchema,
  liveUrl: safeUrlSchema,
  docsUrl: safeUrlSchema,
  coverImage: z.string().max(400).default(''),
  problemStatement: z.string().max(2000).default(''),
  implementation: z.string().max(3000).default(''),
  challenges: z.string().max(2000).default(''),
  solutions: z.string().max(2000).default(''),
  outcomes: z.string().max(2000).default(''),
  lessonsLearned: z.string().max(2000).default(''),
  isPublic: z.boolean().default(false),
});

export const taskSchema = z.object({
  title: z.string().min(1).max(200),
  notes: z.string().max(2000).default(''),
  category: z.string().max(60).default('Learning'),
  priority: z.enum(['Low', 'Medium', 'High', 'Critical']).default('Medium'),
  status: z.enum(['Todo', 'In Progress', 'Review', 'Done']).default('Todo'),
  dueDate: z.string().max(32).default(''),
  recurrence: z.enum(['None', 'Daily', 'Weekly', 'Monthly']).default('None'),
  isDailyMission: z.boolean().default(false),
  goalId: z.string().uuid().nullable().optional(),
});

export const goalSchema = z.object({
  title: z.string().min(1).max(180),
  description: z.string().max(1500).default(''),
  horizon: z.enum(['Daily', 'Weekly', 'Monthly', 'Long-term']).default('Weekly'),
  targetDate: z.string().max(32).default(''),
  progress: z.number().int().min(0).max(100).default(0),
  milestones: z.array(z.object({ id: z.string(), title: z.string().max(160), done: z.boolean() })).max(30).default([]),
  status: z.enum(['Active', 'Completed', 'Paused']).default('Active'),
});

export const jobApplicationSchema = z.object({
  company: z.string().min(1).max(140),
  position: z.string().min(1).max(140),
  location: z.string().max(140).default(''),
  jobType: z.string().max(60).default('Internship'),
  salaryRange: z.string().max(100).default(''),
  applicationUrl: safeUrlSchema,
  appliedDate: z.string().max(32).default(''),
  deadline: z.string().max(32).default(''),
  status: z.enum(['Interested', 'Preparing', 'Applied', 'Assessment', 'Interview', 'Offer', 'Rejected', 'Withdrawn']).default('Interested'),
  contactPerson: z.string().max(120).default(''),
  interviewDate: z.string().max(32).default(''),
  followUpDate: z.string().max(32).default(''),
  notes: z.string().max(3000).default(''),
});

export const aiMentorRequestSchema = z.object({
  prompt: z.string().min(2).max(4000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(4000),
      }),
    )
    .max(20)
    .default([]),
  contextScopes: z.array(z.enum(['skills', 'labs', 'projects', 'tasks', 'career', 'goals'])).max(6).default([]),
  authorizedContext: z.string().max(12000).default(''),
});

export const resourceEntityMap = new Set([
  'skills',
  'skillCategories',
  'skillEvidence',
  'learningPaths',
  'learningPathSteps',
  'labs',
  'notes',
  'projects',
  'projectTasks',
  'projectMilestones',
  'jobApplications',
  'interviews',
  'careerGoals',
  'educationApplications',
  'goals',
  'tasks',
  'subtasks',
  'habits',
  'habitEntries',
  'focusSessions',
  'notifications',
]);
