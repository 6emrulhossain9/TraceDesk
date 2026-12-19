import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export interface ResourceLink {
  label: string;
  url: string;
}

export interface SecurityFinding {
  title: string;
  vulnerabilityCategory: string;
  severity: 'Informational' | 'Low' | 'Medium' | 'High' | 'Critical';
  affectedComponent: string;
  description: string;
  evidence: string;
  potentialImpact: string;
  remediation: string;
  references: string;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface InterviewQuestion {
  id: string;
  question: string;
  answer: string;
  prepared: boolean;
}

export interface RequiredDocument {
  id: string;
  name: string;
  status: 'Pending' | 'In Progress' | 'Ready';
}

export interface GoalMilestone {
  id: string;
  title: string;
  done: boolean;
}

export const profiles = pgTable('profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull().default(''),
  roleTitle: text('role_title').notNull().default('Cybersecurity Learner'),
  bio: text('bio').notNull().default(''),
  targetRole: text('target_role').notNull().default('SOC Analyst'),
  location: text('location').notNull().default(''),
  githubUrl: text('github_url').notNull().default(''),
  linkedinUrl: text('linkedin_url').notNull().default(''),
  interests: jsonb('interests').$type<string[]>().notNull().default([]),
  theme: text('theme').notNull().default('light'),
  notificationsEnabled: boolean('notifications_enabled').notNull().default(true),
  onboardingCompleted: boolean('onboarding_completed').notNull().default(false),
  starterLoaded: boolean('starter_loaded').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const skillCategories = pgTable(
  'skill_categories',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    sortOrder: integer('sort_order').notNull().default(0),
    isDefault: boolean('is_default').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('skill_categories_user_idx').on(t.userId)],
);

export const skills = pgTable(
  'skills',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    categoryId: uuid('category_id').references(() => skillCategories.id, {
      onDelete: 'set null',
    }),
    categoryName: text('category_name').notNull().default('Cybersecurity Fundamentals'),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    currentProficiency: text('current_proficiency').notNull().default('Beginner'),
    targetProficiency: text('target_proficiency').notNull().default('Intermediate'),
    status: text('status').notNull().default('Planned'),
    priority: text('priority').notNull().default('Medium'),
    startDate: text('start_date').notNull().default(''),
    targetDate: text('target_date').notNull().default(''),
    resources: jsonb('resources').$type<ResourceLink[]>().notNull().default([]),
    personalNotes: text('personal_notes').notNull().default(''),
    isTemplate: boolean('is_template').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('skills_user_idx').on(t.userId), index('skills_category_idx').on(t.categoryId)],
);

export const learningPaths = pgTable(
  'learning_paths',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    targetRole: text('target_role').notNull().default(''),
    isTemplate: boolean('is_template').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('learning_paths_user_idx').on(t.userId)],
);

export const learningPathSteps = pgTable(
  'learning_path_steps',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    pathId: uuid('path_id')
      .notNull()
      .references(() => learningPaths.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    stageOrder: integer('stage_order').notNull().default(0),
    prerequisiteStepId: uuid('prerequisite_step_id'),
    milestoneLabel: text('milestone_label').notNull().default(''),
    resources: jsonb('resources').$type<ResourceLink[]>().notNull().default([]),
    skillId: uuid('skill_id').references(() => skills.id, { onDelete: 'set null' }),
    isCompleted: boolean('is_completed').notNull().default(false),
    completedAt: text('completed_at').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('lp_steps_path_idx').on(t.pathId), index('lp_steps_user_idx').on(t.userId)],
);

export const labs = pgTable(
  'labs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    platform: text('platform').notNull().default('Custom home lab'),
    category: text('category').notNull().default('SOC Analysis'),
    difficulty: text('difficulty').notNull().default('Beginner'),
    status: text('status').notNull().default('In Progress'),
    dateCompleted: text('date_completed').notNull().default(''),
    durationMinutes: integer('duration_minutes').notNull().default(60),
    objectives: text('objectives').notNull().default(''),
    toolsUsed: jsonb('tools_used').$type<string[]>().notNull().default([]),
    technologies: jsonb('technologies').$type<string[]>().notNull().default([]),
    technicalNotes: text('technical_notes').notNull().default(''),
    challenges: text('challenges').notNull().default(''),
    methodology: text('methodology').notNull().default(''),
    findings: text('findings').notNull().default(''),
    lessonsLearned: text('lessons_learned').notNull().default(''),
    referencesList: jsonb('references_list').$type<ResourceLink[]>().notNull().default([]),
    relatedSkillIds: jsonb('related_skill_ids').$type<string[]>().notNull().default([]),
    securityFinding: jsonb('security_finding').$type<SecurityFinding | null>().default(null),
    isTemplate: boolean('is_template').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('labs_user_idx').on(t.userId)],
);

export const labAttachments = pgTable(
  'lab_attachments',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    labId: uuid('lab_id')
      .notNull()
      .references(() => labs.id, { onDelete: 'cascade' }),
    label: text('label').notNull(),
    url: text('url').notNull(),
    mimeType: text('mime_type').notNull().default('image/png'),
    sizeBytes: integer('size_bytes').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('lab_attachments_lab_idx').on(t.labId)],
);

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    description: text('description').notNull().default(''),
    category: text('category').notNull().default('Cybersecurity'),
    status: text('status').notNull().default('Planning'),
    progress: integer('progress').notNull().default(0),
    startDate: text('start_date').notNull().default(''),
    deadline: text('deadline').notNull().default(''),
    techStack: jsonb('tech_stack').$type<string[]>().notNull().default([]),
    githubUrl: text('github_url').notNull().default(''),
    liveUrl: text('live_url').notNull().default(''),
    docsUrl: text('docs_url').notNull().default(''),
    coverImage: text('cover_image').notNull().default(''),
    problemStatement: text('problem_statement').notNull().default(''),
    implementation: text('implementation').notNull().default(''),
    challenges: text('challenges').notNull().default(''),
    solutions: text('solutions').notNull().default(''),
    outcomes: text('outcomes').notNull().default(''),
    lessonsLearned: text('lessons_learned').notNull().default(''),
    isPublic: boolean('is_public').notNull().default(false),
    isTemplate: boolean('is_template').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [
    index('projects_user_idx').on(t.userId),
    index('projects_public_idx').on(t.isPublic),
    uniqueIndex('projects_user_slug_idx').on(t.userId, t.slug),
  ],
);

export const projectTasks = pgTable(
  'project_tasks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    isCompleted: boolean('is_completed').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('project_tasks_project_idx').on(t.projectId)],
);

export const projectMilestones = pgTable(
  'project_milestones',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    targetDate: text('target_date').notNull().default(''),
    isCompleted: boolean('is_completed').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('project_milestones_project_idx').on(t.projectId)],
);

export const skillEvidence = pgTable(
  'skill_evidence',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    skillId: uuid('skill_id')
      .notNull()
      .references(() => skills.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    evidenceType: text('evidence_type').notNull().default('Lab'),
    summary: text('summary').notNull().default(''),
    url: text('url').notNull().default(''),
    labId: uuid('lab_id').references(() => labs.id, { onDelete: 'set null' }),
    projectId: uuid('project_id').references(() => projects.id, { onDelete: 'set null' }),
    loggedAt: text('logged_at').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('skill_evidence_skill_idx').on(t.skillId)],
);

export const noteCategories = pgTable(
  'note_categories',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    parentId: uuid('parent_id'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('note_categories_user_idx').on(t.userId)],
);

export const knowledgeNotes = pgTable(
  'knowledge_notes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    categoryId: uuid('category_id').references(() => noteCategories.id, {
      onDelete: 'set null',
    }),
    folderName: text('folder_name').notNull().default('General'),
    title: text('title').notNull(),
    contentType: text('content_type').notNull().default('Technical note'),
    content: text('content').notNull().default(''),
    summary: text('summary').notNull().default(''),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    status: text('status').notNull().default('Draft'),
    isFavorite: boolean('is_favorite').notNull().default(false),
    isArchived: boolean('is_archived').notNull().default(false),
    isTemplate: boolean('is_template').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('notes_user_idx').on(t.userId)],
);

export const noteTags = pgTable(
  'note_tags',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [uniqueIndex('note_tags_user_name_idx').on(t.userId, t.name)],
);

export const jobApplications = pgTable(
  'job_applications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    company: text('company').notNull(),
    position: text('position').notNull(),
    location: text('location').notNull().default(''),
    jobType: text('job_type').notNull().default('Internship'),
    salaryRange: text('salary_range').notNull().default(''),
    applicationUrl: text('application_url').notNull().default(''),
    appliedDate: text('applied_date').notNull().default(''),
    deadline: text('deadline').notNull().default(''),
    status: text('status').notNull().default('Interested'),
    contactPerson: text('contact_person').notNull().default(''),
    interviewDate: text('interview_date').notNull().default(''),
    followUpDate: text('follow_up_date').notNull().default(''),
    notes: text('notes').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('job_apps_user_idx').on(t.userId)],
);

export const interviews = pgTable(
  'interviews',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    applicationId: uuid('application_id').references(() => jobApplications.id, {
      onDelete: 'set null',
    }),
    company: text('company').notNull().default(''),
    stageTitle: text('stage_title').notNull(),
    scheduledAt: text('scheduled_at').notNull().default(''),
    technicalQuestions: jsonb('technical_questions').$type<InterviewQuestion[]>().notNull().default([]),
    hrQuestions: jsonb('hr_questions').$type<InterviewQuestion[]>().notNull().default([]),
    prepChecklist: jsonb('prep_checklist').$type<ChecklistItem[]>().notNull().default([]),
    notes: text('notes').notNull().default(''),
    feedback: text('feedback').notNull().default(''),
    improvementAreas: text('improvement_areas').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('interviews_user_idx').on(t.userId)],
);

export const careerGoals = pgTable(
  'career_goals',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    targetRole: text('target_role').notNull(),
    requiredSkills: jsonb('required_skills').$type<string[]>().notNull().default([]),
    currentSkills: jsonb('current_skills').$type<string[]>().notNull().default([]),
    skillGaps: jsonb('skill_gaps').$type<string[]>().notNull().default([]),
    targetSalary: text('target_salary').notNull().default(''),
    targetLocation: text('target_location').notNull().default(''),
    timeline: text('timeline').notNull().default(''),
    notes: text('notes').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('career_goals_user_idx').on(t.userId)],
);

export const educationApplications = pgTable(
  'education_applications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    university: text('university').notNull(),
    program: text('program').notNull(),
    country: text('country').notNull().default('Germany'),
    tuition: text('tuition').notNull().default(''),
    scholarship: text('scholarship').notNull().default(''),
    admissionRequirements: text('admission_requirements').notNull().default(''),
    languageRequirements: text('language_requirements').notNull().default(''),
    deadline: text('deadline').notNull().default(''),
    requiredDocuments: jsonb('required_documents').$type<RequiredDocument[]>().notNull().default([]),
    status: text('status').notNull().default('Researching'),
    notes: text('notes').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('edu_apps_user_idx').on(t.userId)],
);

export const goals = pgTable(
  'goals',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    horizon: text('horizon').notNull().default('Weekly'),
    targetDate: text('target_date').notNull().default(''),
    progress: integer('progress').notNull().default(0),
    milestones: jsonb('milestones').$type<GoalMilestone[]>().notNull().default([]),
    status: text('status').notNull().default('Active'),
    isTemplate: boolean('is_template').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('goals_user_idx').on(t.userId)],
);

export const tasks = pgTable(
  'tasks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    notes: text('notes').notNull().default(''),
    category: text('category').notNull().default('Learning'),
    priority: text('priority').notNull().default('Medium'),
    status: text('status').notNull().default('Todo'),
    dueDate: text('due_date').notNull().default(''),
    recurrence: text('recurrence').notNull().default('None'),
    isDailyMission: boolean('is_daily_mission').notNull().default(false),
    goalId: uuid('goal_id').references(() => goals.id, { onDelete: 'set null' }),
    isTemplate: boolean('is_template').notNull().default(false),
    completedAt: text('completed_at').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('tasks_user_idx').on(t.userId)],
);

export const subtasks = pgTable(
  'subtasks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    taskId: uuid('task_id')
      .notNull()
      .references(() => tasks.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    isCompleted: boolean('is_completed').notNull().default(false),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('subtasks_task_idx').on(t.taskId)],
);

export const habits = pgTable(
  'habits',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    name: text('name').notNull(),
    description: text('description').notNull().default(''),
    cadence: text('cadence').notNull().default('Daily'),
    targetPerWeek: integer('target_per_week').notNull().default(5),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('habits_user_idx').on(t.userId)],
);

export const habitEntries = pgTable(
  'habit_entries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    habitId: uuid('habit_id')
      .notNull()
      .references(() => habits.id, { onDelete: 'cascade' }),
    entryDate: text('entry_date').notNull(),
    completed: boolean('completed').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [uniqueIndex('habit_entries_unique_idx').on(t.habitId, t.entryDate)],
);

export const focusSessions = pgTable(
  'focus_sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    label: text('label').notNull().default('Deep Study Session'),
    mode: text('mode').notNull().default('Focus'),
    durationMinutes: integer('duration_minutes').notNull().default(25),
    completedAt: text('completed_at').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('focus_sessions_user_idx').on(t.userId)],
);

export const aiConversations = pgTable(
  'ai_conversations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    title: text('title').notNull().default('New mentoring session'),
    contextScopes: jsonb('context_scopes').$type<string[]>().notNull().default([]),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [index('ai_conv_user_idx').on(t.userId)],
);

export const aiMessages = pgTable(
  'ai_messages',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => aiConversations.id, { onDelete: 'cascade' }),
    role: text('role').notNull(),
    content: text('content').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('ai_msg_conv_idx').on(t.conversationId)],
);

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    body: text('body').notNull().default(''),
    type: text('type').notNull().default('info'),
    href: text('href').notNull().default('/dashboard'),
    isRead: boolean('is_read').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [index('notifications_user_idx').on(t.userId)],
);
