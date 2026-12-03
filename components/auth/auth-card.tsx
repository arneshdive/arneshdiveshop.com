'use client';

import { useState, useEffect, useRef, useId } from 'react';
import { Icon } from '@iconify/react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';
import { AnimatedButton } from '@/components/ui/animated-button';
import { isValidEmail } from '@/lib/utils/validators';

const OTP_LENGTH = 6;

type Mode = 'login' | 'register' | 'verify-email';

interface AuthForm {
  email: string;
  name: string;
  otp: string;
}

interface FormErrors {
  email?: string;
  name?: string;
  otp?: string;
  general?: string;
}

export type AuthMode = Mode;

interface AuthCardProps {
  /** Which tab to open on. */
  initialMode?: 'login' | 'register';
  /** Reports every step change (the /auth page swaps its hero copy on it). */
  onModeChange?: (mode: Mode) => void;
  /**
   * Runs once the code is accepted and the session cookie is set. The card
   * stays locked afterwards, so this is where to redirect or close.
   */
  onSignedIn: () => void | Promise<void>;
  /** Button label while `onSignedIn` runs, e.g. "Mengalihkan...". */
  doneLabel: string;
  /** Overrides the login/register heading, e.g. for the wishlist sheet. */
  heading?: Partial<Record<'login' | 'register', { title: string; description: string }>>;
}

/**
 * The email-OTP sign-in / sign-up form, shared by the /auth page and the
 * in-page sign-in sheet (<AuthModal />). Owns the whole flow — request a
 * code, then verify it — and hands over through `onSignedIn`.
 */
export function AuthCard({
  initialMode = 'login',
  onModeChange,
  onSignedIn,
  doneLabel,
  heading,
}: AuthCardProps) {
  const uid = useId();
  const t = useTranslations('auth');
  const [mode, setMode] = useState<Mode>(initialMode);
  const [form, setForm] = useState<AuthForm>({
    email: '',
    name: '',
    otp: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isGeneralSuccess, setIsGeneralSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [otpExpires, setOtpExpires] = useState(60);
  const [verifyEmail, setVerifyEmail] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  // Set once the code has been accepted and `onSignedIn` has taken over
  // (a redirect, or closing the sheet). The form stays disabled from that
  // moment: leaving it live let a second submit spend an already-spent code
  // and replace a completed sign-in with "kode sudah digunakan".
  const [isDone, setIsDone] = useState(false);
  // A ref, not state: two submits fired before React re-renders both read
  // the old `isLoading`, and a disabled attribute that lands one frame late
  // stops nothing.
  const submitInFlight = useRef(false);

  useEffect(() => {
    onModeChange?.(mode);
  }, [mode, onModeChange]);

  // Tick the resend cooldown down to zero. Guards against rapid repeat
  // requests, each of which would issue a fresh code and invalidate the
  // one the user is probably already reading in their inbox.
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const updateForm = (field: keyof AuthForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined, general: undefined }));
    setIsGeneralSuccess(false);
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!form.email.trim()) {
      newErrors.email = t('errors.emailRequired');
    } else if (!isValidEmail(form.email)) {
      newErrors.email = t('errors.emailInvalid');
    }

    if (mode === 'register') {
      if (!form.name.trim()) {
        newErrors.name = t('errors.nameRequired');
      }
    }

    if (mode === 'verify-email') {
      if (!form.otp.trim()) {
        newErrors.otp = t('errors.otpRequired');
      } else if (form.otp.length !== 6) {
        newErrors.otp = t('errors.otpInvalidLength');
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (submitInFlight.current || isDone) return;
    if (!validateForm()) return;

    submitInFlight.current = true;
    setIsLoading(true);
    setErrors({});
    setIsGeneralSuccess(false);

    let redirecting = false;

    try {
      if (mode === 'login' || mode === 'register') {
        // Both tabs request the same kind of code; `name` only matters when
        // the account doesn't exist yet.
        const body = mode === 'login'
          ? { email: form.email }
          : { email: form.email, name: form.name };

        const response = await fetch('/api/auth/request-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

        const data = await response.json();

        if (!response.ok) {
          if (data.details) {
            setErrors(data.details);
          } else {
            setErrors({ general: data.error || t('errors.generic') });
          }
          return;
        }

        setVerifyEmail(form.email.toLowerCase());
        setOtpExpires(data.expires);
        setResendCooldown(30);
        setMode('verify-email');
        setForm((prev) => ({ ...prev, otp: '' }));
      } else if (mode === 'verify-email') {
        const response = await fetch('/api/auth/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: verifyEmail,
            otp: form.otp,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          if (data.details) {
            setErrors(data.details);
          } else {
            setErrors({ general: data.error || t('errors.generic') });
          }
          return;
        }

        redirecting = true;
        setIsDone(true);
        await onSignedIn();
      }
    } catch (error) {
      console.error('Auth error:', error);
      setErrors({ general: t('errors.genericServer') });
    } finally {
      // Not reset once signed in: the form must not come back to life
      // underneath a redirect (or a closing sheet) and invite a second submit.
      if (!redirecting) {
        submitInFlight.current = false;
        setIsLoading(false);
      }
    }
  };

  const handleBackToLogin = () => {
    setMode('login');
    setErrors({});
    setIsGeneralSuccess(false);
    setForm({ email: '', name: '', otp: '' });
    setResendCooldown(0);
  };


  const handleResend = async () => {
    setIsLoading(true);
    try {
      const body = form.name
        ? { email: verifyEmail, name: form.name }
        : { email: verifyEmail };

      const response = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (response.ok) {
        setErrors({ general: t('success.otpResent') });
        setIsGeneralSuccess(true);
        setForm((prev) => ({ ...prev, otp: '' }));
        setResendCooldown(30);
      } else {
        setErrors({ general: data.error || t('errors.resendFailed') });
        setIsGeneralSuccess(false);
      }
    } catch {
      setErrors({ general: t('errors.generic') });
      setIsGeneralSuccess(false);
    } finally {
      setIsLoading(false);
    }
  };

  const generalMessage = errors.general && (
    <p
      role={isGeneralSuccess ? 'status' : 'alert'}
      className={cn('text-sm text-center', isGeneralSuccess ? 'text-green-600' : 'text-red-500')}
    >
      {errors.general}
    </p>
  );

  return mode === 'verify-email' ? (
      <>
        <button
          type="button"
          onClick={handleBackToLogin}
          disabled={isDone}
          className="-my-3 inline-flex min-h-11 items-center gap-1.5 self-start text-sm text-neutral-600 transition-colors hover:text-neutral-900 disabled:text-neutral-300"
        >
          <Icon icon="solar:arrow-left-linear" className="h-4 w-4" aria-hidden="true" />
          {t('verify.changeEmail')}
        </button>

        <div className="space-y-1.5">
          <h2 id={`${uid}-title`} className="text-2xl lg:text-[28px] font-semibold tracking-tight text-neutral-900">
            {t('verify.title')}
          </h2>
          <p className="text-sm leading-relaxed text-neutral-500">
            {t('verify.description')}{' '}
            <strong className="font-semibold text-neutral-900 [overflow-wrap:anywhere]">{verifyEmail}</strong>
            {' · '}
            {t('verify.expiresIn', { minutes: otpExpires })}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor={`${uid}-otp`} className="mb-2 block text-sm text-neutral-500">
              {t('verify.otpLabel')}
            </label>
            <OtpInput
              id={`${uid}-otp`}
              value={form.otp}
              onChange={(value) => updateForm('otp', value)}
              invalid={!!errors.otp}
              disabled={isDone}
            />
            {errors.otp && <p className="mt-1.5 text-xs text-red-500">{errors.otp}</p>}
          </div>

          {generalMessage}

          <AnimatedButton
            type="submit"
            disabled={isLoading || isDone}
            className="w-full"
          >
            {isDone
              ? doneLabel
              : isLoading
                ? t('buttons.processing')
                : t('buttons.verify')}
          </AnimatedButton>
        </form>

        <div className="flex items-center justify-between gap-4 border-t border-neutral-200 pt-2 text-[13px] text-neutral-500">
          <span>{t('verify.spamHint')}</span>
          <button
            type="button"
            disabled={isLoading || isDone || resendCooldown > 0}
            onClick={handleResend}
            className="min-h-11 shrink-0 font-medium text-neutral-700 transition-colors hover:text-neutral-900 disabled:cursor-not-allowed disabled:font-normal disabled:text-neutral-400"
          >
            {resendCooldown > 0
              ? t('verify.resendWithCooldown', { seconds: resendCooldown })
              : t('verify.resend')}
          </button>
        </div>
      </>
    ) : (
      <>
        <div className="space-y-1.5">
          <h2 id={`${uid}-title`} className="text-2xl lg:text-[28px] font-semibold tracking-tight text-neutral-900">
            {heading?.[mode]?.title ?? t(`card.${mode}.title`)}
          </h2>
          <p className="text-sm leading-relaxed text-neutral-500">
            {heading?.[mode]?.description ?? t(`card.${mode}.description`)}
          </p>
        </div>

        <div
          role="tablist"
          aria-label={t('tabsLabel')}
          className="grid grid-cols-2 rounded-lg bg-neutral-100 p-1"
        >
          {(['login', 'register'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={mode === tab}
              onClick={() => setMode(tab)}
              className={cn(
                'h-10 rounded-md text-sm font-medium transition-colors',
                mode === tab
                  ? 'bg-white text-neutral-900 shadow-sm'
                  : 'text-neutral-500 hover:text-neutral-700'
              )}
            >
              {t(`tabs.${tab}`)}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'register' && (
            <Field
              id={`${uid}-name`}
              label={t('fields.fullName')}
              error={errors.name}
              input={{
                type: 'text',
                autoComplete: 'name',
                value: form.name,
                onChange: (e) => updateForm('name', e.target.value),
                placeholder: t('fields.fullNamePlaceholder'),
              }}
            />
          )}

          <Field
            id={`${uid}-email`}
            label={t('fields.email')}
            error={errors.email}
            input={{
              type: 'email',
              autoComplete: 'email',
              value: form.email,
              onChange: (e) => updateForm('email', e.target.value),
              placeholder: t('fields.emailPlaceholder'),
              autoFocus: mode === 'login',
            }}
          />

          {generalMessage}

          <AnimatedButton
            type="submit"
            disabled={isLoading || isDone}
            className="w-full"
          >
            {isLoading ? (
              t('buttons.processing')
            ) : (
              <>
                {mode === 'login' ? t('buttons.login') : t('buttons.register')}
                <Icon icon="solar:arrow-right-linear" className="h-5 w-5" aria-hidden="true" />
              </>
            )}
          </AnimatedButton>
        </form>

        <p className="text-center text-xs leading-relaxed text-neutral-500">
          {t('terms.prefix')}{' '}
          <Link href="/syarat" className="text-neutral-600 underline hover:text-neutral-900">
            {t('terms.link')}
          </Link>{' '}
          {t('terms.suffix')}
        </p>
      </>
    );
}

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  input: React.InputHTMLAttributes<HTMLInputElement>;
}

function Field({ id, label, error, input }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm text-neutral-500">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...input}
        className={cn(
          'h-12 w-full rounded-lg border bg-white px-4 text-base text-neutral-900 transition-colors placeholder:text-neutral-400 focus:outline-none lg:text-sm',
          error
            ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-500'
            : 'border-neutral-300 focus:border-neutral-800 focus:ring-1 focus:ring-neutral-800'
        )}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

interface OtpInputProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  disabled?: boolean;
}

/**
 * Six boxes drawn over one real input. Keeping a single input (rather than
 * six) means paste, the browser's one-time-code autofill and backspace all
 * behave natively; the boxes only mirror its value.
 */
function OtpInput({ id, value, onChange, invalid, disabled }: OtpInputProps) {
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, OTP_LENGTH - 1);

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="\d{6}"
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, OTP_LENGTH))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        disabled={disabled}
        autoFocus
        aria-invalid={invalid}
        className="absolute inset-0 z-10 h-full w-full cursor-text text-base opacity-0 caret-transparent"
      />
      <div aria-hidden="true" className="grid grid-cols-6 gap-2">
        {Array.from({ length: OTP_LENGTH }, (_, i) => {
          const digit = value[i] ?? '';
          const isActive = focused && i === activeIndex;
          return (
            <div
              key={i}
              className={cn(
                'flex h-14 items-center justify-center rounded-lg border text-[22px] font-semibold text-neutral-900 transition-colors',
                invalid
                  ? 'border-red-300 bg-white'
                  : isActive
                    ? 'border-neutral-800 bg-white ring-1 ring-neutral-800'
                    : digit
                      ? 'border-neutral-800 bg-white'
                      : 'border-neutral-300 bg-neutral-50'
              )}
            >
              {digit}
            </div>
          );
        })}
      </div>
    </div>
  );
}

