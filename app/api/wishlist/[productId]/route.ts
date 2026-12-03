import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth/session';
import { removeFromWishlist } from '@/lib/queries/wishlist';

// ============================================================================
// DELETE /api/wishlist/[productId] - unsave a product; idempotent
// ============================================================================

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productId } = await params;
    await removeFromWishlist(session.userId, productId);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    return NextResponse.json({ error: 'Failed to remove' }, { status: 500 });
  }
}
