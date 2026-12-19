import { NextResponse } from 'next/server';
import { eq, desc } from 'drizzle-orm';
import { db } from '../../../src/db/index.ts';
import { projects } from '../../../src/db/schema.ts';

/**
 * Public portfolio endpoint: explicitly projects only non-sensitive public fields
 * for records where isPublic === true.
 */
export async function GET() {
  try {
    const rows = await db
      .select({
        id: projects.id,
        name: projects.name,
        slug: projects.slug,
        description: projects.description,
        category: projects.category,
        status: projects.status,
        progress: projects.progress,
        techStack: projects.techStack,
        githubUrl: projects.githubUrl,
        liveUrl: projects.liveUrl,
        docsUrl: projects.docsUrl,
        coverImage: projects.coverImage,
        problemStatement: projects.problemStatement,
        implementation: projects.implementation,
        challenges: projects.challenges,
        solutions: projects.solutions,
        outcomes: projects.outcomes,
        isTemplate: projects.isTemplate,
        updatedAt: projects.updatedAt,
      })
      .from(projects)
      .where(eq(projects.isPublic, true))
      .orderBy(desc(projects.updatedAt))
      .limit(24);

    return NextResponse.json({ projects: rows });
  } catch (error) {
    console.error('Failed to load public portfolio:', error);
    return NextResponse.json({ error: 'Unable to load public portfolio.' }, { status: 500 });
  }
}
