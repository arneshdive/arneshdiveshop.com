/**
 * Static (dry) apnea training tables, the classic 8-round CO2 and O2 tables
 * taught in most beginner freediving courses.
 *
 * CO2 table — trains tolerance to rising CO2 by shortening the recovery:
 *   hold  = 50% of personal best (PB), rounded down to 5 s, same every round
 *   rest  = 2:00 in round 1, 15 s shorter every round → 2:00 … 0:15
 *
 * O2 table — trains tolerance to low O2 by lengthening the hold:
 *   rest  = 2:00 every round
 *   hold  = ends at 80% of PB (rounded down to 5 s), each earlier round 15 s
 *           shorter. For short PBs that would start below 40% of PB (or
 *           below zero), the holds are instead spread evenly from 40% to 80%
 *           of PB, rounded to 5 s.
 *
 * Every value is in whole seconds. Rounding is always toward the easier side
 * (shorter hold) because the cost of a too-hard table is a blackout.
 */

export const TABLE_ROUNDS = 8;
export const MIN_PB_SECONDS = 60;
export const MAX_PB_SECONDS = 12 * 60;

export const CO2_HOLD_RATIO = 0.5;
export const CO2_REST_START = 120;
export const CO2_REST_STEP = 15;

export const O2_REST = 120;
export const O2_MAX_HOLD_RATIO = 0.8;
export const O2_MIN_HOLD_RATIO = 0.4;
export const O2_HOLD_STEP = 15;

export interface TableRound {
  round: number;
  /** Breathing/recovery before the hold, seconds. */
  rest: number;
  /** Breath-hold, seconds. */
  hold: number;
}

export type PbValidation = 'ok' | 'too_short' | 'too_long';

export function validatePb(pbSeconds: number): PbValidation {
  if (!Number.isFinite(pbSeconds) || pbSeconds < MIN_PB_SECONDS) return 'too_short';
  if (pbSeconds > MAX_PB_SECONDS) return 'too_long';
  return 'ok';
}

const floorTo5 = (s: number) => Math.floor(s / 5) * 5;
const roundTo5 = (s: number) => Math.round(s / 5) * 5;

export function co2Table(pbSeconds: number): TableRound[] {
  const hold = floorTo5(pbSeconds * CO2_HOLD_RATIO);
  return Array.from({ length: TABLE_ROUNDS }, (_, i) => ({
    round: i + 1,
    rest: CO2_REST_START - i * CO2_REST_STEP,
    hold,
  }));
}

export function o2Table(pbSeconds: number): TableRound[] {
  const maxHold = floorTo5(pbSeconds * O2_MAX_HOLD_RATIO);
  const minHold = pbSeconds * O2_MIN_HOLD_RATIO;
  const steppedStart = maxHold - (TABLE_ROUNDS - 1) * O2_HOLD_STEP;

  const holds =
    steppedStart >= minHold
      ? Array.from({ length: TABLE_ROUNDS }, (_, i) => steppedStart + i * O2_HOLD_STEP)
      : Array.from({ length: TABLE_ROUNDS }, (_, i) => {
          const start = floorTo5(minHold);
          if (i === TABLE_ROUNDS - 1) return maxHold;
          return Math.min(maxHold, roundTo5(start + (i * (maxHold - start)) / (TABLE_ROUNDS - 1)));
        });

  return holds.map((hold, i) => ({ round: i + 1, rest: O2_REST, hold }));
}

export function tableTotalSeconds(table: TableRound[]): number {
  return table.reduce((sum, r) => sum + r.rest + r.hold, 0);
}

// ---------------------------------------------------------------------------
// Interval timer model (pure, so the component only has to tick a clock)
// ---------------------------------------------------------------------------

export type TimerPhase = 'breathe' | 'hold';

export interface TimerStep {
  round: number;
  phase: TimerPhase;
  duration: number;
  /** Seconds from the start of the session at which this step begins. */
  startsAt: number;
}

/** Each round is "breathe" (the rest) followed by "hold". */
export function buildTimerSteps(table: TableRound[]): TimerStep[] {
  const steps: TimerStep[] = [];
  let t = 0;
  for (const r of table) {
    steps.push({ round: r.round, phase: 'breathe', duration: r.rest, startsAt: t });
    t += r.rest;
    steps.push({ round: r.round, phase: 'hold', duration: r.hold, startsAt: t });
    t += r.hold;
  }
  return steps;
}

export interface TimerState {
  done: boolean;
  stepIndex: number;
  step: TimerStep | null;
  /** Seconds left in the current step (fractional). */
  remaining: number;
}

export function timerStateAt(steps: TimerStep[], elapsedSeconds: number): TimerState {
  const elapsed = Math.max(0, elapsedSeconds);
  for (const [i, step] of steps.entries()) {
    if (elapsed < step.startsAt + step.duration) {
      return { done: false, stepIndex: i, step, remaining: step.startsAt + step.duration - elapsed };
    }
  }
  return { done: true, stepIndex: steps.length, step: null, remaining: 0 };
}
