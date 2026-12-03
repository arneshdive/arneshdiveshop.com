'use client';

import { useState } from 'react';
import { useFormatter, useTranslations } from 'next-intl';
import { Icon } from '@iconify/react';
import { Link } from '@/i18n/navigation';
import { AnimatedButton } from '@/components/ui/animated-button';
import {
  BODY_TYPES,
  MAX_FOOT_CM,
  MAX_HEIGHT_CM,
  MAX_WEIGHT_KG,
  MIN_FOOT_CM,
  MIN_HEIGHT_CM,
  MIN_WEIGHT_KG,
  WETSUIT_CHART,
  footSize,
  isValidBodyWeightForSize,
  isValidFootLength,
  isValidHeight,
  wetsuitSize,
  type BodyType,
} from '@/lib/tools/sizing';
import { ChoiceGroup, FieldLabel, inputClass } from './fields';

const toNumber = (s: string) => (s.trim() === '' ? NaN : Number(s.replace(',', '.')));

export function SizeGuide() {
  return (
    <div className="space-y-10">
      <FinSize />
      <WetsuitSizeCalc />
    </div>
  );
}

function ResultCard({ children }: { children: React.ReactNode }) {
  return (
    <div aria-live="polite" className="rounded-2xl bg-neutral-900 p-6 text-white">
      {children}
    </div>
  );
}

function FinSize() {
  const t = useTranslations('tools.size.ui');
  const format = useFormatter();
  const [footInput, setFootInput] = useState('');
  const footCm = toNumber(footInput);
  const touched = footInput.trim() !== '';
  const valid = isValidFootLength(footCm);
  const result = valid ? footSize(footCm) : null;

  return (
    <section aria-labelledby="fins-title" className="space-y-5">
      <h2 id="fins-title" className="flex items-center gap-2 text-xl font-semibold">
        <Icon icon="solar:ruler-linear" className="h-5 w-5 text-neutral-500" />
        {t('finsTitle')}
      </h2>
      <div className="rounded-xl bg-neutral-50 p-5">
        <FieldLabel htmlFor="foot-cm">{t('footLabel')}</FieldLabel>
        <input
          id="foot-cm"
          type="number"
          inputMode="decimal"
          min={MIN_FOOT_CM}
          max={MAX_FOOT_CM}
          step="0.1"
          placeholder={t('footPlaceholder')}
          value={footInput}
          onChange={(e) => setFootInput(e.target.value)}
          aria-invalid={(touched && !valid) || undefined}
          aria-describedby="foot-help"
          className={inputClass}
        />
        <p id="foot-help" className={touched && !valid ? 'mt-2 text-sm text-red-600' : 'mt-2 text-sm text-neutral-500'}>
          {touched && !valid ? t('footInvalid', { min: MIN_FOOT_CM, max: MAX_FOOT_CM }) : t('footHelp')}
        </p>
      </div>

      {result && (
        <ResultCard>
          <dl className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <dt className="text-sm text-neutral-300">{t('pocket')}</dt>
              <dd className="text-5xl font-bold tabular-nums">
                {result.pocketRange[0]}/{result.pocketRange[1]}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-neutral-300">{t('euSize')}</dt>
              <dd className="text-2xl font-semibold tabular-nums">
                {result.eu}{' '}
                <span className="text-sm font-normal text-neutral-400">
                  ({format.number(result.euExact, { maximumFractionDigits: 1 })})
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-neutral-300">{t('mondo')}</dt>
              <dd className="text-2xl font-semibold tabular-nums">
                {format.number(result.mondopoint, { maximumFractionDigits: 1 })}
              </dd>
            </div>
          </dl>
          {result.between && (
            <p className="mt-4 flex items-start gap-2 text-base">
              <Icon icon="solar:info-circle-linear" className="mt-1 h-4 w-4 flex-shrink-0" />
              {t('between')}
            </p>
          )}
          <p className="mt-3 text-sm text-neutral-300">{t('socksNote')}</p>
        </ResultCard>
      )}

      <p className="text-sm text-neutral-500">{t('finsFormula')}</p>

      <AnimatedButton asChild variant="outline" size="sm">
        <Link href="/produk?category=fins">
          <Icon icon="solar:bag-linear" className="h-4 w-4" />
          {t('shopFins')}
        </Link>
      </AnimatedButton>
    </section>
  );
}

function WetsuitSizeCalc() {
  const t = useTranslations('tools.size.ui');
  const [body, setBody] = useState<BodyType>('male');
  const [heightInput, setHeightInput] = useState('');
  const [weightInput, setWeightInput] = useState('');

  const heightCm = toNumber(heightInput);
  const weightKg = toNumber(weightInput);
  const heightTouched = heightInput.trim() !== '';
  const weightTouched = weightInput.trim() !== '';
  const heightValid = isValidHeight(heightCm);
  const weightValid = isValidBodyWeightForSize(weightKg);
  const result = heightValid && weightValid ? wetsuitSize(body, heightCm, weightKg) : null;
  const rows = WETSUIT_CHART[body];
  const indexOf = (size: string) => rows.findIndex((r) => r.size === size);
  const highlight: [number, number] = result ? [indexOf(result.range[0]), indexOf(result.range[1])] : [-1, -2];

  return (
    <section aria-labelledby="wetsuit-title" className="space-y-5">
      <h2 id="wetsuit-title" className="flex items-center gap-2 text-xl font-semibold">
        <Icon icon="solar:t-shirt-linear" className="h-5 w-5 text-neutral-500" />
        {t('wetsuitTitle')}
      </h2>
      <div className="space-y-5 rounded-xl bg-neutral-50 p-5">
        <ChoiceGroup
          name="body-type"
          legend={t('bodyType')}
          value={body}
          onChange={setBody}
          columns={2}
          options={BODY_TYPES.map((b) => ({ value: b, label: t(`bodyTypes.${b}`) }))}
        />
        <div className="grid grid-cols-2 gap-3">
          <div>
            <FieldLabel htmlFor="height-cm">{t('height')}</FieldLabel>
            <input
              id="height-cm"
              type="number"
              inputMode="numeric"
              min={MIN_HEIGHT_CM}
              max={MAX_HEIGHT_CM}
              placeholder="170"
              value={heightInput}
              onChange={(e) => setHeightInput(e.target.value)}
              aria-invalid={(heightTouched && !heightValid) || undefined}
              className={inputClass}
            />
          </div>
          <div>
            <FieldLabel htmlFor="weight-kg">{t('weight')}</FieldLabel>
            <input
              id="weight-kg"
              type="number"
              inputMode="decimal"
              min={MIN_WEIGHT_KG}
              max={MAX_WEIGHT_KG}
              placeholder="65"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              aria-invalid={(weightTouched && !weightValid) || undefined}
              className={inputClass}
            />
          </div>
        </div>
        {((heightTouched && !heightValid) || (weightTouched && !weightValid)) && (
          <p role="alert" className="text-sm text-red-600">
            {t('wetsuitInvalid', {
              minH: MIN_HEIGHT_CM,
              maxH: MAX_HEIGHT_CM,
              minW: MIN_WEIGHT_KG,
              maxW: MAX_WEIGHT_KG,
            })}
          </p>
        )}
      </div>

      {result && (
        <ResultCard>
          <p className="text-sm text-neutral-300">{t('sizeResult')}</p>
          <p className="text-5xl font-bold">
            {result.range[0] === result.range[1] ? result.range[0] : `${result.range[0]}–${result.range[1]}`}
          </p>
          {result.range[0] !== result.range[1] && (
            <p className="mt-4 text-base">{t('sizeBetween', { h: result.byHeight, w: result.byWeight })}</p>
          )}
          {result.outsideChart && <p className="mt-4 text-base">{t('outside')}</p>}
          <p className="mt-3 text-sm text-neutral-300">{t('approx')}</p>
        </ResultCard>
      )}

      <div className="overflow-x-auto rounded-xl border border-neutral-200">
        <table className="w-full min-w-[20rem] text-base">
          <caption className="px-4 pt-3 text-left text-sm font-medium text-neutral-500">
            {t('chartTitle', { body: t(`bodyTypes.${body}`) })}
          </caption>
          <thead className="text-left text-sm text-neutral-500">
            <tr>
              <th scope="col" className="px-4 py-3 font-medium">{t('chartSize')}</th>
              <th scope="col" className="px-4 py-3 font-medium">{t('chartHeight')}</th>
              <th scope="col" className="px-4 py-3 font-medium">{t('chartWeight')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const highlighted = i >= highlight[0] && i <= highlight[1];
              return (
                <tr
                  key={row.size}
                  className={highlighted ? 'border-t border-neutral-200 bg-neutral-900 text-white' : 'border-t border-neutral-200'}
                >
                  <th scope="row" className="px-4 py-3 text-left font-semibold">{row.size}</th>
                  <td className="px-4 py-3 tabular-nums">{row.heightCm[0]}–{row.heightCm[1]} cm</td>
                  <td className="px-4 py-3 tabular-nums">{row.weightKg[0]}–{row.weightKg[1]} kg</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <AnimatedButton asChild variant="outline" size="sm">
        <Link href="/produk?category=wetsuit">
          <Icon icon="solar:bag-linear" className="h-4 w-4" />
          {t('shopWetsuit')}
        </Link>
      </AnimatedButton>
    </section>
  );
}
