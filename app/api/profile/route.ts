import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '../../../src/db/index.ts';
import { profiles } from '../../../src/db/schema.ts';
import { requireAuthenticatedProfile } from '../../../lib/auth-server.ts';
import { profilePatchSchema } from '../../../lib/validation.ts';

export async function PATCH(req: Request) {
  try {
    const authCtx = await requireAuthenticatedProfile(req);
    if (!authCtx) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const body = await req.json();
    const parsed = profilePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid profile update.', details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const [updated] = await db
      .update(profiles)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(profiles.id, authCtx.profile.id))
      .returning();

    return NextResponse.json({ profile: updated });
  } catch (error) {
    console.error('Failed to update profile:', error);
    return NextResponse.json({ error: 'Failed to update profile.' }, { status: 500 });
  }
}
