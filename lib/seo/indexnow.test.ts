import { afterEach, describe, expect, it, vi } from 'vitest';
import { INDEXNOW_KEY, submitToIndexNow } from './indexnow';
import { siteConfig } from '@/config/site';
import { readFileSync } from 'node:fs';
import path from 'node:path';

afterEach(() => vi.unstubAllGlobals());

describe('submitToIndexNow', () => {
  it('serves the key file the protocol verifies', () => {
    const file = readFileSync(path.join(process.cwd(), 'public', `${INDEXNOW_KEY}.txt`), 'utf8');
    expect(file.trim()).toBe(INDEXNOW_KEY);
  });

  it('dedupes, drops foreign hosts, and posts key + keyLocation', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    const a = `${siteConfig.url}/blog/a`;
    const result = await submitToIndexNow([a, a, 'https://evil.example/x']);
    expect(result).toEqual({ submitted: 1, status: 200 });
    const body = JSON.parse(fetchMock.mock.calls[0]![1].body);
    expect(body.urlList).toEqual([a]);
    expect(body.key).toBe(INDEXNOW_KEY);
    expect(body.keyLocation).toBe(`${siteConfig.url}/${INDEXNOW_KEY}.txt`);
  });

  it('skips the request when nothing changed', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    expect(await submitToIndexNow([])).toEqual({ submitted: 0, status: null });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('throws on rejection so the cron reports failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('bad key', { status: 403 })));
    await expect(submitToIndexNow([`${siteConfig.url}/`])).rejects.toThrow(/403/);
  });
});
