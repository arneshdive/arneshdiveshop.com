import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ACTIVITIES,
  CURRENT_STRENGTHS,
  DIVE_SPOTS,
  DIVE_SPOT_SLUGS,
  LEVELS,
  REGIONS,
  SHOP_CATEGORIES,
  getDiveSpot,
  getSpotContent,
  type SpotContent,
} from './data';
import { DIVE_SPOT_PATHS } from './paths';

// Other content already links to exactly these slugs — renaming one breaks links.
const EXPECTED_SLUGS = [
  'tulamben', 'amed', 'nusa-penida', 'menjangan', 'gili', 'komodo', 'raja-ampat', 'bunaken',
  'lembeh', 'wakatobi', 'pulau-seribu', 'karimunjawa', 'derawan', 'alor', 'banda-neira',
];

const CONTENT_LIST_FIELDS = ['intro', 'highlights', 'conditions', 'gettingThere', 'gearNotes', 'safety'] as const;

function wordCount(content: SpotContent): number {
  const text = [content.summary, ...CONTENT_LIST_FIELDS.flatMap((field) => content[field])].join(' ');
  return text.split(/\s+/).filter(Boolean).length;
}

describe('dive spot data', () => {
  it('has exactly the 15 expected slugs, once each', () => {
    expect([...DIVE_SPOT_SLUGS].sort()).toEqual([...EXPECTED_SLUGS].sort());
    expect(DIVE_SPOTS.map((spot) => spot.slug).sort()).toEqual([...EXPECTED_SLUGS].sort());
    expect(new Set(DIVE_SPOTS.map((spot) => spot.slug)).size).toBe(15);
  });

  it('exports the index path plus one path per spot', () => {
    expect(DIVE_SPOT_PATHS).toHaveLength(16);
    expect(DIVE_SPOT_PATHS[0]).toBe('/spot-diving');
    for (const slug of EXPECTED_SLUGS) {
      expect(DIVE_SPOT_PATHS).toContain(`/spot-diving/${slug}`);
    }
  });

  describe.each(DIVE_SPOTS.map((spot) => [spot.slug, spot] as const))('%s', (_slug, spot) => {
    it('has the required descriptive fields', () => {
      expect(spot.name.trim()).not.toBe('');
      expect(spot.province.trim()).not.toBe('');
      expect(REGIONS).toContain(spot.region);
      expect(CURRENT_STRENGTHS).toContain(spot.current);
    });

    it('has coordinates inside Indonesia', () => {
      expect(spot.coordinates.lat).toBeGreaterThan(-11.5);
      expect(spot.coordinates.lat).toBeLessThan(6.5);
      expect(spot.coordinates.lng).toBeGreaterThan(94);
      expect(spot.coordinates.lng).toBeLessThan(141.5);
    });

    it('has valid, unique activities and levels', () => {
      expect(spot.activities.length).toBeGreaterThan(0);
      expect(new Set(spot.activities).size).toBe(spot.activities.length);
      for (const activity of spot.activities) expect(ACTIVITIES).toContain(activity);
      expect(spot.levels.length).toBeGreaterThan(0);
      expect(new Set(spot.levels).size).toBe(spot.levels.length);
      for (const level of spot.levels) expect(LEVELS).toContain(level);
    });

    it('has valid best-season months', () => {
      expect(spot.bestMonths.length).toBeGreaterThan(0);
      expect(new Set(spot.bestMonths).size).toBe(spot.bestMonths.length);
      for (const month of spot.bestMonths) {
        expect(Number.isInteger(month)).toBe(true);
        expect(month).toBeGreaterThanOrEqual(1);
        expect(month).toBeLessThanOrEqual(12);
      }
    });

    it('has plausible temperature, visibility and wetsuit ranges', () => {
      const { waterTempC, visibilityM, gear } = spot;
      expect(waterTempC.min).toBeLessThanOrEqual(waterTempC.max);
      expect(waterTempC.min).toBeGreaterThanOrEqual(10);
      expect(waterTempC.max).toBeLessThanOrEqual(33);
      if (visibilityM) {
        expect(visibilityM.min).toBeLessThanOrEqual(visibilityM.max);
        expect(visibilityM.min).toBeGreaterThan(0);
        expect(visibilityM.max).toBeLessThanOrEqual(60);
      }
      expect(gear.wetsuitMm.min).toBeLessThanOrEqual(gear.wetsuitMm.max);
      expect(gear.wetsuitMm.min).toBeGreaterThanOrEqual(0);
      expect(gear.wetsuitMm.max).toBeLessThanOrEqual(7);
    });

    it('maps gear to real shop categories', () => {
      expect(spot.gear.categories.length).toBeGreaterThan(0);
      for (const category of spot.gear.categories) expect(SHOP_CATEGORIES).toContain(category);
      expect(spot.gear.categories).toContain('masker');
    });

    it('uses a local image that exists in /public', () => {
      expect(spot.image.startsWith('/')).toBe(true);
      expect(existsSync(path.join(process.cwd(), 'public', spot.image))).toBe(true);
    });

    it('links to nearby spots that exist', () => {
      expect(spot.nearby.length).toBeGreaterThan(0);
      for (const slug of spot.nearby) {
        expect(slug).not.toBe(spot.slug);
        expect(getDiveSpot(slug)).toBeDefined();
      }
    });

    it('cites 2–4 sources with https URLs', () => {
      expect(spot.sources.length).toBeGreaterThanOrEqual(2);
      expect(spot.sources.length).toBeLessThanOrEqual(4);
      for (const source of spot.sources) {
        expect(source.title.trim()).not.toBe('');
        expect(source.publisher.trim()).not.toBe('');
        expect(source.url).toMatch(/^https:\/\/\S+$/);
      }
      expect(new Set(spot.sources.map((s) => s.url)).size).toBe(spot.sources.length);
    });

    it.each(['id', 'en'] as const)('has complete %s content', (locale) => {
      const content = spot.content[locale];
      expect(content.summary.trim()).not.toBe('');
      expect(content.summary.length).toBeLessThanOrEqual(160);
      for (const field of CONTENT_LIST_FIELDS) {
        expect(content[field].length, field).toBeGreaterThan(0);
        for (const item of content[field]) expect(item.trim(), field).not.toBe('');
      }
      const words = wordCount(content);
      expect(words).toBeGreaterThanOrEqual(350);
      expect(words).toBeLessThanOrEqual(850);
    });

    it('never presents Arnesh Dive as a trip operator', () => {
      for (const locale of ['id', 'en'] as const) {
        const text = JSON.stringify(spot.content[locale]);
        expect(text).not.toMatch(/arnesh/i);
      }
    });
  });

  it('falls back to English content for locales without native copy', () => {
    const spot = getDiveSpot('tulamben');
    if (!spot) throw new Error('tulamben missing');
    expect(getSpotContent(spot, 'id')).toBe(spot.content.id);
    expect(getSpotContent(spot, 'en')).toBe(spot.content.en);
    expect(getSpotContent(spot, 'ja')).toBe(spot.content.en);
    expect(getSpotContent(spot, 'fr')).toBe(spot.content.en);
  });
});
