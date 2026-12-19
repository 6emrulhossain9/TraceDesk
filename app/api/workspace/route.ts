import { NextResponse } from 'next/server';
import { eq, desc, asc } from 'drizzle-orm';
import { db } from '../../../src/db/index.ts';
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
  noteCategories,
  notifications,
  profiles,
  projectMilestones,
  projects,
  projectTasks,
  skillCategories,
  skillEvidence,
  skills,
  subtasks,
  tasks,
} from '../../../src/db/schema.ts';
import { requireAuthenticatedProfile } from '../../../lib/auth-server.ts';
import { DEFAULT_SKILL_CATEGORIES } from '../../../lib/domain.ts';

export async function GET(req: Request) {
  try {
    const authCtx = await requireAuthenticatedProfile(req);
    if (!authCtx) {
      return NextResponse.json({ error: 'Unauthorized: Sign in required.' }, { status: 401 });
    }
    const userId = authCtx.profile.id;

    let cats = await db
      .select()
      .from(skillCategories)
      .where(eq(skillCategories.userId, userId))
      .orderBy(asc(skillCategories.sortOrder));

    if (cats.length === 0) {
      await db.insert(skillCategories).values(
        DEFAULT_SKILL_CATEGORIES.map((name, idx) => ({
          userId,
          name,
          sortOrder: idx,
          isDefault: true,
        })),
      );
      cats = await db
        .select()
        .from(skillCategories)
        .where(eq(skillCategories.userId, userId))
        .orderBy(asc(skillCategories.sortOrder));
    }

    const [
      skillRows,
      evidenceRows,
      pathRows,
      stepRows,
      labRows,
      noteCatRows,
      noteRows,
      projectRows,
      projectTaskRows,
      projectMilestoneRows,
      appRows,
      interviewRows,
      careerGoalRows,
      eduRows,
      goalRows,
      taskRows,
      subtaskRows,
      habitRows,
      habitEntryRows,
      focusRows,
      notifRows,
    ] = await Promise.all([
      db.select().from(skills).where(eq(skills.userId, userId)).orderBy(desc(skills.updatedAt)),
      db.select().from(skillEvidence).where(eq(skillEvidence.userId, userId)).orderBy(desc(skillEvidence.createdAt)),
      db.select().from(learningPaths).where(eq(learningPaths.userId, userId)).orderBy(desc(learningPaths.updatedAt)),
      db.select().from(learningPathSteps).where(eq(learningPathSteps.userId, userId)).orderBy(asc(learningPathSteps.stageOrder)),
      db.select().from(labs).where(eq(labs.userId, userId)).orderBy(desc(labs.updatedAt)),
      db.select().from(noteCategories).where(eq(noteCategories.userId, userId)).orderBy(asc(noteCategories.sortOrder)),
      db.select().from(knowledgeNotes).where(eq(knowledgeNotes.userId, userId)).orderBy(desc(knowledgeNotes.updatedAt)),
      db.select().from(projects).where(eq(projects.userId, userId)).orderBy(desc(projects.updatedAt)),
      db.select().from(projectTasks).where(eq(projectTasks.userId, userId)).orderBy(asc(projectTasks.sortOrder)),
      db.select().from(projectMilestones).where(eq(projectMilestones.userId, userId)).orderBy(asc(projectMilestones.createdAt)),
      db.select().from(jobApplications).where(eq(jobApplications.userId, userId)).orderBy(desc(jobApplications.updatedAt)),
      db.select().from(interviews).where(eq(interviews.userId, userId)).orderBy(desc(interviews.updatedAt)),
      db.select().from(careerGoals).where(eq(careerGoals.userId, userId)).orderBy(desc(careerGoals.updatedAt)),
      db.select().from(educationApplications).where(eq(educationApplications.userId, userId)).orderBy(desc(educationApplications.updatedAt)),
      db.select().from(goals).where(eq(goals.userId, userId)).orderBy(desc(goals.updatedAt)),
      db.select().from(tasks).where(eq(tasks.userId, userId)).orderBy(desc(tasks.updatedAt)),
      db.select().from(subtasks).where(eq(subtasks.userId, userId)).orderBy(asc(subtasks.sortOrder)),
      db.select().from(habits).where(eq(habits.userId, userId)).orderBy(asc(habits.createdAt)),
      db.select().from(habitEntries).where(eq(habitEntries.userId, userId)),
      db.select().from(focusSessions).where(eq(focusSessions.userId, userId)).orderBy(desc(focusSessions.createdAt)),
      db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)),
    ]);

    return NextResponse.json({
      profile: authCtx.profile,
      skillCategories: cats,
      skills: skillRows,
      skillEvidence: evidenceRows,
      learningPaths: pathRows,
      learningPathSteps: stepRows,
      labs: labRows,
      noteCategories: noteCatRows,
      notes: noteRows,
      projects: projectRows,
      projectTasks: projectTaskRows,
      projectMilestones: projectMilestoneRows,
      jobApplications: appRows,
      interviews: interviewRows,
      careerGoals: careerGoalRows,
      educationApplications: eduRows,
      goals: goalRows,
      tasks: taskRows,
      subtasks: subtaskRows,
      habits: habitRows,
      habitEntries: habitEntryRows,
      focusSessions: focusRows,
      notifications: notifRows,
    });
  } catch (error) {
    console.error('Failed to load workspace:', error);
    return NextResponse.json({ error: 'Failed to load workspace data.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const authCtx = await requireAuthenticatedProfile(req);
    if (!authCtx) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    await db.delete(profiles).where(eq(profiles.id, authCtx.profile.id));
    return NextResponse.json({ deleted: true });
  } catch (error) {
    console.error('Failed to delete account data:', error);
    return NextResponse.json({ error: 'Unable to delete account data.' }, { status: 500 });
  }
}
