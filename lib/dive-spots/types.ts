/**
 * Dive-spot directory data model.
 *
 * Arnesh Dive is an online-only gear shop: it does not run trips or operate
 * tours. Spot content is general, sourced travel information that points
 * readers to local operators for current conditions — never write copy that
 * implies Arnesh Dive takes people diving.
 */

export const DIVE_SPOT_SLUGS = [
  'tulamben',
  'amed',
  'nusa-penida',
  'menjangan',
  'gili',
  'komodo',
  'raja-ampat',
  'bunaken',
  'lembeh',
  'wakatobi',
  'pulau-seribu',
  'karimunjawa',
  'derawan',
  'alor',
  'banda-neira',
] as const;

export type DiveSpotSlug = (typeof DIVE_SPOT_SLUGS)[number];

export const ACTIVITIES = ['freediving', 'scuba', 'snorkeling'] as const;
export type Activity = (typeof ACTIVITIES)[number];

/** Experience level the spot suits; a spot may suit several. */
export const LEVELS = ['pemula', 'menengah', 'mahir'] as const;
export type Level = (typeof LEVELS)[number];

export const CURRENT_STRENGTHS = ['ringan', 'sedang', 'kuat', 'bervariasi'] as const;
export type CurrentStrength = (typeof CURRENT_STRENGTHS)[number];

export const REGIONS = [
  'bali',
  'nusa-tenggara',
  'sulawesi',
  'maluku-papua',
  'jawa',
  'kalimantan',
] as const;
export type Region = (typeof REGIONS)[number];

/** Canonical storefront category slugs (`/produk?category=…`). */
export const SHOP_CATEGORIES = [
  'fins',
  'masker',
  'snorkel',
  'wetsuit',
  'aksesoris',
  'bcd',
  'regulator',
] as const;
export type ShopCategory = (typeof SHOP_CATEGORIES)[number];

export interface NumberRange {
  min: number;
  max: number;
}

export interface SpotSource {
  title: string;
  publisher: string;
  url: string;
}

/** Long-form copy for one language. Every string is plain text (no markdown). */
export interface SpotContent {
  /** 1–2 sentences; used on cards and as the meta description (≤ 160 chars). */
  summary: string;
  /** Opening paragraphs. */
  intro: string[];
  /** Marine life and famous sites, one bullet each. */
  highlights: string[];
  /** Typical season/conditions, phrased as typical + "confirm with local operators". */
  conditions: string[];
  /** General access info (airports, harbours, crossings) — no operator names. */
  gettingThere: string[];
  /** Why each piece of gear matters here; ties into the gear links. */
  gearNotes: string[];
  /** Safety notes, one bullet each. */
  safety: string[];
}

export interface DiveSpot {
  slug: DiveSpotSlug;
  name: string;
  /** Province name as used in Indonesian (e.g. "Bali", "Nusa Tenggara Timur"). */
  province: string;
  region: Region;
  coordinates: { lat: number; lng: number };
  activities: Activity[];
  levels: Level[];
  /** Months (1–12) typically considered best. */
  bestMonths: number[];
  /** Typical water temperature, °C. */
  waterTempC: NumberRange;
  /** Typical visibility, metres; null when no reputable source gives a range. */
  visibilityM: NumberRange | null;
  current: CurrentStrength;
  gear: {
    categories: ShopCategory[];
    /** Suggested wetsuit thickness range, mm. */
    wetsuitMm: NumberRange;
  };
  /** Local image under /public (no remote hosts). Illustrative, not of the spot itself. */
  image: string;
  nearby: DiveSpotSlug[];
  sources: SpotSource[];
  content: {
    id: SpotContent;
    en: SpotContent;
  };
}
