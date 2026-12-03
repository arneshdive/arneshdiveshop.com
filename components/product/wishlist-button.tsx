'use client';

import { Icon } from '@iconify/react';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils/cn';
import { useWishlist } from '@/lib/hooks/use-wishlist';

interface WishlistButtonProps {
  productId: string;
  productName: string;
  /** `pdp`: the square button beside "Tambah ke Keranjang". `card`: the round one on a product card's photo. */
  variant: 'pdp' | 'card';
  className?: string;
}

export function WishlistButton({ productId, productName, variant, className }: WishlistButtonProps) {
  const t = useTranslations('wishlist');
  const { saved, toggle } = useWishlist(productId);

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={saved ? t('removeLabel', { name: productName }) : t('saveLabel', { name: productName })}
      onClick={(e) => {
        // On a card the button sits inside the product link's area.
        e.preventDefault();
        e.stopPropagation();
        toggle();
      }}
      className={cn(
        'flex shrink-0 items-center justify-center transition-colors',
        variant === 'pdp' &&
          'h-[54px] w-[54px] rounded-[6px] border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground',
        variant === 'card' &&
          'h-10 w-10 rounded-full bg-white/90 text-neutral-900 shadow-sm backdrop-blur hover:bg-white',
        className
      )}
    >
      <Icon
        icon={saved ? 'solar:heart-bold' : 'solar:heart-linear'}
        className={cn('h-5 w-5 transition-transform active:scale-90', saved && 'text-red-500')}
        aria-hidden="true"
      />
    </button>
  );
}
