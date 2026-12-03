/**
 * Generic fin foot-pocket and wetsuit size guides. Approximate by design:
 * every brand cuts differently, so the UI always points to the product's own
 * size chart.
 */

// ---------------------------------------------------------------------------
// Feet / fins
// ---------------------------------------------------------------------------

export const MIN_FOOT_CM = 20;
export const MAX_FOOT_CM = 33;

/**
 * EU (Paris point) shoe size from foot length:
 *   EU = 1.5 × (foot length cm + 1.5 cm)
 * One Paris point is 2/3 cm; the 1.5 cm is the usual toe allowance between
 * foot and shoe last. Japan/Mondopoint sizing is the foot length itself.
 */
export const EU_TOE_ALLOWANCE_CM = 1.5;
export const EU_POINTS_PER_CM = 1.5;

export interface FootSize {
  /** Exact, unrounded EU size. */
  euExact: number;
  eu: number;
  /** Foot-pocket sizes are sold in pairs, e.g. 40/41 or 42/43. */
  pocketRange: [number, number];
  /**
   * True when the foot sits on the boundary between two pocket ranges —
   * worth trying both, or going up if wearing neoprene socks.
   */
  between: boolean;
  /** Mondopoint / JP size in cm (foot length rounded to 0.5 cm). */
  mondopoint: number;
}

export function isValidFootLength(cm: number): boolean {
  return Number.isFinite(cm) && cm >= MIN_FOOT_CM && cm <= MAX_FOOT_CM;
}

export function footSize(footCm: number): FootSize {
  const euExact = EU_POINTS_PER_CM * (footCm + EU_TOE_ALLOWANCE_CM);
  const eu = Math.round(euExact);
  const pocketStart = eu % 2 === 0 ? eu : eu - 1;
  // The pair covers exact sizes [start − 0.5, start + 1.5); within 0.2 of
  // either edge (e.g. 41.4 is next to the 42/43 pair) counts as "between".
  const between =
    euExact - (pocketStart - 0.5) < 0.2 || pocketStart + 1.5 - euExact < 0.2;
  return {
    euExact,
    eu,
    pocketRange: [pocketStart, pocketStart + 1],
    between,
    mondopoint: Math.round(footCm * 2) / 2,
  };
}

// ---------------------------------------------------------------------------
// Wetsuits
// ---------------------------------------------------------------------------

export const WETSUIT_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const;
export type WetsuitSize = (typeof WETSUIT_SIZES)[number];

export const BODY_TYPES = ['male', 'female'] as const;
export type BodyType = (typeof BODY_TYPES)[number];

export interface SizeRow {
  size: WetsuitSize;
  heightCm: [number, number];
  weightKg: [number, number];
}

/** Generic chart, averaged from common freediving/snorkeling wetsuit brands. */
export const WETSUIT_CHART: Record<BodyType, SizeRow[]> = {
  male: [
    { size: 'XS', heightCm: [158, 166], weightKg: [50, 58] },
    { size: 'S', heightCm: [164, 171], weightKg: [57, 65] },
    { size: 'M', heightCm: [169, 176], weightKg: [64, 73] },
    { size: 'L', heightCm: [174, 181], weightKg: [72, 82] },
    { size: 'XL', heightCm: [179, 186], weightKg: [81, 92] },
    { size: 'XXL', heightCm: [184, 192], weightKg: [90, 104] },
  ],
  female: [
    { size: 'XS', heightCm: [148, 156], weightKg: [40, 48] },
    { size: 'S', heightCm: [154, 161], weightKg: [47, 55] },
    { size: 'M', heightCm: [159, 166], weightKg: [54, 62] },
    { size: 'L', heightCm: [164, 171], weightKg: [61, 70] },
    { size: 'XL', heightCm: [169, 176], weightKg: [69, 79] },
    { size: 'XXL', heightCm: [174, 182], weightKg: [78, 90] },
  ],
};

export const MIN_HEIGHT_CM = 130;
export const MAX_HEIGHT_CM = 215;
export const MIN_WEIGHT_KG = 30;
export const MAX_WEIGHT_KG = 160;

export function isValidHeight(cm: number): boolean {
  return Number.isFinite(cm) && cm >= MIN_HEIGHT_CM && cm <= MAX_HEIGHT_CM;
}

export function isValidBodyWeightForSize(kg: number): boolean {
  return Number.isFinite(kg) && kg >= MIN_WEIGHT_KG && kg <= MAX_WEIGHT_KG;
}

/** Index of the row whose range centre is nearest `value`. */
function nearestIndex(rows: SizeRow[], value: number, key: 'heightCm' | 'weightKg'): number {
  let best = 0;
  let bestDist = Infinity;
  rows.forEach((row, i) => {
    const [lo, hi] = row[key];
    const dist = Math.abs(value - (lo + hi) / 2);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  });
  return best;
}

export interface WetsuitSizeResult {
  /** Size matched by height alone. */
  byHeight: WetsuitSize;
  /** Size matched by weight alone. */
  byWeight: WetsuitSize;
  /** Smallest and largest of the two; equal when both agree. */
  range: [WetsuitSize, WetsuitSize];
  /** Height or weight falls outside the whole chart. */
  outsideChart: boolean;
}

export function wetsuitSize(body: BodyType, heightCm: number, weightKg: number): WetsuitSizeResult {
  const rows = WETSUIT_CHART[body];
  const h = nearestIndex(rows, heightCm, 'heightCm');
  const w = nearestIndex(rows, weightKg, 'weightKg');
  const first = rows[0]!;
  const last = rows[rows.length - 1]!;
  const outsideChart =
    heightCm < first.heightCm[0] ||
    heightCm > last.heightCm[1] ||
    weightKg < first.weightKg[0] ||
    weightKg > last.weightKg[1];

  return {
    byHeight: rows[h]!.size,
    byWeight: rows[w]!.size,
    range: [rows[Math.min(h, w)]!.size, rows[Math.max(h, w)]!.size],
    outsideChart,
  };
}
