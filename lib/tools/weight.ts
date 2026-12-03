/**
 * Freediving / snorkeling starting-weight estimate.
 *
 * Rule of thumb (the one most freediving instructors start from, for a
 * diver who wants to be neutral at ~10 m in sea water):
 *
 *   ~1 kg of lead per mm of wetsuit, for an average (~70 kg) adult
 *
 * Adjustments, all deliberately on the light side:
 *   - body size:  × (body weight / 70), clamped to 0.8–1.3 — a bigger body
 *                 wears more neoprene, but body fat (unknown to us) dominates,
 *                 so the effect is capped.
 *   - fresh water: − 2.5% of body weight — fresh water (≈1.000 kg/L) is about
 *                 2.5% less dense than sea water (≈1.025 kg/L), so the same
 *                 body + suit floats that much less.
 *   - snorkeling: × 0.5 — a snorkeler should stay positive at the surface and
 *                 only needs enough lead to make duck-dives easier.
 *   - no wetsuit in the sea: up to 1 kg (lean bodies may need a little).
 *
 * The result is a range [high − 1 kg, high], rounded *down* to 0.5 kg: start
 * at the low end and add lead in small steps during a buoyancy check. Being
 * under-weighted is an inconvenience; being over-weighted makes the ascent
 * harder, which is exactly when a freediver is most at risk.
 */

export const SUIT_THICKNESSES = [0, 1.5, 2, 3, 5, 7] as const;
export type SuitThickness = (typeof SUIT_THICKNESSES)[number];

export const WATER_TYPES = ['sea', 'fresh'] as const;
export type WaterType = (typeof WATER_TYPES)[number];

export const DISCIPLINES = ['depth', 'pool', 'spearfishing', 'snorkeling'] as const;
export type Discipline = (typeof DISCIPLINES)[number];

export const MIN_BODY_KG = 35;
export const MAX_BODY_KG = 160;

export const KG_PER_MM = 1;
export const REFERENCE_BODY_KG = 70;
export const SIZE_FACTOR_MIN = 0.8;
export const SIZE_FACTOR_MAX = 1.3;
export const FRESH_WATER_DENSITY_DIFF = 0.025;
export const RANGE_WIDTH_KG = 1;

const DISCIPLINE_FACTOR: Record<Discipline, number> = {
  depth: 1,
  pool: 1,
  spearfishing: 1,
  snorkeling: 0.5,
};

export interface WeightInput {
  bodyKg: number;
  suitMm: SuitThickness;
  water: WaterType;
  discipline: Discipline;
}

export interface WeightEstimate {
  lowKg: number;
  highKg: number;
  /** The unrounded centre value, for showing the working. */
  rawKg: number;
  sizeFactor: number;
  freshWaterAdjustmentKg: number;
}

const floorToHalf = (kg: number) => Math.floor(kg * 2) / 2;
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

export function isValidBodyWeight(kg: number): boolean {
  return Number.isFinite(kg) && kg >= MIN_BODY_KG && kg <= MAX_BODY_KG;
}

export function estimateWeight({ bodyKg, suitMm, water, discipline }: WeightInput): WeightEstimate {
  const sizeFactor = clamp(bodyKg / REFERENCE_BODY_KG, SIZE_FACTOR_MIN, SIZE_FACTOR_MAX);
  const freshWaterAdjustmentKg = water === 'fresh' ? bodyKg * FRESH_WATER_DENSITY_DIFF : 0;

  let raw = suitMm * KG_PER_MM * sizeFactor * DISCIPLINE_FACTOR[discipline] - freshWaterAdjustmentKg;
  if (suitMm === 0 && water === 'sea' && discipline !== 'snorkeling') raw = Math.max(raw, 1);
  raw = Math.max(0, raw);

  const highKg = floorToHalf(raw);
  const lowKg = discipline === 'snorkeling' ? 0 : Math.max(0, floorToHalf(highKg - RANGE_WIDTH_KG));

  return { lowKg, highKg, rawKg: raw, sizeFactor, freshWaterAdjustmentKg };
}
