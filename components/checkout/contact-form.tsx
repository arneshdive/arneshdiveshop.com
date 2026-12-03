'use client';

import { useTranslations } from 'next-intl';
import { Input } from '@/components/admin/input';
import { useCheckoutStore } from '@/lib/store/checkout';
import { checkoutFormSchema, getFieldI18nKey } from '@/lib/validations/checkout';
import { LocalizedPhoneInput } from '@/components/ui/localized-phone-input';

// Shared field-error markup: shown once a field is touched (blurred) and
// still fails, or immediately if it fails on a format rule (not "required")
// while the person is still typing — matches ContactForm's original behavior
// of giving live feedback on format without nagging about empty fields
// before they've left them.
function FieldError({ message }: { message: string }) {
  return (
    <p className="text-xs text-red-500 mt-1.5 flex items-center gap-1.5">
      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
      </svg>
      {message}
    </p>
  );
}

export function ContactForm() {
  const t = useTranslations('checkout');
  const { data, setField, setData, touched, setTouched } = useCheckoutStore();
  const validation = checkoutFormSchema.safeParse(data);
  const emailErrorKey = getFieldI18nKey(validation, 'email');
  const phoneErrorKey = getFieldI18nKey(validation, 'phone');
  const firstNameErrorKey = getFieldI18nKey(validation, 'firstName');
  const lastNameErrorKey = getFieldI18nKey(validation, 'lastName');
  const showEmailError = (touched.email && !!emailErrorKey) || emailErrorKey === 'contact.emailInvalid';
  // Only after leaving the field: while typing, a half-entered number is
  // always "invalid" and flagging it on every keystroke is just noise.
  const showPhoneError = touched.phone && !!phoneErrorKey;

  // One "full name" field: many Indonesians have a single name, and two boxes
  // made people stop to think. Stored in firstName (lastName stays empty) -
  // the API only ever receives `${firstName} ${lastName}`.trim().
  const fullName = [data.firstName, data.lastName].filter(Boolean).join(' ');
  const nameErrorKey = firstNameErrorKey ?? lastNameErrorKey;

  return (
    <div className="mb-8">
      <h2 className="text-lg font-semibold tracking-tight mb-6">
        {t('contact.title')}
      </h2>
      <div className="grid sm:grid-cols-2 gap-6">
        <div id="checkout-field-email" className="sm:col-span-2">
          <label htmlFor="checkout-email" className="block text-sm font-medium text-neutral-700 mb-2">
            {t('contact.emailLabel')} <span className="text-red-500">*</span>
          </label>
          <Input
            id="checkout-email"
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            spellCheck={false}
            value={data.email}
            onChange={(e) => setField('email', e.target.value)}
            onBlur={() => setTouched('email')}
            placeholder={t('contact.emailPlaceholder')}
            className={`py-3 rounded-xl ${
              showEmailError ? 'border-red-400 focus:border-red-500 focus:ring-red-500' : ''
            }`}
          />
          {showEmailError && emailErrorKey && <FieldError message={t(emailErrorKey)} />}
        </div>
        <div id="checkout-field-firstName">
          <label htmlFor="checkout-name" className="block text-sm font-medium text-neutral-700 mb-2">
            {t('contact.firstNameLabel')} <span className="text-red-500">*</span>
          </label>
          <Input
            id="checkout-name"
            type="text"
            name="name"
            autoComplete="name"
            autoCapitalize="words"
            value={fullName}
            onChange={(e) => setData({ firstName: e.target.value, lastName: '' })}
            onBlur={() => setTouched('firstName')}
            placeholder={t('contact.firstNamePlaceholder')}
            className={`py-3 rounded-xl ${
              touched.firstName && nameErrorKey ? 'border-red-400 focus:border-red-500 focus:ring-red-500' : ''
            }`}
          />
          {touched.firstName && nameErrorKey && <FieldError message={t(nameErrorKey)} />}
        </div>
        <div id="checkout-field-phone">
          <label htmlFor="checkout-phone" className="block text-sm font-medium text-neutral-700 mb-2">
            {t('contact.phoneLabel')} <span className="text-red-500">*</span>
          </label>
          <LocalizedPhoneInput
            id="checkout-phone"
            value={data.phone}
            onChange={(value) => setField('phone', value)}
            onBlur={() => setTouched('phone')}
            placeholder={t('contact.phonePlaceholder')}
            invalid={showPhoneError}
          />
          {showPhoneError && phoneErrorKey && <FieldError message={t(phoneErrorKey)} />}
        </div>
      </div>
    </div>
  );
}
