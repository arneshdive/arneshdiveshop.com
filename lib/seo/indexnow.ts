import { siteConfig } from '@/config/site';

/**
 * IndexNow: tells Bing, Yandex, Seznam, Naver (and through Bing, DuckDuckGo,
 * Yahoo, Ecosia and ChatGPT search) that a URL is new or changed, so it gets
 * crawled within hours instead of whenever the sitemap is next read. Google
 * doesn't take part; it keeps using the sitemap.
 *
 * The key is public by design: search engines verify ownership by fetching
 * /<key>.txt from the site (public/<key>.txt), so it needs no env var.
 */
export const INDEXNOW_KEY = 'b7bc1c191135b274bccce9d8133502ce';

const ENDPOINT = 'https://api.indexnow.org/indexnow';
// Protocol limit per request.
const MAX_URLS = 10_000;

export async function submitToIndexNow(urls: string[]): Promise<{ submitted: number; status: number | null }> {
  const host = new URL(siteConfig.url).host;
  const urlList = [...new Set(urls)].filter((u) => new URL(u).host === host).slice(0, MAX_URLS);
  if (urlList.length === 0) return { submitted: 0, status: null };

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host,
      key: INDEXNOW_KEY,
      keyLocation: `${siteConfig.url}/${INDEXNOW_KEY}.txt`,
      urlList,
    }),
    cache: 'no-store',
  });
  // 200 = accepted, 202 = accepted while the key is still being verified.
  if (res.status !== 200 && res.status !== 202) {
    throw new Error(`IndexNow rejected ${urlList.length} URLs: ${res.status} ${(await res.text().catch(() => '')).slice(0, 200)}`);
  }
  return { submitted: urlList.length, status: res.status };
}
