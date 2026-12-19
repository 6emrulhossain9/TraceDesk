import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from './firebase-admin.ts';
import { db } from '../src/db/index.ts';
import { profiles } from '../src/db/schema.ts';

export async function verifyBearerRequest(req: Request): Promise<DecodedIdToken | null> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return null;
  }
  try {
    return await adminAuth.verifyIdToken(token);
  } catch {
    return null;
  }
}

export async function getOrCreateProfile(decoded: DecodedIdToken) {
  const email = decoded.email ?? '';
  const displayName = typeof decoded.name === 'string' ? decoded.name : email.split('@')[0] || 'Researcher';
  try {
    const existing = await db
      .select()
      .from(profiles)
      .where(eq(profiles.uid, decoded.uid))
      .limit(1);
    if (existing[0]) {
      return existing[0];
    }
    const [inserted] = await db
      .insert(profiles)
      .values({
        uid: decoded.uid,
        email,
        displayName,
      })
      .onConflictDoUpdate({
        target: profiles.uid,
        set: { email },
      })
      .returning();
    return inserted;
  } catch (error) {
    console.error('Database profile sync failed:', error);
    throw new Error('Unable to access your profile right now. Please try again later.', {
      cause: error,
    });
  }
}

export async function requireAuthenticatedProfile(req: Request) {
  const decoded = await verifyBearerRequest(req);
  if (!decoded) {
    return null;
  }
  const profile = await getOrCreateProfile(decoded);
  return { decoded, profile };
}
