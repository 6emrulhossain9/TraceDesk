import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '../../../../../src/db/index.ts';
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
} from '../../../../../src/db/schema.ts';
import { requireAuthenticatedProfile } from '../../../../../lib/auth-server.ts';
import { sanitizeExternalUrl } from '../../../../../lib/domain.ts';

const TABLE_MAP = {
  skills,
  skillCategories,
  skillEvidence,
  learningPaths,
  learningPathSteps,
  labs,
  notes: knowledgeNotes,
  projects,
  projectTasks,
  projectMilestones,
  jobApplications,
  interviews,
  careerGoals,
  educationApplications,
  goals,
  tasks,
  subtasks,
  habits,
  habitEntries,
  focusSessions,
  notifications,
} as const;

const ALLOWED_FIELDS: Record<string, Set<string>> = {
  skillCategories: new Set(['name', 'description', 'sortOrder']),
  skills: new Set([
    'categoryId', 'categoryName', 'name', 'description', 'currentProficiency',
    'targetProficiency', 'status', 'priority', 'startDate', 'targetDate',
    'resources', 'personalNotes', 'isTemplate',
  ]),
  skillEvidence: new Set(['title', 'evidenceType', 'summary', 'url', 'labId', 'projectId', 'loggedAt']),
  learningPaths: new Set(['title', 'description', 'targetRole', 'isTemplate']),
  learningPathSteps: new Set(['title', 'description', 'stageOrder', 'prerequisiteStepId', 'milestoneLabel', 'resources', 'skillId', 'isCompleted', 'completedAt']),
  labs: new Set([
    'title', 'platform', 'category', 'difficulty', 'status', 'dateCompleted',
    'durationMinutes', 'objectives', 'toolsUsed', 'technologies', 'technicalNotes',
    'challenges', 'methodology', 'findings', 'lessonsLearned', 'referencesList',
    'relatedSkillIds', 'securityFinding', 'isTemplate',
  ]),
  notes: new Set(['categoryId', 'folderName', 'title', 'contentType', 'content', 'summary', 'tags', 'status', 'isFavorite', 'isArchived', 'isTemplate']),
  projects: new Set([
    'name', 'description', 'category', 'status', 'progress', 'startDate', 'deadline',
    'techStack', 'githubUrl', 'liveUrl', 'docsUrl', 'coverImage', 'problemStatement',
    'implementation', 'challenges', 'solutions', 'outcomes', 'lessonsLearned', 'isPublic', 'isTemplate',
  ]),
  projectTasks: new Set(['title', 'isCompleted', 'sortOrder']),
  projectMilestones: new Set(['title', 'targetDate', 'isCompleted']),
  jobApplications: new Set([
    'company', 'position', 'location', 'jobType', 'salaryRange', 'applicationUrl',
    'appliedDate', 'deadline', 'status', 'contactPerson', 'interviewDate', 'followUpDate', 'notes',
  ]),
  interviews: new Set([
    'company', 'stageTitle', 'scheduledAt', 'technicalQuestions', 'hrQuestions',
    'prepChecklist', 'notes', 'feedback', 'improvementAreas',
  ]),
  careerGoals: new Set([
    'targetRole', 'requiredSkills', 'currentSkills', 'skillGaps',
    'targetSalary', 'targetLocation', 'timeline', 'notes',
  ]),
  educationApplications: new Set([
    'university', 'program', 'country', 'tuition', 'scholarship', 'admissionRequirements',
    'languageRequirements', 'deadline', 'requiredDocuments', 'status', 'notes',
  ]),
  goals: new Set(['title', 'description', 'horizon', 'targetDate', 'progress', 'milestones', 'status', 'isTemplate']),
  tasks: new Set(['title', 'notes', 'category', 'priority', 'status', 'dueDate', 'recurrence', 'isDailyMission', 'goalId', 'completedAt', 'isTemplate']),
  subtasks: new Set(['title', 'isCompleted', 'sortOrder']),
  habits: new Set(['name', 'description', 'cadence', 'targetPerWeek']),
  habitEntries: new Set(['completed']),
  focusSessions: new Set(['label', 'mode', 'durationMinutes']),
  notifications: new Set(['isRead']),
};

const URL_FIELDS = new Set(['url', 'githubUrl', 'liveUrl', 'docsUrl', 'applicationUrl']);
const HAS_UPDATED_AT = new Set([
  'skills', 'learningPaths', 'labs', 'notes', 'projects', 'jobApplications',
  'interviews', 'careerGoals', 'educationApplications', 'goals', 'tasks',
]);

export async function PATCH(
  req: Request,
  context: { params: Promise<{ entity: string; id: string }> },
) {
  try {
    const authCtx = await requireAuthenticatedProfile(req);
    if (!authCtx) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { entity, id } = await context.params;
    if (!(entity in TABLE_MAP)) {
      return NextResponse.json({ error: 'Unsupported resource type.' }, { status: 400 });
    }
    const allowed = ALLOWED_FIELDS[entity];
    const body = (await req.json()) as Record<string, unknown>;
    const patch: Record<string, unknown> = {};

    for (const [k, v] of Object.entries(body)) {
      if (!allowed.has(k)) continue;
      if (URL_FIELDS.has(k) && typeof v === 'string') {
        patch[k] = sanitizeExternalUrl(v);
      } else {
        patch[k] = v;
      }
    }

    if (entity === 'tasks' && typeof patch.status === 'string') {
      patch.completedAt = patch.status === 'Done' ? new Date().toISOString().slice(0, 10) : '';
    }
    if (HAS_UPDATED_AT.has(entity)) {
      patch.updatedAt = new Date();
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: 'No valid fields provided.' }, { status: 400 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const table = TABLE_MAP[entity as keyof typeof TABLE_MAP] as any;
    const [updated] = await db
      .update(table)
      .set(patch)
      .where(and(eq(table.id, id), eq(table.userId, authCtx.profile.id)))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
    }
    return NextResponse.json({ record: updated });
  } catch (error) {
    console.error('Failed to update record:', error);
    return NextResponse.json({ error: 'Unable to update record.' }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ entity: string; id: string }> },
) {
  try {
    const authCtx = await requireAuthenticatedProfile(req);
    if (!authCtx) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { entity, id } = await context.params;
    if (!(entity in TABLE_MAP)) {
      return NextResponse.json({ error: 'Unsupported resource type.' }, { status: 400 });
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const table = TABLE_MAP[entity as keyof typeof TABLE_MAP] as any;
    const [deleted] = await db
      .delete(table)
      .where(and(eq(table.id, id), eq(table.userId, authCtx.profile.id)))
      .returning({ id: table.id });

    if (!deleted) {
      return NextResponse.json({ error: 'Record not found.' }, { status: 404 });
    }
    return NextResponse.json({ deleted: true, id });
  } catch (error) {
    console.error('Failed to delete record:', error);
    return NextResponse.json({ error: 'Unable to delete record.' }, { status: 500 });
  }
}
