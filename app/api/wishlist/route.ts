import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth/session';
import { addToWishlist, getWishlistProductIds, getWishlistProducts } from '@/lib/queries/wishlist';

// ============================================================================
// GET /api/wishlist - the signed-in user's saved products
//   default:              { signedIn, productIds: string[] }  (cheap; drives the hearts)
//   ?include=products:    { products: StorefrontProduct[] }   (account page; 401 for guests)
//
// The default form answers guests with 200 + signedIn:false rather than 401:
// every product page asks, and a guest isn't an error.
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    const session = await getSession();
    const wantsProducts = request.nextUrl.searchParams.get('include') === 'products';

    if (!session?.userId) {
      return wantsProducts
        ? NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        : NextResponse.json({ signedIn: false, productIds: [] });
    }

    if (wantsProducts) {
      return NextResponse.json({ products: await getWishlistProducts(session.userId) });
    }
    return NextResponse.json({
      signedIn: true,
      productIds: await getWishlistProductIds(session.userId),
    });
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    return NextResponse.json({ error: 'Failed to fetch wishlist' }, { status: 500 });
  }
}

// ============================================================================
// POST /api/wishlist - save a product ({ productId }); idempotent
// ============================================================================

const addSchema = z.object({ productId: z.string().min(1).max(100) });

export async function POST(request: NextRequest) {
  try {
    const session = await getSession();
    if (!session?.userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const parsed = addSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }

    const saved = await addToWishlist(session.userId, parsed.data.productId);
    if (!saved) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    return NextResponse.json({ error: 'Failed to save' }, { status: 500 });
  }
}
