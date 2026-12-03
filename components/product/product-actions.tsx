'use client';

import { useState, useEffect, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Icon } from '@iconify/react';
import { useCartToast } from '@/lib/hooks/use-cart-toast';
import { AnimatedButton } from '@/components/ui/animated-button';
import { WishlistButton } from '@/components/product/wishlist-button';
import { useCartStore } from '@/lib/store/cart';
import { track } from '@/lib/analytics/track';
import { useShopWhatsapp } from '@/components/contact/shop-contact-context';
import { whatsappUrl, SITE_DOMAIN } from '@/lib/contact/whatsapp';
import { getVariantOptionGroups, findMatchingVariant } from '@/lib/utils/variant-selection';
import type { VariantOptionDefinition } from '@/lib/utils/variant-selection';

interface Variant {
  id: string;
  name: string;
  options: Record<string, string>;
  priceCents: number | null;
  isActive: boolean;
}

interface ProductActionsProps {
  productId: string;
  productName: string;
  productUrl: string;
  variants: Variant[];
  variantOptions?: VariantOptionDefinition[];
  basePriceCents: number;
  compareAtPriceCents: number | null;
  isActive: boolean;
  onPriceChange?: (priceInfo: { priceCents: number | null; compareAtPriceCents: number | null }) => void;
}

export function ProductActions({ 
  productId,
  productName,
  productUrl,
  variants = [],
  variantOptions,
  basePriceCents,
  compareAtPriceCents,
  isActive,
  onPriceChange,
}: ProductActionsProps) {
  const t = useTranslations('product');
  const tContact = useTranslations('contact');
  const whatsapp = useShopWhatsapp();
  const [quantity, setQuantity] = useState(1);
  // Track selected option values per dimension instead of a single variant id.
  // This lets multi-dimensional variants (e.g. stiffness × size) combine
  // correctly instead of one dimension's click overwriting the other.
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(() => {
    const firstActiveVariant = variants.find(v => v.isActive);
    return firstActiveVariant ? { ...firstActiveVariant.options } : {};
  });
  const [added, setAdded] = useState(false);
  
  const cartToast = useCartToast();
  const addItem = useCartStore((state) => state.addItem);
  const isLoading = useCartStore((state) => state.isLoading);

  // Derive the currently selected variant from the option-value combination.
  const selectedVariant = useMemo(
    () => findMatchingVariant(variants, selectedOptions),
    [variants, selectedOptions],
  );
  const selectedVariantId = selectedVariant?.id;

  const handleAddToCart = async () => {
    if (added || isLoading) return;
    
    setAdded(true);
    
    const result = await addItem(productId, selectedVariantId, quantity);

    if (result.success) {
      track('add_to_cart', { productId, variantId: selectedVariantId ?? '', quantity });
      cartToast.added();
      setTimeout(() => setAdded(false), 2000);
    } else {
      setAdded(false);
      cartToast.failed();
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(q => q - 1);
    }
  };

  const increaseQuantity = () => {
    if (quantity < 99) {
      setQuantity(q => q + 1);
    }
  };

  // Get selected variant price
  const currentPriceCents = selectedVariant?.priceCents ?? basePriceCents;
  
  // Notify parent of price changes
  useEffect(() => {
    if (onPriceChange) {
      onPriceChange({ 
        priceCents: currentPriceCents, 
        compareAtPriceCents: selectedVariant ? null : compareAtPriceCents 
      });
    }
  }, [currentPriceCents, selectedVariant, compareAtPriceCents, onPriceChange]);
  
  // The WhatsApp question names the product and the options picked so far,
  // so the shop can answer without asking "which one?".
  const pickedOptions = Object.values(selectedOptions).filter(Boolean).join(', ');
  const whatsappHref = whatsapp
    ? whatsappUrl(
        whatsapp,
        tContact('productMessage', {
          site: SITE_DOMAIN,
          product: pickedOptions ? `${productName} (${pickedOptions})` : productName,
          url: productUrl,
        }),
      )
    : null;

  // Group option values by dimension for rendering
  const variantOptionGroups = useMemo(
    () => getVariantOptionGroups(variants, variantOptions),
    [variants, variantOptions],
  );

  return (
    <>
      {/* Variant Selection */}
      {variantOptionGroups.map((group) => (
        <div key={group.name} className="mb-6">
          <p className="text-sm uppercase tracking-widest text-neutral-600 font-medium mb-3">
            {group.name}{selectedVariant ? '' : <span className="text-red-500 ml-1">*</span>}
          </p>
          <div className="flex flex-wrap gap-3">
            {group.values.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() =>
                  setSelectedOptions((prev) => ({ ...prev, [group.name]: value }))
                }
                className={`min-w-[48px] h-12 px-4 rounded-md border text-sm font-medium transition-colors ${
                  selectedOptions[group.name] === value
                    ? 'border-neutral-900 bg-neutral-900 text-white'
                    : 'border-neutral-300 hover:border-neutral-900'
                }`}
              >
                {value}
              </button>
            ))}
          </div>
        </div>
      ))}

      {/* Quantity */}
      <div className="mb-6">
        <p className="text-sm uppercase tracking-widest text-neutral-600 font-medium mb-3">{t('quantityLabel')}</p>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={decreaseQuantity}
            disabled={quantity <= 1}
            className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center hover:bg-neutral-900 hover:text-white hover:border-neutral-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-lg leading-none">−</span>
          </button>
          <span className="w-8 text-center font-medium">{quantity}</span>
          <button
            type="button"
            onClick={increaseQuantity}
            disabled={quantity >= 99}
            className="w-9 h-9 rounded-full border border-neutral-200 flex items-center justify-center hover:bg-neutral-900 hover:text-white hover:border-neutral-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-lg leading-none">+</span>
          </button>
        </div>
      </div>

      {/* Stock Status */}
      {isActive ? (
        <p className="text-sm text-green-600 mb-6 flex items-center gap-2">
          <Icon icon="solar:check-circle-linear" className="w-4 h-4" />
          {t('inStock')}
        </p>
      ) : (
        <p className="text-sm text-red-600 mb-6 flex items-center gap-2">
          <Icon icon="solar:close-circle-linear" className="w-4 h-4" />
          {t('outOfStock')}
        </p>
      )}

      {/* Actions */}
      <div className={`flex gap-3 ${whatsappHref ? 'mb-3' : 'mb-8'}`}>
        <AnimatedButton
          className="flex-1 h-[54px] text-base"
          onClick={handleAddToCart}
          disabled={!isActive || added || isLoading}
        >
          {added ? (
            <span className="flex items-center gap-2">
              <Icon icon="solar:check-circle-linear" className="w-5 h-5" />
              {t('added')}!
            </span>
          ) : isLoading ? (
            t('addingToCart')
          ) : (
            t('addToCart')
          )}
        </AnimatedButton>
        <WishlistButton productId={productId} productName={productName} variant="pdp" />
      </div>

      {/* Ask on WhatsApp: secondary to Add to Cart, for size/fit/shipping questions */}
      {whatsappHref && (
        <div className="mb-8" data-contact-location="product_page" data-contact-product={productName}>
          <AnimatedButton asChild variant="outline" className="w-full h-[54px] text-base">
            <a href={whatsappHref} target="_blank" rel="noopener noreferrer">
              <Icon icon="mdi:whatsapp" className="w-5 h-5 text-[#25D366]" />
              {tContact('askOnWhatsapp')}
            </a>
          </AnimatedButton>
        </div>
      )}
    </>
  );
}
