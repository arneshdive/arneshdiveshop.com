import type { DiveSpot, DiveSpotSlug, SpotContent } from './types';
import tulamben from './spots/tulamben';
import amed from './spots/amed';
import nusaPenida from './spots/nusa-penida';
import menjangan from './spots/menjangan';
import gili from './spots/gili';
import komodo from './spots/komodo';
import rajaAmpat from './spots/raja-ampat';
import bunaken from './spots/bunaken';
import lembeh from './spots/lembeh';
import wakatobi from './spots/wakatobi';
import pulauSeribu from './spots/pulau-seribu';
import karimunjawa from './spots/karimunjawa';
import derawan from './spots/derawan';
import alor from './spots/alor';
import bandaNeira from './spots/banda-neira';

export * from './types';

/**
 * Every spot in the directory, in display order (roughly west → east within
 * the regions people search for most). Content is sourced per spot — see each
 * file's `sources` — and phrased as typical conditions, not guarantees.
 */
export const DIVE_SPOTS: DiveSpot[] = [
  tulamben,
  amed,
  nusaPenida,
  menjangan,
  gili,
  komodo,
  alor,
  rajaAmpat,
  bandaNeira,
  bunaken,
  lembeh,
  wakatobi,
  derawan,
  pulauSeribu,
  karimunjawa,
];

const bySlug = new Map<string, DiveSpot>(DIVE_SPOTS.map((spot) => [spot.slug, spot]));

export function getDiveSpot(slug: string): DiveSpot | undefined {
  return bySlug.get(slug);
}

/** Long-form copy exists in id and en; other locales fall back to English. */
export function getSpotContent(spot: DiveSpot, locale: string): SpotContent {
  return locale === 'id' ? spot.content.id : spot.content.en;
}

export function hasNativeSpotContent(locale: string): boolean {
  return locale === 'id' || locale === 'en';
}

export function getNearbySpots(spot: DiveSpot): DiveSpot[] {
  return spot.nearby
    .map((slug: DiveSpotSlug) => bySlug.get(slug))
    .filter((nearby): nearby is DiveSpot => nearby !== undefined);
}
