'use client';

import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils/cn';
import {
  DISCIPLINES,
  KG_PER_MM,
  MAX_BODY_KG,
  MIN_BODY_KG,
  SUIT_THICKNESSES,
  WATER_TYPES,
  estimateWeight,
  isValidBodyWeight,
  type Discipline,
  type SuitThickness,
  type WaterType,
} from '@/lib/tools/weight';
import { ChoiceGroup, FieldLabel, inputClass } from './fields';

export function WeightCalculator() {
  const t = useTranslations('tools.weight.ui');
  const format = useFormatter();
  const [bodyInput, setBodyInput] = useState('70');
  const [suitMm, setSuitMm] = useState<SuitThickness>(3);
  const [water, setWater] = useState<WaterType>('sea');
  const [discipline, setDiscipline] = useState<Discipline>('depth');

  const bodyKg = Number(bodyInput.replace(',', '.'));
  const valid = bodyInput.trim() !== '' && isValidBodyWeight(bodyKg);
  const result = valid ? estimateWeight({ bodyKg, suitMm, water, discipline }) : null;

  const kg = (n: number) => format.number(n, { maximumFractionDigits: 1 });

  return (
    <div className="space-y-6">
      <div className="space-y-5 rounded-xl bg-neutral-50 p-5">
        <div>
          <FieldLabel htmlFor="body-kg">{t('bodyWeight')}</FieldLabel>
          <input
            id="body-kg"
            type="number"
            inputMode="decimal"
            min={MIN_BODY_KG}
            max={MAX_BODY_KG}
            step="0.5"
            value={bodyInput}
            onChange={(e) => setBodyInput(e.target.value)}
            aria-invalid={!valid || undefined}
            aria-describedby="body-kg-error"
            className={inputClass}
          />
          {!valid && (
            <p id="body-kg-error" role="alert" className="mt-2 text-sm text-red-600">
              {t('errors.invalid', { min: MIN_BODY_KG, max: MAX_BODY_KG })}
            </p>
          )}
        </div>

        <ChoiceGroup
          name="suit"
          legend={t('suit')}
          value={suitMm}
          onChange={setSuitMm}
          options={SUIT_THICKNESSES.map((mm) => ({
            value: mm,
            label: mm === 0 ? t('suitNone') : t('suitMm', { mm: format.number(mm) }),
          }))}
        />

        <ChoiceGroup
          name="water"
          legend={t('water')}
          value={water}
          onChange={setWater}
          columns={2}
          options={WATER_TYPES.map((w) => ({ value: w, label: t(`waters.${w}`) }))}
        />

        <ChoiceGroup
          name="discipline"
          legend={t('discipline')}
          value={discipline}
          onChange={setDiscipline}
          columns={2}
          options={DISCIPLINES.map((d) => ({ value: d, label: t(`disciplines.${d}`) }))}
        />
      </div>

      {result && (
        <section aria-live="polite" className="rounded-2xl bg-neutral-900 p-6 text-white">
          <p className="text-sm font-medium text-neutral-300">{t('result')}</p>
          <p className="mt-1 text-5xl font-bold tabular-nums">
            {result.highKg === 0
              ? t('resultZeroValue')
              : t('resultRange', { low: kg(result.lowKg), high: kg(result.highKg) })}
          </p>
          {result.highKg === 0 && <p className="mt-2 text-neutral-300">{t('resultZero')}</p>}
          <p className="mt-4 flex items-start gap-2 text-base">
            <Icon icon="solar:target-linear" className="mt-1 h-4 w-4 flex-shrink-0" />
            {t(`targets.${discipline}`)}
          </p>
          <p className="mt-3 flex items-start gap-2 text-base font-semibold">
            <Icon icon="solar:shield-check-linear" className="mt-1 h-4 w-4 flex-shrink-0" />
            {t('check')}
          </p>
        </section>
      )}

      {result && (
        <details className="rounded-xl border border-neutral-200 p-5">
          <summary className="cursor-pointer font-semibold">{t('workingTitle')}</summary>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-neutral-700">
            <li>
              {t('workingSuit', {
                mm: format.number(suitMm),
                perMm: format.number(KG_PER_MM),
                factor: format.number(result.sizeFactor, { maximumFractionDigits: 2 }),
                kg: kg(suitMm * KG_PER_MM * result.sizeFactor),
              })}
            </li>
            {discipline === 'snorkeling' && <li>{t('workingSnorkel')}</li>}
            {water === 'fresh' && (
              <li>{t('workingFresh', { body: kg(bodyKg), kg: kg(result.freshWaterAdjustmentKg) })}</li>
            )}
            {suitMm === 0 && water === 'sea' && discipline !== 'snorkeling' && <li>{t('workingNoSuit')}</li>}
            <li>{t('workingRound', { raw: format.number(result.rawKg, { maximumFractionDigits: 2 }) })}</li>
          </ol>
        </details>
      )}

      <section className="rounded-xl border border-neutral-200 p-5">
        <h2 className="mb-3 flex items-center gap-2 text-base font-semibold">
          <Icon icon="solar:info-circle-linear" className="h-5 w-5 text-neutral-500" />
          {t('neckTitle')}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {(['belt', 'neck'] as const).map((k) => (
            <div
              key={k}
              className={cn(
                'rounded-lg p-4',
                (k === 'neck') === (discipline === 'pool') ? 'bg-neutral-100' : 'bg-white border border-neutral-100'
              )}
            >
              <p className="mb-1 font-semibold">{t(`${k}.title`)}</p>
              <p className="text-neutral-600">{t(`${k}.body`)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
