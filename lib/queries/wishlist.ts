import { and, desc, eq, inArray, isNull } from 'drizzle-orm';
import { db, products, wishlistItems } from '@/lib/db';
import { formatProductForStorefront } from '@/lib/queries/products';

/** Ids of every product the user has saved, newest first. */
export async function getWishlistProductIds(userId: string): Promise<string[]> {
  const rows = await db
    .select({ productId: wishlistItems.productId })
    .from(wishlistItems)
    .where(eq(wishlistItems.userId, userId))
    .orderBy(desc(wishlistItems.createdAt));
  return rows.map((row) => row.productId);
}

/**
 * The user's saved products, shaped like the storefront grid's cards and in
 * the order they were saved (newest first). Soft-deleted products drop out;
 * deactivated ones stay, so the shopper can see what is no longer sold.
 */
export async function getWishlistProducts(userId: string) {
  const ids = await getWishlistProductIds(userId);
  if (ids.length === 0) return [];

  const rows = await db.query.products.findMany({
    where: and(inArray(products.id, ids), isNull(products.deletedAt)),
    with: { category: true, brand: true, variants: true },
  });

  const position = new Map(ids.map((id, index) => [id, index]));
  return rows
    .sort((a, b) => position.get(a.id)! - position.get(b.id)!)
    .map(formatProductForStorefront);
}

/**
 * Saves a product. Returns false when the product doesn't exist (or was
 * deleted); saving one that is already saved is a no-op that still succeeds.
 */
export async function addToWishlist(userId: string, productId: string): Promise<boolean> {
  const product = await db.query.products.findFirst({
    where: and(eq(products.id, productId), isNull(products.deletedAt)),
    columns: { id: true },
  });
  if (!product) return false;

  await db
    .insert(wishlistItems)
    .values({ userId, productId })
    .onConflictDoNothing({ target: [wishlistItems.userId, wishlistItems.productId] });
  return true;
}

export async function removeFromWishlist(userId: string, productId: string): Promise<void> {
  await db
    .delete(wishlistItems)
    .where(and(eq(wishlistItems.userId, userId), eq(wishlistItems.productId, productId)));
}
