import { NextResponse, type NextRequest } from 'next/server';
import { and, eq, gt, isNull, lte, or } from 'drizzle-orm';
import { blogPosts, db, products } from '@/lib/db';
import { getPathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { siteConfig } from '@/config/site';
import { submitToIndexNow } from '@/lib/seo/indexnow';
import { invalidateStorefrontBlog } from '@/lib/cache/storefront';

export const dynamic = 'force-dynamic';

// Runs daily at 01:05 UTC = 08:05 WIB (vercel.json), just after scheduled
// posts go live at 08:00 WIB. The window overlaps a little so a late or retried
// run doesn't miss anything; resubmitting a URL is harmless.
const WINDOW_MS = 26 * 60 * 60 * 1000;

function allLocales(href: string) {
  return routing.locales.map((locale) => `${siteConfig.url}${getPathname({ href, locale })}`);
}

/**
 * Publishes the day's scheduled blog posts (refreshes the blog cache) and
 * submits URLs that went live or changed in the last day to IndexNow.
 * Blog posts are scheduled ahead with a future `publishedAt`, so "went live"
 * means publishedAt fell inside the window — no deploy or edit happens then.
 */
export async function GET(request: NextRequest) {
  // Vercel Cron sends `Authorization: Bearer $CRON_SECRET` when it's set.
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();
  const since = new Date(now.getTime() - WINDOW_MS);

  const posts = await db
    .select({ slug: blogPosts.slug })
    .from(blogPosts)
    .where(
      and(
        eq(blogPosts.isPublished, true),
        or(isNull(blogPosts.publishedAt), lte(blogPosts.publishedAt, now)),
        or(gt(blogPosts.publishedAt, since), gt(blogPosts.updatedAt, since)),
      ),
    );

  const changedProducts = await db
    .select({ slug: products.slug })
    .from(products)
    .where(and(eq(products.isActive, true), isNull(products.deletedAt), gt(products.updatedAt, since)));

  const urls = [
    ...posts.flatMap((p) => allLocales(`/blog/${p.slug}`)),
    ...changedProducts.flatMap((p) => allLocales(`/produk/${p.slug}`)),
  ];
  if (posts.length > 0) {
    // Re-render the blog before telling search engines about the new URLs.
    invalidateStorefrontBlog();
    urls.push(...allLocales('/blog'));
  }

  try {
    const result = await submitToIndexNow(urls);
    return NextResponse.json({ posts: posts.length, products: changedProducts.length, ...result });
  } catch (error) {
    console.error('[cron/indexnow]', error);
    return NextResponse.json({ error: 'IndexNow submission failed' }, { status: 502 });
  }
}
