import { NextResponse } from 'next/server';
import { db } from '../../../../src/db/index.ts';
import {
  careerGoals,
  educationApplications,
  focusSessions,
  goals,
  habitEntries,
  habits,
  interviews,
  jobApplications,
  knowledgeNotes,
  labs,
  learningPaths,
  learningPathSteps,
  notifications,
  projectMilestones,
  projects,
  projectTasks,
  skillCategories,
  skillEvidence,
  skills,
  subtasks,
  tasks,
} from '../../../../src/db/schema.ts';
import { requireAuthenticatedProfile } from '../../../../lib/auth-server.ts';
import { sanitizeExternalUrl, slugify } from '../../../../lib/domain.ts';
import { resourceEntityMap } from '../../../../lib/validation.ts';

function pickString(v: unknown, max = 4000): string {
  return typeof v === 'string' ? v.slice(0, max) : '';
}

function pickBool(v: unknown, fallback = false): boolean {
  return typeof v === 'boolean' ? v : fallback;
}

function pickInt(v: unknown, min = 0, max = 10000, fallback = 0): number {
  const n = typeof v === 'number' ? Math.round(v) : Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function pickStringArray(v: unknown, maxItems = 30): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((item): item is string => typeof item === 'string')
    .map((s) => s.trim().slice(0, 80))
    .filter(Boolean)
    .slice(0, maxItems);
}

export async function POST(
  req: Request,
  context: { params: Promise<{ entity: string }> },
) {
  try {
    const authCtx = await requireAuthenticatedProfile(req);
    if (!authCtx) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { entity } = await context.params;
    if (!resourceEntityMap.has(entity)) {
      return NextResponse.json({ error: 'Unsupported resource type.' }, { status: 400 });
    }
    const userId = authCtx.profile.id;
    const raw = (await req.json()) as Record<string, unknown>;

    switch (entity) {
      case 'skillCategories': {
        const name = pickString(raw.name, 80).trim();
        if (!name) return NextResponse.json({ error: 'Category name is required.' }, { status: 400 });
        const [row] = await db
          .insert(skillCategories)
          .values({
            userId,
            name,
            description: pickString(raw.description, 400),
            sortOrder: pickInt(raw.sortOrder, 0, 1000, 99),
            isDefault: false,
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'skills': {
        const name = pickString(raw.name, 120).trim();
        if (!name) return NextResponse.json({ error: 'Skill name is required.' }, { status: 400 });
        const [row] = await db
          .insert(skills)
          .values({
            userId,
            categoryId: typeof raw.categoryId === 'string' && raw.categoryId ? raw.categoryId : null,
            categoryName: pickString(raw.categoryName, 80) || 'Cybersecurity Fundamentals',
            name,
            description: pickString(raw.description, 1500),
            currentProficiency: pickString(raw.currentProficiency, 32) || 'Beginner',
            targetProficiency: pickString(raw.targetProficiency, 32) || 'Intermediate',
            status: pickString(raw.status, 32) || 'Planned',
            priority: pickString(raw.priority, 32) || 'Medium',
            startDate: pickString(raw.startDate, 32),
            targetDate: pickString(raw.targetDate, 32),
            resources: Array.isArray(raw.resources) ? (raw.resources as Array<{ label: string; url: string }>).slice(0, 20) : [],
            personalNotes: pickString(raw.personalNotes, 4000),
            isTemplate: false,
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'skillEvidence': {
        const title = pickString(raw.title, 160).trim();
        const skillId = pickString(raw.skillId, 80).trim();
        if (!title || !skillId) {
          return NextResponse.json({ error: 'Title and skill are required.' }, { status: 400 });
        }
        const [row] = await db
          .insert(skillEvidence)
          .values({
            userId,
            skillId,
            title,
            evidenceType: pickString(raw.evidenceType, 40) || 'Lab',
            summary: pickString(raw.summary, 2000),
            url: sanitizeExternalUrl(pickString(raw.url, 500)),
            labId: typeof raw.labId === 'string' && raw.labId ? raw.labId : null,
            projectId: typeof raw.projectId === 'string' && raw.projectId ? raw.projectId : null,
            loggedAt: pickString(raw.loggedAt, 32) || new Date().toISOString().slice(0, 10),
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'learningPaths': {
        const title = pickString(raw.title, 160).trim();
        if (!title) return NextResponse.json({ error: 'Roadmap title is required.' }, { status: 400 });
        const [row] = await db
          .insert(learningPaths)
          .values({
            userId,
            title,
            description: pickString(raw.description, 1500),
            targetRole: pickString(raw.targetRole, 120),
            isTemplate: false,
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'learningPathSteps': {
        const title = pickString(raw.title, 180).trim();
        const pathId = pickString(raw.pathId, 80).trim();
        if (!title || !pathId) return NextResponse.json({ error: 'Title and pathId are required.' }, { status: 400 });
        const [row] = await db
          .insert(learningPathSteps)
          .values({
            userId,
            pathId,
            title,
            description: pickString(raw.description, 1500),
            stageOrder: pickInt(raw.stageOrder, 0, 1000, 1),
            prerequisiteStepId: typeof raw.prerequisiteStepId === 'string' && raw.prerequisiteStepId ? raw.prerequisiteStepId : null,
            milestoneLabel: pickString(raw.milestoneLabel, 80),
            resources: Array.isArray(raw.resources) ? (raw.resources as Array<{ label: string; url: string }>).slice(0, 15) : [],
            skillId: typeof raw.skillId === 'string' && raw.skillId ? raw.skillId : null,
            isCompleted: pickBool(raw.isCompleted, false),
            completedAt: pickString(raw.completedAt, 32),
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'labs': {
        const title = pickString(raw.title, 160).trim();
        if (!title) return NextResponse.json({ error: 'Lab title is required.' }, { status: 400 });
        const [row] = await db
          .insert(labs)
          .values({
            userId,
            title,
            platform: pickString(raw.platform, 80) || 'Custom home lab',
            category: pickString(raw.category, 80) || 'SOC Analysis',
            difficulty: pickString(raw.difficulty, 32) || 'Beginner',
            status: pickString(raw.status, 32) || 'In Progress',
            dateCompleted: pickString(raw.dateCompleted, 32),
            durationMinutes: pickInt(raw.durationMinutes, 0, 2400, 60),
            objectives: pickString(raw.objectives, 2000),
            toolsUsed: pickStringArray(raw.toolsUsed),
            technologies: pickStringArray(raw.technologies),
            technicalNotes: pickString(raw.technicalNotes, 10000),
            challenges: pickString(raw.challenges, 4000),
            methodology: pickString(raw.methodology, 4000),
            findings: pickString(raw.findings, 4000),
            lessonsLearned: pickString(raw.lessonsLearned, 4000),
            referencesList: Array.isArray(raw.referencesList) ? (raw.referencesList as Array<{ label: string; url: string }>).slice(0, 20) : [],
            relatedSkillIds: pickStringArray(raw.relatedSkillIds, 20),
            securityFinding: (raw.securityFinding as typeof labs.$inferInsert.securityFinding) ?? null,
            isTemplate: false,
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'notes': {
        const title = pickString(raw.title, 160).trim();
        if (!title) return NextResponse.json({ error: 'Note title is required.' }, { status: 400 });
        const [row] = await db
          .insert(knowledgeNotes)
          .values({
            userId,
            categoryId: typeof raw.categoryId === 'string' && raw.categoryId ? raw.categoryId : null,
            folderName: pickString(raw.folderName, 80) || 'General',
            title,
            contentType: pickString(raw.contentType, 60) || 'Technical note',
            content: pickString(raw.content, 20000),
            summary: pickString(raw.summary, 500),
            tags: pickStringArray(raw.tags, 20),
            status: raw.status === 'Published' ? 'Published' : 'Draft',
            isFavorite: pickBool(raw.isFavorite),
            isArchived: pickBool(raw.isArchived),
            isTemplate: false,
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'projects': {
        const name = pickString(raw.name, 140).trim();
        if (!name) return NextResponse.json({ error: 'Project name is required.' }, { status: 400 });
        const slug = `${slugify(name)}-${Math.random().toString(36).slice(2, 6)}`;
        const [row] = await db
          .insert(projects)
          .values({
            userId,
            name,
            slug,
            description: pickString(raw.description, 1500),
            category: pickString(raw.category, 60) || 'Cybersecurity',
            status: pickString(raw.status, 32) || 'Planning',
            progress: pickInt(raw.progress, 0, 100, 0),
            startDate: pickString(raw.startDate, 32),
            deadline: pickString(raw.deadline, 32),
            techStack: pickStringArray(raw.techStack, 25),
            githubUrl: sanitizeExternalUrl(pickString(raw.githubUrl, 500)),
            liveUrl: sanitizeExternalUrl(pickString(raw.liveUrl, 500)),
            docsUrl: sanitizeExternalUrl(pickString(raw.docsUrl, 500)),
            coverImage: pickString(raw.coverImage, 400),
            problemStatement: pickString(raw.problemStatement, 2000),
            implementation: pickString(raw.implementation, 3000),
            challenges: pickString(raw.challenges, 2000),
            solutions: pickString(raw.solutions, 2000),
            outcomes: pickString(raw.outcomes, 2000),
            lessonsLearned: pickString(raw.lessonsLearned, 2000),
            isPublic: pickBool(raw.isPublic),
            isTemplate: false,
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'projectTasks': {
        const title = pickString(raw.title, 180).trim();
        const projectId = pickString(raw.projectId, 80).trim();
        if (!title || !projectId) return NextResponse.json({ error: 'Title and projectId required.' }, { status: 400 });
        const [row] = await db
          .insert(projectTasks)
          .values({ userId, projectId, title, isCompleted: pickBool(raw.isCompleted), sortOrder: pickInt(raw.sortOrder, 0, 1000, 0) })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'projectMilestones': {
        const title = pickString(raw.title, 180).trim();
        const projectId = pickString(raw.projectId, 80).trim();
        if (!title || !projectId) return NextResponse.json({ error: 'Title and projectId required.' }, { status: 400 });
        const [row] = await db
          .insert(projectMilestones)
          .values({ userId, projectId, title, targetDate: pickString(raw.targetDate, 32), isCompleted: pickBool(raw.isCompleted) })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'jobApplications': {
        const company = pickString(raw.company, 140).trim();
        const position = pickString(raw.position, 140).trim();
        if (!company || !position) return NextResponse.json({ error: 'Company and position required.' }, { status: 400 });
        const [row] = await db
          .insert(jobApplications)
          .values({
            userId,
            company,
            position,
            location: pickString(raw.location, 140),
            jobType: pickString(raw.jobType, 60) || 'Internship',
            salaryRange: pickString(raw.salaryRange, 100),
            applicationUrl: sanitizeExternalUrl(pickString(raw.applicationUrl, 500)),
            appliedDate: pickString(raw.appliedDate, 32),
            deadline: pickString(raw.deadline, 32),
            status: pickString(raw.status, 32) || 'Interested',
            contactPerson: pickString(raw.contactPerson, 120),
            interviewDate: pickString(raw.interviewDate, 32),
            followUpDate: pickString(raw.followUpDate, 32),
            notes: pickString(raw.notes, 3000),
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'interviews': {
        const stageTitle = pickString(raw.stageTitle, 160).trim();
        if (!stageTitle) return NextResponse.json({ error: 'Stage title required.' }, { status: 400 });
        const [row] = await db
          .insert(interviews)
          .values({
            userId,
            applicationId: typeof raw.applicationId === 'string' && raw.applicationId ? raw.applicationId : null,
            company: pickString(raw.company, 140),
            stageTitle,
            scheduledAt: pickString(raw.scheduledAt, 40),
            technicalQuestions: Array.isArray(raw.technicalQuestions) ? (raw.technicalQuestions as typeof interviews.$inferInsert.technicalQuestions) : [],
            hrQuestions: Array.isArray(raw.hrQuestions) ? (raw.hrQuestions as typeof interviews.$inferInsert.hrQuestions) : [],
            prepChecklist: Array.isArray(raw.prepChecklist) ? (raw.prepChecklist as typeof interviews.$inferInsert.prepChecklist) : [],
            notes: pickString(raw.notes, 3000),
            feedback: pickString(raw.feedback, 2000),
            improvementAreas: pickString(raw.improvementAreas, 2000),
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'careerGoals': {
        const targetRole = pickString(raw.targetRole, 140).trim();
        if (!targetRole) return NextResponse.json({ error: 'Target role required.' }, { status: 400 });
        const [row] = await db
          .insert(careerGoals)
          .values({
            userId,
            targetRole,
            requiredSkills: pickStringArray(raw.requiredSkills),
            currentSkills: pickStringArray(raw.currentSkills),
            skillGaps: pickStringArray(raw.skillGaps),
            targetSalary: pickString(raw.targetSalary, 100),
            targetLocation: pickString(raw.targetLocation, 120),
            timeline: pickString(raw.timeline, 120),
            notes: pickString(raw.notes, 2000),
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'educationApplications': {
        const university = pickString(raw.university, 160).trim();
        const program = pickString(raw.program, 160).trim();
        if (!university || !program) return NextResponse.json({ error: 'University and program required.' }, { status: 400 });
        const [row] = await db
          .insert(educationApplications)
          .values({
            userId,
            university,
            program,
            country: pickString(raw.country, 80) || 'Germany',
            tuition: pickString(raw.tuition, 140),
            scholarship: pickString(raw.scholarship, 140),
            admissionRequirements: pickString(raw.admissionRequirements, 1000),
            languageRequirements: pickString(raw.languageRequirements, 300),
            deadline: pickString(raw.deadline, 32),
            requiredDocuments: Array.isArray(raw.requiredDocuments) ? (raw.requiredDocuments as typeof educationApplications.$inferInsert.requiredDocuments) : [],
            status: pickString(raw.status, 40) || 'Researching',
            notes: pickString(raw.notes, 2000),
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'goals': {
        const title = pickString(raw.title, 180).trim();
        if (!title) return NextResponse.json({ error: 'Goal title required.' }, { status: 400 });
        const [row] = await db
          .insert(goals)
          .values({
            userId,
            title,
            description: pickString(raw.description, 1500),
            horizon: pickString(raw.horizon, 32) || 'Weekly',
            targetDate: pickString(raw.targetDate, 32),
            progress: pickInt(raw.progress, 0, 100, 0),
            milestones: Array.isArray(raw.milestones) ? (raw.milestones as typeof goals.$inferInsert.milestones) : [],
            status: pickString(raw.status, 32) || 'Active',
            isTemplate: false,
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'tasks': {
        const title = pickString(raw.title, 200).trim();
        if (!title) return NextResponse.json({ error: 'Task title required.' }, { status: 400 });
        const status = pickString(raw.status, 32) || 'Todo';
        const [row] = await db
          .insert(tasks)
          .values({
            userId,
            title,
            notes: pickString(raw.notes, 2000),
            category: pickString(raw.category, 60) || 'Learning',
            priority: pickString(raw.priority, 32) || 'Medium',
            status,
            dueDate: pickString(raw.dueDate, 32),
            recurrence: pickString(raw.recurrence, 32) || 'None',
            isDailyMission: pickBool(raw.isDailyMission),
            goalId: typeof raw.goalId === 'string' && raw.goalId ? raw.goalId : null,
            completedAt: status === 'Done' ? new Date().toISOString().slice(0, 10) : '',
            isTemplate: false,
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'subtasks': {
        const title = pickString(raw.title, 180).trim();
        const taskId = pickString(raw.taskId, 80).trim();
        if (!title || !taskId) return NextResponse.json({ error: 'Title and taskId required.' }, { status: 400 });
        const [row] = await db
          .insert(subtasks)
          .values({ userId, taskId, title, isCompleted: pickBool(raw.isCompleted), sortOrder: pickInt(raw.sortOrder, 0, 1000, 0) })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'habits': {
        const name = pickString(raw.name, 140).trim();
        if (!name) return NextResponse.json({ error: 'Habit name required.' }, { status: 400 });
        const [row] = await db
          .insert(habits)
          .values({
            userId,
            name,
            description: pickString(raw.description, 400),
            cadence: pickString(raw.cadence, 32) || 'Daily',
            targetPerWeek: pickInt(raw.targetPerWeek, 1, 7, 5),
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'habitEntries': {
        const habitId = pickString(raw.habitId, 80).trim();
        const entryDate = pickString(raw.entryDate, 32).trim();
        if (!habitId || !entryDate) return NextResponse.json({ error: 'habitId and entryDate required.' }, { status: 400 });
        const [row] = await db
          .insert(habitEntries)
          .values({ userId, habitId, entryDate, completed: pickBool(raw.completed, true) })
          .onConflictDoUpdate({
            target: [habitEntries.habitId, habitEntries.entryDate],
            set: { completed: pickBool(raw.completed, true) },
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'focusSessions': {
        const [row] = await db
          .insert(focusSessions)
          .values({
            userId,
            label: pickString(raw.label, 140) || 'Deep Study Session',
            mode: pickString(raw.mode, 32) || 'Focus',
            durationMinutes: pickInt(raw.durationMinutes, 1, 240, 25),
            completedAt: pickString(raw.completedAt, 32) || new Date().toISOString().slice(0, 10),
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      case 'notifications': {
        const title = pickString(raw.title, 160).trim();
        if (!title) return NextResponse.json({ error: 'Notification title required.' }, { status: 400 });
        const [row] = await db
          .insert(notifications)
          .values({
            userId,
            title,
            body: pickString(raw.body, 500),
            type: pickString(raw.type, 32) || 'info',
            href: pickString(raw.href, 200) || '/dashboard',
            isRead: pickBool(raw.isRead),
          })
          .returning();
        return NextResponse.json({ record: row }, { status: 201 });
      }
      default:
        return NextResponse.json({ error: 'Unsupported entity.' }, { status: 400 });
    }
  } catch (error) {
    console.error('Failed to create record:', error);
    return NextResponse.json({ error: 'Unable to save record.' }, { status: 500 });
  }
}
