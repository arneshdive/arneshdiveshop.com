'use client';

import { useState, useSyncExternalStore } from 'react';
import { useTranslations } from 'next-intl';
import { Icon } from '@iconify/react';
import { track } from '@/lib/analytics/track';

interface ShareButtonsProps {
  url: string;
  title: string;
  /** What is being shared, for analytics: "product" | "article" | … */
  kind: string;
  className?: string;
}

/**
 * Share row for product and article pages. WhatsApp first: most visitors are
 * Indonesian and on phones, where WhatsApp is how links travel. The native
 * share sheet is offered only where the browser has one.
 */
const noopSubscribe = () => () => {};

export function ShareButtons({ url, title, kind, className = '' }: ShareButtonsProps) {
  const t = useTranslations('share');
  const [copied, setCopied] = useState(false);
  // false on the server and during hydration, then the browser's real answer.
  const canNativeShare = useSyncExternalStore(
    noopSubscribe,
    () => typeof navigator.share === 'function',
    () => false,
  );

  const shareUrl = `${url}${url.includes('?') ? '&' : '?'}utm_source=share&utm_medium=social`;
  const waHref = `https://wa.me/?text=${encodeURIComponent(`${title}\n${shareUrl.replace('utm_medium=social', 'utm_medium=whatsapp')}`)}`;

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl.replace('utm_medium=social', 'utm_medium=copy'));
      setCopied(true);
      track('share', { kind, method: 'copy' });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked (insecure context, permissions); nothing useful to show.
    }
  };

  const onNative = async () => {
    try {
      await navigator.share({ title, url: shareUrl });
      track('share', { kind, method: 'native' });
    } catch {
      // User closed the sheet.
    }
  };

  const btn =
    'inline-flex items-center gap-2 rounded-full border border-neutral-300 px-4 py-2 text-xs font-medium text-neutral-700 transition-colors hover:border-neutral-900 hover:text-neutral-950';

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <span className="mr-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-500">{t('label')}</span>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        className={btn}
        onClick={() => track('share', { kind, method: 'whatsapp' })}
      >
        <Icon icon="ic:baseline-whatsapp" className="h-4 w-4" aria-hidden="true" />
        WhatsApp
      </a>
      <button type="button" onClick={onCopy} className={btn} aria-live="polite">
        <Icon icon={copied ? 'solar:check-circle-linear' : 'solar:link-linear'} className="h-4 w-4" aria-hidden="true" />
        {copied ? t('copied') : t('copy')}
      </button>
      {canNativeShare && (
        <button type="button" onClick={onNative} className={btn}>
          <Icon icon="solar:share-linear" className="h-4 w-4" aria-hidden="true" />
          {t('more')}
        </button>
      )}
    </div>
  );
}
