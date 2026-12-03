import { eq } from 'drizzle-orm';
import { db, users } from '@/lib/db';

/**
 * Stamp `users.lastLoginAt` when a session is minted, for the admin user
 * drawer. Best-effort: a failed write must never fail the sign-in itself.
 */
export async function recordLogin(userId: string): Promise<void> {
  try {
    await db.update(users).set({ lastLoginAt: new Date() }).where(eq(users.id, userId));
  } catch (error) {
    console.error('Failed to record last login:', userId, error);
  }
}
