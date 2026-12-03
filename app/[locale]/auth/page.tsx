'use client';

import { useState, Suspense } from 'react';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import { Icon } from '@iconify/react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';
import { Logo } from '@/components/layout/logo';
import { AuthCard, type AuthMode } from '@/components/auth/auth-card';
import { valueProps } from '@/lib/data/mock-products';

/**
 * Where to send someone once they are signed in.
 *
 * Only same-site paths are honoured: `?redirect=` arrives from the URL bar,
 * so anything else — an absolute URL, or a protocol-relative `//host` that
 * the browser also treats as absolute — would let a link to our own login
 * page bounce people onto someone else's site carrying our branding.
 *
 * The default (no `?redirect=` at all — someone landed here directly)
 * points at `/account` for the *current* locale, since this page itself is
 * locale-prefixed now; a bare `/account` would silently bounce a `/ja/auth`
 * visitor back into the default-locale account pages.
 */
function safeRedirect(target: string | null, locale: string): string {
  if (!target || !target.startsWith('/') || target.startsWith('//')) {
    return locale === routing.defaultLocale ? '/account' : `/${locale}/account`;
  }
  return target;
}

function AuthForm() {
  const t = useTranslations('auth');
  const tCommon = useTranslations('common');
  const locale = useLocale();
  const searchParams = useSearchParams();
  const [mode, setMode] = useState<AuthMode>('login');

  const redirectTo = safeRedirect(searchParams.get('redirect'), locale);
  const heroKey = mode === 'verify-email' ? 'verify' : mode;

  // Signed in. Hand over to the browser rather than the client router: the
  // destination is often /admin, which is slow enough on a cold start that a
  // soft navigation looks like nothing happened at all — no spinner, no
  // address bar movement — and that silence is what prompted people to
  // submit the code a second time. A document request shows the browser's
  // own progress and starts the new page with the session cookie in hand.
  const signIn = () => {
    window.location.assign(redirectTo);
  };

  const backToStoreLink = (className: string) => (
    <Link
      href="/"
      className={cn(
        'inline-flex min-h-11 items-center gap-2 text-sm lg:text-base tracking-wide transition-colors',
        className
      )}
    >
      <Icon icon="solar:arrow-left-linear" className="h-5 w-5" aria-hidden="true" />
      {t('backToStore')}
    </Link>
  );

  // Photo 60 : form 40. The form panel stops growing at 720px (reached at
  // 1800px wide); past that the photo takes the extra width, so wide screens
  // don't get a sea of white around a 400px form.
  return (
    <div className="flex min-h-dvh flex-col bg-white lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] min-[112.5rem]:grid-cols-[minmax(0,1fr)_45rem]">
      {/* Photo half: on phones it sits on top, under the form sheet. */}
      <div className="relative overflow-hidden bg-[#031426] text-white">
        <Image
          src="/auth-bg.webp"
          alt=""
          fill
          preload
          fetchPriority="high"
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-cover object-center"
        />
        {/* Same left-heavy shade as the homepage hero: dark where the copy sits. */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-black/10" />

        <div className="relative flex h-full flex-col px-6 lg:px-12">
          <header className="flex items-center justify-between py-3 lg:py-4">
            <Link
              href="/"
              aria-label={t('brandAlt')}
              className="flex min-h-11 items-center transition-opacity hover:opacity-70"
            >
              <Logo className="h-3.5 w-auto lg:h-4" />
            </Link>
            {backToStoreLink('text-white hover:text-white/70 lg:hidden')}
          </header>

          <section className="pt-6 pb-14 lg:flex lg:max-w-[560px] lg:flex-1 lg:flex-col lg:justify-center lg:py-14">
            <span className="mb-3 inline-block text-xs uppercase tracking-widest text-white/70 lg:mb-4">
              {t('hero.eyebrow')}
            </span>
            <h1 className="mb-3 whitespace-pre-line text-3xl font-bold leading-[1.1] tracking-tighter sm:text-4xl lg:mb-6 lg:text-5xl xl:text-6xl">
              {t(`hero.${heroKey}.title`)}
            </h1>
            <p className="max-w-md text-[15px] leading-relaxed text-white/80 lg:text-lg">
              {t(`hero.${heroKey}.subtitle`)}
            </p>

            <ul className="mt-10 hidden grid-cols-3 gap-6 border-t border-white/20 pt-6 lg:grid">
              {valueProps.map((prop) => (
                <li key={prop.key} className="flex flex-col gap-2">
                  <Icon icon={prop.icon} className="mb-1 h-7 w-7" aria-hidden="true" />
                  <span className="text-sm font-semibold">{tCommon(`valueProps.${prop.key}.title`)}</span>
                  <span className="text-xs text-white/70">{tCommon(`valueProps.${prop.key}.desc`)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Form half: a sheet over the photo on phones, a plain white panel from lg up. */}
      <main className="relative -mt-7 flex flex-1 flex-col rounded-t-[28px] bg-white px-6 pt-7 pb-8 text-neutral-900 lg:mt-0 lg:rounded-none lg:px-12 lg:py-4">
        <div className="hidden justify-end lg:flex">
          {backToStoreLink('text-neutral-600 hover:text-neutral-900')}
        </div>
        <div className="flex flex-1 flex-col lg:justify-center">
          <div className="mx-auto flex w-full max-w-[400px] flex-col gap-6 lg:py-10">
            <AuthCard
              onModeChange={setMode}
              doneLabel={t('buttons.redirecting')}
              onSignedIn={signIn}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AuthPage() {
  const t = useTranslations('auth');
  return (
    <Suspense
      fallback={
        <div className="min-h-dvh flex items-center justify-center bg-[#031426]">
          <div className="text-sm text-white/70">{t('loading')}</div>
        </div>
      }
    >
      <AuthForm />
    </Suspense>
  );
}
