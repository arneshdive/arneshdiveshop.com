import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { getUserProfile, updateUserProfile } from '@/lib/queries/profile';
import { toE164 } from '@/lib/phone';

// ============================================================================
// GET /api/account/profile - Get user profile
// ============================================================================

export async function GET() {
  try {
    const session = await getSession();

    if (!session?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const profile = await getUserProfile(session.userId);

    if (!profile) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ profile });
  } catch (error) {
    console.error('Error fetching profile:', error);
    return NextResponse.json(
      { error: 'Failed to fetch profile' },
      { status: 500 }
    );
  }
}

// ============================================================================
// PUT /api/account/profile - Update user profile
// ============================================================================

export async function PUT(request: NextRequest) {
  try {
    const session = await getSession();

    if (!session?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Empty/missing = leave unchanged; otherwise it must be valid. Stored as E.164.
    let phone: string | undefined;
    if (typeof body.phone === 'string' && body.phone.trim()) {
      const normalized = toE164(body.phone);
      if (!normalized) {
        return NextResponse.json({ error: 'Nomor telepon tidak valid' }, { status: 400 });
      }
      phone = normalized;
    }

    const profile = await updateUserProfile(session.userId, {
      firstName: body.firstName,
      lastName: body.lastName,
      phone,
    });

    if (!profile) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ profile });
  } catch (error) {
    console.error('Error updating profile:', error);
    return NextResponse.json(
      { error: 'Failed to update profile' },
      { status: 500 }
    );
  }
}
