import { NextResponse } from 'next/server';
import { and, eq } from 'drizzle-orm';
import { db } from '../../../src/db/index.ts';
import {
  goals,
  knowledgeNotes,
  labs,
  learningPaths,
  learningPathSteps,
  profiles,
  projects,
  skills,
  tasks,
} from '../../../src/db/schema.ts';
import { requireAuthenticatedProfile } from '../../../lib/auth-server.ts';
import { createStarterTemplateWorkspace } from '../../../lib/starter-templates.ts';
import { slugify } from '../../../lib/domain.ts';

export async function POST(req: Request) {
  try {
    const authCtx = await requireAuthenticatedProfile(req);
    if (!authCtx) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = authCtx.profile.id;
    const body = (await req.json().catch(() => ({}))) as { roadmapId?: string };
    const starter = createStarterTemplateWorkspace(body.roadmapId || 'soc-analyst');

    await db.transaction(async (tx) => {
      await tx.insert(skills).values(
        starter.skills.map((s) => ({
          userId,
          categoryName: s.categoryName,
          name: s.name,
          description: s.description,
          currentProficiency: s.currentProficiency,
          targetProficiency: s.targetProficiency,
          status: s.status,
          priority: s.priority,
          startDate: s.startDate,
          targetDate: s.targetDate,
          resources: s.resources,
          personalNotes: s.personalNotes,
          isTemplate: true,
        })),
      );

      for (const path of starter.learningPaths) {
        const [insertedPath] = await tx
          .insert(learningPaths)
          .values({
            userId,
            title: path.title,
            description: path.description,
            targetRole: path.targetRole,
            isTemplate: true,
          })
          .returning();

        const steps = starter.learningPathSteps.filter((st) => st.pathId === path.id);
        for (const st of steps) {
          await tx.insert(learningPathSteps).values({
            userId,
            pathId: insertedPath.id,
            title: st.title,
            description: st.description,
            stageOrder: st.stageOrder,
            milestoneLabel: st.milestoneLabel,
            resources: st.resources,
            isCompleted: false,
            completedAt: '',
          });
        }
      }

      await tx.insert(labs).values(
        starter.labs.map((l) => ({
          userId,
          title: l.title,
          platform: l.platform,
          category: l.category,
          difficulty: l.difficulty,
          status: l.status,
          dateCompleted: l.dateCompleted,
          durationMinutes: l.durationMinutes,
          objectives: l.objectives,
          toolsUsed: l.toolsUsed,
          technologies: l.technologies,
          technicalNotes: l.technicalNotes,
          challenges: l.challenges,
          methodology: l.methodology,
          findings: l.findings,
          lessonsLearned: l.lessonsLearned,
          referencesList: l.referencesList,
          securityFinding: l.securityFinding,
          isTemplate: true,
        })),
      );

      await tx.insert(knowledgeNotes).values(
        starter.notes.map((n) => ({
          userId,
          folderName: n.folderName,
          title: n.title,
          contentType: n.contentType,
          content: n.content,
          summary: n.summary,
          tags: n.tags,
          status: n.status,
          isFavorite: n.isFavorite,
          isArchived: false,
          isTemplate: true,
        })),
      );

      await tx.insert(projects).values(
        starter.projects.map((p) => ({
          userId,
          name: p.name,
          slug: `${slugify(p.name)}-${Math.random().toString(36).slice(2, 6)}`,
          description: p.description,
          category: p.category,
          status: p.status,
          progress: p.progress,
          startDate: p.startDate,
          deadline: p.deadline,
          techStack: p.techStack,
          githubUrl: p.githubUrl,
          liveUrl: p.liveUrl,
          docsUrl: p.docsUrl,
          coverImage: p.coverImage,
          problemStatement: p.problemStatement,
          implementation: p.implementation,
          challenges: p.challenges,
          solutions: p.solutions,
          outcomes: p.outcomes,
          lessonsLearned: p.lessonsLearned,
          isPublic: p.isPublic,
          isTemplate: true,
        })),
      );

      await tx.insert(goals).values(
        starter.goals.map((g) => ({
          userId,
          title: g.title,
          description: g.description,
          horizon: g.horizon,
          targetDate: g.targetDate,
          progress: g.progress,
          milestones: g.milestones,
          status: g.status,
          isTemplate: true,
        })),
      );

      await tx.insert(tasks).values(
        starter.tasks.map((t) => ({
          userId,
          title: t.title,
          notes: t.notes,
          category: t.category,
          priority: t.priority,
          status: t.status,
          dueDate: t.dueDate,
          recurrence: t.recurrence,
          isDailyMission: t.isDailyMission,
          completedAt: t.completedAt,
          isTemplate: true,
        })),
      );

      await tx
        .update(profiles)
        .set({ starterLoaded: true, updatedAt: new Date() })
        .where(eq(profiles.id, userId));
    });

    return NextResponse.json({ loaded: true });
  } catch (error) {
    console.error('Failed to import starter templates:', error);
    return NextResponse.json({ error: 'Unable to load starter templates.' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const authCtx = await requireAuthenticatedProfile(req);
    if (!authCtx) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const userId = authCtx.profile.id;

    await db.transaction(async (tx) => {
      await tx.delete(skills).where(and(eq(skills.userId, userId), eq(skills.isTemplate, true)));
      await tx.delete(learningPaths).where(and(eq(learningPaths.userId, userId), eq(learningPaths.isTemplate, true)));
      await tx.delete(labs).where(and(eq(labs.userId, userId), eq(labs.isTemplate, true)));
      await tx.delete(knowledgeNotes).where(and(eq(knowledgeNotes.userId, userId), eq(knowledgeNotes.isTemplate, true)));
      await tx.delete(projects).where(and(eq(projects.userId, userId), eq(projects.isTemplate, true)));
      await tx.delete(goals).where(and(eq(goals.userId, userId), eq(goals.isTemplate, true)));
      await tx.delete(tasks).where(and(eq(tasks.userId, userId), eq(tasks.isTemplate, true)));
      await tx
        .update(profiles)
        .set({ starterLoaded: false, updatedAt: new Date() })
        .where(eq(profiles.id, userId));
    });

    return NextResponse.json({ cleared: true });
  } catch (error) {
    console.error('Failed to clear starter templates:', error);
    return NextResponse.json({ error: 'Unable to clear starter templates.' }, { status: 500 });
  }
}
