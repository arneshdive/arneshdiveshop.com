'use client';

import { useLocale, useTranslations } from 'next-intl';
import { PhoneInput, type PhoneInputProps } from '@/components/ui/phone-input';

/** Storefront PhoneInput: country names and picker labels follow the UI locale. */
export function LocalizedPhoneInput(props: Omit<PhoneInputProps, 'locale' | 'labels'>) {
  const locale = useLocale();
  const t = useTranslations('common.phoneInput');
  return (
    <PhoneInput
      {...props}
      locale={locale}
      labels={{ search: t('search'), noResults: t('noResults'), chooseCountry: t('chooseCountry') }}
    />
  );
}
