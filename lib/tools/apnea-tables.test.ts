import { describe, expect, it } from 'vitest';
import {
  buildTimerSteps,
  co2Table,
  o2Table,
  tableTotalSeconds,
  timerStateAt,
  validatePb,
} from './apnea-tables';

describe('validatePb', () => {
  it('bounds the personal best', () => {
    expect(validatePb(59)).toBe('too_short');
    expect(validatePb(60)).toBe('ok');
    expect(validatePb(720)).toBe('ok');
    expect(validatePb(721)).toBe('too_long');
    expect(validatePb(NaN)).toBe('too_short');
  });
});

describe('co2Table', () => {
  it('holds 50% of PB (rounded down to 5 s) with rest 2:00 → 0:15', () => {
    const t = co2Table(180);
    expect(t).toHaveLength(8);
    expect(t.map((r) => r.hold)).toEqual(Array(8).fill(90));
    expect(t.map((r) => r.rest)).toEqual([120, 105, 90, 75, 60, 45, 30, 15]);
  });

  it('rounds the hold down', () => {
    expect(co2Table(155)[0]!.hold).toBe(75); // 77.5 → 75
  });
});

describe('o2Table', () => {
  it('rests 2:00 and climbs by 15 s to 80% of PB', () => {
    const t = o2Table(300); // 80% = 240, start 240 − 7×15 = 135 (≥ 40% = 120)
    expect(t.map((r) => r.rest)).toEqual(Array(8).fill(120));
    expect(t.map((r) => r.hold)).toEqual([135, 150, 165, 180, 195, 210, 225, 240]);
  });

  it('spreads holds from 40% to 80% when 15 s steps would start too low', () => {
    const t = o2Table(120); // 80% = 96 → 95, 40% = 48 → 45
    const holds = t.map((r) => r.hold);
    expect(holds[0]).toBe(45);
    expect(holds[7]).toBe(95);
    for (let i = 1; i < holds.length; i++) expect(holds[i]!).toBeGreaterThanOrEqual(holds[i - 1]!);
    holds.forEach((h) => expect(h % 5).toBe(0));
  });

  it('never exceeds 80% of PB and never holds for 0 s', () => {
    for (let pb = 60; pb <= 720; pb += 7) {
      const holds = o2Table(pb).map((r) => r.hold);
      expect(Math.max(...holds)).toBeLessThanOrEqual(pb * 0.8);
      expect(Math.min(...holds)).toBeGreaterThan(0);
    }
  });
});

describe('timer', () => {
  const table = co2Table(120); // holds 60
  const steps = buildTimerSteps(table);

  it('alternates breathe and hold, 2 steps per round', () => {
    expect(steps).toHaveLength(16);
    expect(steps[0]).toMatchObject({ round: 1, phase: 'breathe', duration: 120, startsAt: 0 });
    expect(steps[1]).toMatchObject({ round: 1, phase: 'hold', duration: 60, startsAt: 120 });
    expect(steps[2]).toMatchObject({ round: 2, phase: 'breathe', duration: 105, startsAt: 180 });
  });

  it('reports the step and time left at a moment', () => {
    expect(timerStateAt(steps, 0)).toMatchObject({ stepIndex: 0, remaining: 120, done: false });
    expect(timerStateAt(steps, 130)).toMatchObject({ stepIndex: 1, remaining: 50 });
    expect(timerStateAt(steps, 180).stepIndex).toBe(2);
  });

  it('is done after the total time', () => {
    const total = tableTotalSeconds(table);
    const last = steps[steps.length - 1]!;
    expect(total).toBe(last.startsAt + last.duration);
    expect(timerStateAt(steps, total)).toMatchObject({ done: true, step: null });
  });
});
