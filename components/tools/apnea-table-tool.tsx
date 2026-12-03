'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Icon } from '@iconify/react';
import { AnimatedButton } from '@/components/ui/animated-button';
import { cn } from '@/lib/utils/cn';
import {
  buildTimerSteps,
  co2Table,
  o2Table,
  tableTotalSeconds,
  timerStateAt,
  validatePb,
  type TableRound,
} from '@/lib/tools/apnea-tables';
import { formatDuration, parseDuration } from '@/lib/tools/time';
import { FieldLabel, inputClass } from './fields';

type TableKind = 'co2' | 'o2';

export function ApneaTableTool() {
  const t = useTranslations('tools.co2o2.ui');
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pb, setPb] = useState<number | null>(null);
  const [kind, setKind] = useState<TableKind>('co2');

  const table = useMemo(() => (pb === null ? null : kind === 'co2' ? co2Table(pb) : o2Table(pb)), [pb, kind]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const seconds = parseDuration(input);
    if (seconds === null) {
      setError(t('errors.invalid'));
      return;
    }
    const validity = validatePb(seconds);
    if (validity !== 'ok') {
      setError(t(validity === 'too_short' ? 'errors.tooShort' : 'errors.tooLong'));
      return;
    }
    setError(null);
    setPb(seconds);
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} noValidate className="rounded-xl bg-neutral-50 p-5">
        <FieldLabel htmlFor="pb">{t('pbLabel')}</FieldLabel>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="pb"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder={t('pbPlaceholder')}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby="pb-help"
            className={inputClass}
          />
          <AnimatedButton type="submit" className="w-full sm:w-auto">
            {t('generate')}
          </AnimatedButton>
        </div>
        <p id="pb-help" className={cn('mt-2 text-sm', error ? 'text-red-600' : 'text-neutral-500')} role={error ? 'alert' : undefined}>
          {error ?? t('pbHelp')}
        </p>
      </form>

      {pb !== null && table && (
        <div className="space-y-6">
          <div role="tablist" aria-label={t('tabsLabel')} className="grid grid-cols-2 gap-2 rounded-lg bg-neutral-100 p-1">
            {(['co2', 'o2'] as const).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={kind === k}
                onClick={() => setKind(k)}
                className={cn(
                  'min-h-11 rounded-md px-3 text-sm font-semibold transition-colors',
                  kind === k ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500 hover:text-neutral-900'
                )}
              >
                {t(`tabs.${k}`)}
              </button>
            ))}
          </div>

          <p className="text-neutral-600">{t(`tabIntro.${kind}`)}</p>

          <TableTimer key={`${kind}-${pb}`} table={table} />

          <details className="rounded-xl border border-neutral-200 p-5" open>
            <summary className="cursor-pointer font-semibold">{t('formulaTitle')}</summary>
            <p className="mt-3 text-neutral-700 leading-relaxed">
              {kind === 'co2'
                ? t('formulaCo2', { pb: formatDuration(pb), hold: formatDuration(table[0]!.hold) })
                : t('formulaO2', {
                    pb: formatDuration(pb),
                    max: formatDuration(table[table.length - 1]!.hold),
                    first: formatDuration(table[0]!.hold),
                  })}
            </p>
          </details>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Table + interval timer
// ---------------------------------------------------------------------------

type Status = 'idle' | 'running' | 'paused' | 'done';

function TableTimer({ table }: { table: TableRound[] }) {
  const t = useTranslations('tools.co2o2.timer');
  const tUi = useTranslations('tools.co2o2.ui');
  const steps = useMemo(() => buildTimerSteps(table), [table]);
  const total = useMemo(() => tableTotalSeconds(table), [table]);

  const [status, setStatus] = useState<Status>('idle');
  const [elapsed, setElapsed] = useState(0);
  const [sound, setSound] = useState(true);
  const [wakeLockSupported, setWakeLockSupported] = useState<boolean | null>(null);

  const baseElapsedRef = useRef(0);
  const startedAtRef = useRef(0);
  const lastStepRef = useRef(0);
  const lastCountdownRef = useRef<number | null>(null);
  const audioRef = useRef<AudioContext | null>(null);
  const soundRef = useRef(sound);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    soundRef.current = sound;
  }, [sound]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- feature detection must wait for the browser
    setWakeLockSupported(typeof navigator !== 'undefined' && 'wakeLock' in navigator);
  }, []);

  const beep = useCallback((frequency: number, duration = 0.18, repeat = 1) => {
    const ctx = audioRef.current;
    if (!ctx || !soundRef.current) return;
    for (let i = 0; i < repeat; i++) {
      const start = ctx.currentTime + i * (duration + 0.08);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.3, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    }
  }, []);

  const acquireWakeLock = useCallback(async () => {
    if (!('wakeLock' in navigator) || wakeLockRef.current) return;
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      wakeLockRef.current = sentinel;
      sentinel.addEventListener('release', () => {
        if (wakeLockRef.current === sentinel) wakeLockRef.current = null;
      });
    } catch {
      // Denied (e.g. battery saver) — the timer still works.
    }
  }, []);

  const releaseWakeLock = useCallback(() => {
    wakeLockRef.current?.release().catch(() => {});
    wakeLockRef.current = null;
  }, []);

  // Tick while running. Time comes from performance.now(), not from counting
  // ticks, so a throttled background tab doesn't drift.
  useEffect(() => {
    if (status !== 'running') return;
    const id = window.setInterval(() => {
      const now = baseElapsedRef.current + (performance.now() - startedAtRef.current) / 1000;
      const state = timerStateAt(steps, now);
      if (state.done) {
        baseElapsedRef.current = total;
        setElapsed(total);
        setStatus('done');
        beep(660, 0.35, 3);
        releaseWakeLock();
        return;
      }
      if (state.stepIndex !== lastStepRef.current) {
        lastStepRef.current = state.stepIndex;
        lastCountdownRef.current = null;
        beep(state.step!.phase === 'hold' ? 880 : 520, 0.4);
      } else {
        const secondsLeft = Math.ceil(state.remaining);
        if (secondsLeft <= 3 && secondsLeft !== lastCountdownRef.current) {
          lastCountdownRef.current = secondsLeft;
          beep(440, 0.08);
        }
      }
      setElapsed(now);
    }, 100);
    return () => window.clearInterval(id);
  }, [status, steps, total, beep, releaseWakeLock]);

  // Wake locks are dropped when the tab is hidden; take it back on return.
  useEffect(() => {
    if (status !== 'running') return;
    const onVisible = () => {
      if (document.visibilityState === 'visible') acquireWakeLock();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [status, acquireWakeLock]);

  useEffect(() => () => {
    releaseWakeLock();
    audioRef.current?.close().catch(() => {});
  }, [releaseWakeLock]);

  const start = () => {
    // Audio must be unlocked by a user gesture, so it's created here.
    if (!audioRef.current) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) audioRef.current = new Ctor();
    }
    audioRef.current?.resume().catch(() => {});
    if (status === 'idle' || status === 'done') {
      baseElapsedRef.current = 0;
      lastStepRef.current = 0;
      lastCountdownRef.current = null;
      setElapsed(0);
      beep(520, 0.4);
    }
    startedAtRef.current = performance.now();
    setStatus('running');
    acquireWakeLock();
  };

  const pause = () => {
    baseElapsedRef.current += (performance.now() - startedAtRef.current) / 1000;
    setElapsed(baseElapsedRef.current);
    setStatus('paused');
    releaseWakeLock();
  };

  const reset = () => {
    baseElapsedRef.current = 0;
    lastStepRef.current = 0;
    lastCountdownRef.current = null;
    setElapsed(0);
    setStatus('idle');
    releaseWakeLock();
  };

  const state = timerStateAt(steps, elapsed);
  const current = state.step ?? steps[steps.length - 1]!;
  const next = state.done ? null : steps[state.stepIndex + 1] ?? null;
  const remaining = state.done ? 0 : state.remaining;
  const stepProgress = state.done ? 1 : 1 - state.remaining / current.duration;
  const isHold = !state.done && current.phase === 'hold';
  const activeRound = status === 'idle' ? null : current.round;

  return (
    <div className="space-y-6">
      {/* Timer display */}
      <section
        aria-label={t('title')}
        className={cn(
          'rounded-2xl p-6 text-center transition-colors',
          isHold && status !== 'idle' ? 'bg-neutral-900 text-white' : 'bg-neutral-100 text-neutral-900'
        )}
      >
        <p className="text-sm font-medium opacity-70">
          {state.done
            ? t('doneTitle')
            : t('round', { current: current.round, total: table.length })}
        </p>
        <p className="mt-1 text-2xl font-bold uppercase tracking-wide" aria-live="polite">
          {state.done ? t('phase.done') : status === 'idle' ? t('ready') : t(`phase.${current.phase}`)}
        </p>
        <p className="my-2 font-mono text-7xl font-bold tabular-nums sm:text-8xl">
          {formatDuration(Math.ceil(remaining))}
        </p>
        <div className="mx-auto h-1.5 max-w-sm overflow-hidden rounded-full bg-current/15">
          <div className="h-full bg-current transition-[width] duration-100" style={{ width: `${Math.min(100, stepProgress * 100)}%` }} />
        </div>
        <p className="mt-3 min-h-5 text-sm opacity-70">
          {state.done
            ? t('done')
            : next
              ? t('next', { phase: t(`phase.${next.phase}`), time: formatDuration(next.duration) })
              : t('last')}
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-3">
          {status === 'running' ? (
            <button type="button" onClick={pause} className={timerButton(isHold)}>
              <Icon icon="solar:pause-bold" className="h-5 w-5" />
              {t('pause')}
            </button>
          ) : (
            <button type="button" onClick={start} className={timerButton(isHold && status !== 'idle', true)}>
              <Icon icon="solar:play-bold" className="h-5 w-5" />
              {status === 'paused' ? t('resume') : status === 'done' ? t('restart') : t('start')}
            </button>
          )}
          {status !== 'idle' && (
            <button type="button" onClick={reset} className={timerButton(isHold)}>
              <Icon icon="solar:restart-linear" className="h-5 w-5" />
              {t('reset')}
            </button>
          )}
        </div>
      </section>

      <div className="flex flex-col gap-2 text-sm text-neutral-600 sm:flex-row sm:items-center sm:justify-between">
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={sound}
            onChange={(e) => setSound(e.target.checked)}
            className="h-4 w-4 accent-neutral-900"
          />
          {t('sound')}
        </label>
        {wakeLockSupported !== null && (
          <span className="inline-flex items-center gap-1.5">
            <Icon icon={wakeLockSupported ? 'solar:smartphone-linear' : 'solar:info-circle-linear'} className="h-4 w-4" />
            {wakeLockSupported ? t('wakeLockOn') : t('wakeLockOff')}
          </span>
        )}
      </div>

      {/* The table itself */}
      <div className="overflow-hidden rounded-xl border border-neutral-200">
        <table className="w-full text-base">
          <thead className="bg-neutral-50 text-left text-sm text-neutral-500">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">{tUi('table.round')}</th>
              <th scope="col" className="px-4 py-3 font-medium">{tUi('table.breathe')}</th>
              <th scope="col" className="px-4 py-3 font-medium">{tUi('table.hold')}</th>
            </tr>
          </thead>
          <tbody>
            {table.map((row) => (
              <tr
                key={row.round}
                aria-current={activeRound === row.round ? 'step' : undefined}
                className={cn(
                  'border-t border-neutral-200 tabular-nums',
                  activeRound === row.round && 'bg-neutral-900 text-white'
                )}
              >
                <td className="px-4 py-3 font-medium">{row.round}</td>
                <td className="px-4 py-3">{formatDuration(row.rest)}</td>
                <td className="px-4 py-3 font-semibold">{formatDuration(row.hold)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-neutral-200 bg-neutral-50 text-sm text-neutral-600">
              <td colSpan={3} className="px-4 py-3">
                {tUi('table.total', { time: formatDuration(total) })}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

function timerButton(onDark: boolean, primary = false) {
  return cn(
    'inline-flex min-h-12 items-center justify-center gap-2 rounded-[6px] border-2 px-6 text-base font-semibold transition-colors',
    onDark
      ? primary
        ? 'border-white bg-white text-neutral-900'
        : 'border-white text-white hover:bg-white/10'
      : primary
        ? 'border-neutral-900 bg-neutral-900 text-white hover:bg-neutral-800'
        : 'border-neutral-900 text-neutral-900 hover:bg-neutral-200'
  );
}
