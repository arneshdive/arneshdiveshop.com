// lib/auth/seamless-signup.ts

import { db, users, customers } from '@/lib/db';
import { eq } from 'drizzle-orm';
import { createSession, setSessionCookie } from '@/lib/auth/session';
import { hash } from 'bcryptjs';
import { randomBytes } from 'crypto';

interface CheckoutSessionForSignup {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  userId?: string | null;
}

/**
 * Thrown when a not-signed-in checkout uses an email that already belongs to
 * an account. The shopper must prove they own it (email OTP) first - we must
 * never sign someone into an existing account just because they typed its
 * email address.
 */
export class LoginRequiredError extends Error {
  constructor() {
    super('LOGIN_REQUIRED');
    this.name = 'LoginRequiredError';
  }
}

/**
 * Resolve the customer for a checkout:
 * - signed in: that user's customer record (created if they don't have one yet)
 * - not signed in, new email: create the account + customer and sign in
 * - not signed in, existing email: LoginRequiredError (see above)
 */
export async function createAccountFromCheckout(
  checkoutSession: CheckoutSessionForSignup
): Promise<{ userId: string; customerId: string; isNewUser: boolean }> {
  const { phone, fullName, userId: existingUserId } = checkoutSession;
  const email = checkoutSession.email.trim().toLowerCase();

  const nameParts = fullName.trim().split(/\s+/);
  const firstName = nameParts[0] ?? '';
  const lastName = nameParts.slice(1).join(' ');

  if (existingUserId) {
    const customer = await db.query.customers.findFirst({
      where: eq(customers.userId, existingUserId),
    });
    if (customer) {
      return { userId: existingUserId, customerId: customer.id, isNewUser: false };
    }

    // Signed-in user who has never ordered or saved an address (e.g. signed
    // up via OTP). Previously this fell through to the "new user" path and
    // crashed on the duplicate email, blocking their checkout.
    const user = await db.query.users.findFirst({ where: eq(users.id, existingUserId) });
    if (!user) throw new Error('Signed-in user not found');
    // customers.email is unique: adopt an unlinked row with this email
    // instead of inserting a second one (which would 500 the payment).
    const byEmail = await db.query.customers.findFirst({ where: eq(customers.email, user.email) });
    if (byEmail) {
      if (byEmail.userId && byEmail.userId !== user.id) {
        throw new Error(`Customer email ${user.email} is linked to another user`);
      }
      await db.update(customers)
        .set({ userId: user.id, updatedAt: new Date() })
        .where(eq(customers.id, byEmail.id));
      return { userId: user.id, customerId: byEmail.id, isNewUser: false };
    }
    const [customer2] = await db.insert(customers).values({
      userId: user.id,
      email: user.email,
      phone,
      firstName,
      lastName,
    }).returning();
    if (!customer2) throw new Error('Failed to create customer');
    return { userId: user.id, customerId: customer2.id, isNewUser: false };
  }

  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, email),
  });
  if (existingUser) {
    throw new LoginRequiredError();
  }

  // Create new user with random password
  // They can reset password later or use magic link
  const randomPassword = randomBytes(32).toString('hex');
  const hashedPassword = await hash(randomPassword, 12);

  // Create user
  const [newUser] = await db.insert(users).values({
    email,
    name: fullName,
    password: hashedPassword,
    role: 'customer',
    emailVerified: new Date(), // Auto-verify from checkout
    lastLoginAt: new Date(), // Signed in straight away below
  }).returning();

  if (!newUser) {
    throw new Error('Failed to create user');
  }

  // Create customer - or adopt an orphaned customer row with this email
  // (customers.email is unique, so inserting would fail).
  const orphan = await db.query.customers.findFirst({ where: eq(customers.email, email) });
  const [newCustomer] = orphan && !orphan.userId
    ? await db.update(customers)
        .set({ userId: newUser.id, updatedAt: new Date() })
        .where(eq(customers.id, orphan.id))
        .returning()
    : await db.insert(customers).values({
        userId: newUser.id,
        email,
        phone,
        firstName,
        lastName,
      }).returning();

  if (!newCustomer) {
    throw new Error('Failed to create customer');
  }

  // Create session and set cookie (auto-login)
  const token = await createSession({
    userId: newUser.id,
    role: newUser.role,
  });
  await setSessionCookie(token);

  return { userId: newUser.id, customerId: newCustomer.id, isNewUser: true };
}
