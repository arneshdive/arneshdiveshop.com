'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Icon } from '@iconify/react';
import { AnimatedButton } from '@/components/ui/animated-button';

interface CheckoutOtpDialogProps {
  email: string;
  isOpen: boolean;
  onClose: () => void;
  /** Called once the code is verified and the session cookie is set. */
  onVerified: () => void;
}

/**
 * Shown when a signed-out shopper checks out with an email that already has
 * an account. Uses the same OTP endpoints as the login page: the code proves
 * they own the email, and verifying signs them in (and moves their guest cart
 * into their account - see /api/auth/verify-otp).
 */
export function CheckoutOtpDialog({ email, isOpen, onClose, onVerified }: CheckoutOtpDialogProps) {
  const t = useTranslations('checkout.otp');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const sendCode = useCallback(async (isResend: boolean) => {
    setIsSending(true);
    setError(null);
    setNotice(null);
    try {
      const response = await fetch('/api/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || t('sendFailed'));
      }
      if (isResend) setNotice(t('resent'));
    } catch (err) {
      setError(err instanceof Error ? err.message : t('sendFailed'));
    } finally {
      setIsSending(false);
    }
  }, [email, t]);

  // Send a code each time the dialog opens.
  useEffect(() => {
    if (!isOpen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCode('');
    sendCode(false);
    inputRef.current?.focus();
  }, [isOpen, sendCode]);

  const verify = async () => {
    if (code.length !== 6) return;
    setIsVerifying(true);
    setError(null);
    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: code }),
      });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.error || t('verifyFailed'));
      onVerified();
    } catch (err) {
      setError(err instanceof Error ? err.message : t('verifyFailed'));
    } finally {
      setIsVerifying(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="checkout-otp-title"
        className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100">
          <Icon icon="solar:letter-linear" className="h-6 w-6 text-neutral-700" />
        </div>
        <h2 id="checkout-otp-title" className="text-lg font-semibold tracking-tight">
          {t('title')}
        </h2>
        <p className="mt-2 text-sm text-neutral-600">{t('description', { email })}</p>

        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            verify();
          }}
        >
          <label htmlFor="checkout-otp-code" className="mb-2 block text-sm font-medium text-neutral-700">
            {t('codeLabel')}
          </label>
          <input
            ref={inputRef}
            id="checkout-otp-code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="••••••"
            className="w-full rounded-xl border border-neutral-200 px-4 py-3 text-center text-lg tracking-[0.5em] tabular-nums focus:border-neutral-900 focus:outline-none"
          />
          {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
          {notice && !error && <p className="mt-2 text-sm text-neutral-500">{notice}</p>}

          <AnimatedButton
            type="submit"
            disabled={code.length !== 6 || isVerifying}
            className="mt-6 w-full py-3 text-sm"
          >
            {isVerifying ? t('verifying') : t('verify')}
          </AnimatedButton>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <button
            type="button"
            onClick={() => sendCode(true)}
            disabled={isSending}
            className="text-neutral-600 underline underline-offset-2 hover:text-neutral-900 disabled:opacity-50"
          >
            {isSending ? t('sending') : t('resend')}
          </button>
          <button type="button" onClick={onClose} className="text-neutral-500 hover:text-neutral-900">
            {t('cancel')}
          </button>
        </div>
      </div>
    </div>
  );
}
