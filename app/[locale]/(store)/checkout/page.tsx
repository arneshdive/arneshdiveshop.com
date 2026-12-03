'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { EmptyCart } from '@/components/cart/empty-cart';
import { Link, useRouter } from '@/i18n/navigation';
import { usePathname } from 'next/navigation';
import { Icon } from '@iconify/react';
import { toast } from 'sonner';
import { AnimatedButton } from '@/components/ui/animated-button';
import { ContactForm } from '@/components/checkout/contact-form';
import { ShippingAddressForm } from '@/components/checkout/shipping-address-form';
import { ShippingMethodSelector } from '@/components/checkout/shipping-method-selector';
import { SavedAddressSelector } from '@/components/checkout/saved-address-selector';
import { OrderSummaryCard } from '@/components/checkout/order-summary-card';
import { CheckoutOtpDialog } from '@/components/checkout/checkout-otp-dialog';
import { CheckoutMobileBar } from '@/components/checkout/checkout-mobile-bar';
import { USPSection } from '@/components/layout/usp-section';
import { useCartStore, useCartSync } from '@/lib/store/cart';
import { useCheckoutStore, getCheckoutSessionKey } from '@/lib/store/checkout';
import { checkoutFormSchema } from '@/lib/validations/checkout';
import { track } from '@/lib/analytics/track';
import { INTERNATIONAL_SHIPPING_ENABLED } from '@/lib/shipping/countries';

export default function CheckoutPage() {
  const router = useRouter();
  // Full path incl. locale prefix - the auth page redirects to it verbatim.
  const pathname = usePathname();
  const t = useTranslations('checkout');

  // Sync cart on mount
  useCartSync();
  
  const { items, getTotalCents } = useCartStore();
  const { data, setField, setData, setTouched } = useCheckoutStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  // Signed-out shopper used an email that already has an account -> verify it
  // with an emailed code before paying (server answers 409 LOGIN_REQUIRED).
  const [isOtpOpen, setIsOtpOpen] = useState(false);
  const [verifiedByOtp, setVerifiedByOtp] = useState(false);
  const [paymentProvider, setPaymentProvider] = useState<'midtrans' | 'paypal'>('midtrans');

  // Shipping destination determines payment currency, same as established
  // commerce platforms tie market/currency to the shipping country - Indonesia
  // pays via Midtrans (IDR), any other country pays via PayPal (USD). This is
  // not a free, independent choice: exactly one is ever selectable.
  const isDomesticShipping = data.countryCode === 'ID';
  const canPayWithMidtrans = isDomesticShipping;
  const canPayWithPaypal = !isDomesticShipping && items.length > 0 && items.every(
    (item) => (item.variant?.priceCentsUsd ?? item.product.priceCentsUsd) != null
  );

  // Keep the selected payment provider in sync with whichever one the
  // destination country actually allows, rather than leaving an unpayable
  // option selected. Only switches TO a provider that is actually payable -
  // if neither is (e.g. international address selected but the cart has no
  // USD-priced items yet), leave the state as-is instead of oscillating
  // between the two on every render.
  useEffect(() => {
    if (paymentProvider === 'midtrans' && !canPayWithMidtrans && canPayWithPaypal) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPaymentProvider('paypal');
    } else if (paymentProvider === 'paypal' && !canPayWithPaypal && canPayWithMidtrans) {
      setPaymentProvider('midtrans');
    }
  }, [canPayWithMidtrans, canPayWithPaypal, paymentProvider]);

  // International shipping is off: a country picked on an earlier visit
  // (persisted in localStorage) must not carry over into an order.
  useEffect(() => {
    if (!INTERNATIONAL_SHIPPING_ENABLED && data.countryCode !== 'ID') {
      setData({ countryCode: 'ID', country: 'Indonesia', shippingMethod: '', shippingCostCents: null });
    }
  }, [data.countryCode, setData]);

  type CheckoutViewer = 'loading' | 'guest' | 'logged-in';
  const [viewer, setViewer] = useState<CheckoutViewer>('loading');

  // Detect login state once on mount. Any failure (network error, 401,
  // 500) fails open to the guest view - checkout must never be blocked
  // by this check.
  useEffect(() => {
    let isCancelled = false;

    async function detectViewer() {
      try {
        const response = await fetch('/api/account/profile');
        if (!response.ok) {
          if (!isCancelled) setViewer('guest');
          return;
        }

        const result = await response.json();
        if (isCancelled) return;

        setField('email', result.profile.email);
        setViewer('logged-in');
      } catch {
        if (!isCancelled) setViewer('guest');
      }
    }

    detectViewer();

    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validateForm = useCallback((): { isValid: boolean; missingFields: string[]; missingKeys: string[] } => {
    const result = checkoutFormSchema.safeParse(data);
    if (result.success) return { isValid: true, missingFields: [], missingKeys: [] };

    const fieldLabels: Record<string, string> = {
      email: t('validation.fieldEmail'),
      phone: t('validation.fieldPhone'),
      firstName: t('validation.fieldFirstName'),
      lastName: t('validation.fieldLastName'),
      rajaongkirCityId: t('validation.fieldDestination'),
      intlCity: t('validation.fieldIntlCity'),
      intlPostalCode: t('validation.fieldIntlPostalCode'),
      address1: t('validation.fieldAddress'),
    };
    const missingFields = [
      ...new Set(
        result.error.issues
          .map((issue) => fieldLabels[issue.path[0] as string])
          .filter((label): label is string => Boolean(label))
      ),
    ];

    const missingKeys = [...new Set(result.error.issues.map((issue) => String(issue.path[0])))];

    return { isValid: false, missingFields, missingKeys };
  }, [data, t]);

  type SubmitOptions = {
    /** Redirect this tab instead of opening a new one (after the OTP step,
     *  where there's no click left to open a tab without a popup blocker). */
    sameTab?: boolean;
  };

  const handleSubmit = async (provider: 'midtrans' | 'paypal', opts: SubmitOptions = {}) => {
    const { isValid, missingFields, missingKeys } = validateForm();
    if (!isValid) {
      // Which fields stop people at the pay button (Admin -> Analitik).
      track('checkout_blocked', { fields: missingKeys.join(',') });
      toast.error(t('validation.incompleteTitle'), {
        description: t('validation.incompleteDescription', { fields: missingFields.join(', ') }),
      });
      // Show every field's error and bring the first one into view - on a
      // phone the pay button sits in the bottom bar, far from the form.
      const touchable = ['email', 'phone', 'firstName', 'lastName', 'address1', 'rajaongkirCityId', 'intlCity', 'intlPostalCode'] as const;
      for (const key of missingKeys) {
        if ((touchable as readonly string[]).includes(key)) setTouched(key as (typeof touchable)[number]);
      }
      const first = missingKeys
        .map((key) => document.getElementById(`checkout-field-${key}`))
        .filter((el): el is HTMLElement => el !== null)
        .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top)[0];
      if (first) {
        first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        first.querySelector<HTMLElement>('input, textarea, select')?.focus({ preventScroll: true });
      }
      return;
    }

    setIsSubmitting(true);
    track('checkout_started', { itemCount: items.length, totalCents: getTotalCents() });

    // Open new tab synchronously (before async operations) to avoid popup blockers
    const paymentTab = opts.sameTab ? null : window.open('', '_blank');
    if (paymentTab) {
      paymentTab.document.write(`<html><head><title>${t('paymentTab.title')}</title></head><body style="display:flex;align-items:center;justify-content:center;height:100vh;margin:0;font-family:system-ui,sans-serif;color:#666;"><p>${t('paymentTab.processing')}</p></body></html>`);
    }

    try {
      // Reuse the existing checkout session only if it was created with the
      // exact contact/address now on screen (so a retry after a failed payment
      // reuses the same order). Any change -> fresh session, otherwise the
      // order would ship to the previously entered/selected address.
      const sessionKey = getCheckoutSessionKey(data);
      let sessionId = data.checkoutSessionKey === sessionKey ? data.checkoutSessionId : null;
      if (!sessionId) {
        const createResponse = await fetch('/api/checkout/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: data.email,
            phone: data.phone,
            fullName: `${data.firstName} ${data.lastName}`.trim(),
            // Street address
            address1: data.address1,
            address2: data.address2,
            notes: data.notes,
            countryCode: data.countryCode,
            // RajaOngkir destination (domestic)
            rajaongkirCityId: data.rajaongkirCityId,
            rajaongkirCityName: data.rajaongkirCityName,
            rajaongkirProvince: data.rajaongkirProvince,
            rajaongkirCity: data.rajaongkirCity,
            rajaongkirDistrict: data.rajaongkirDistrict,
            rajaongkirSubdistrict: data.rajaongkirSubdistrict,
            rajaongkirPostalCode: data.rajaongkirPostalCode,
            // Generic city/province/postalCode - domestic mirrors RajaOngkir,
            // international uses the plain city/state/postal code fields
            city: data.countryCode === 'ID' ? (data.rajaongkirCity || data.rajaongkirDistrict) : data.intlCity,
            province: data.countryCode === 'ID' ? data.rajaongkirProvince : data.intlState,
            postalCode: data.countryCode === 'ID' ? data.rajaongkirPostalCode : data.intlPostalCode,
            shippingMethod: data.shippingMethod,
          }),
        });

        if (!createResponse.ok) {
          const error = await createResponse.json();
          if (error.code === 'LOGIN_REQUIRED') {
            paymentTab?.close();
            setIsSubmitting(false);
            setIsOtpOpen(true);
            return;
          }
          throw new Error(error.error || t('errors.createSessionFailed'));
        }

        const createResult = await createResponse.json();
        sessionId = createResult.checkoutSession.id as string;
        setData({ checkoutSessionId: sessionId, checkoutSessionKey: sessionKey });
      }

      // Ensure shipping method is updated
      const shippingUpdateResponse = await fetch('/api/checkout/', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shippingMethod: data.shippingMethod }),
      });

      if (!shippingUpdateResponse.ok) {
        // Cached session is stale - drop it so the next click starts fresh
        // instead of repeatedly failing against a dead session id.
        setField('checkoutSessionId', null);
        throw new Error(t('errors.staleSession'));
      }

      // Create payment transaction
      const paymentResponse = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkoutSessionId: sessionId, provider }),
      });

      if (!paymentResponse.ok) {
        const error = await paymentResponse.json();
        if (error.code === 'LOGIN_REQUIRED') {
          setData({ checkoutSessionId: null, checkoutSessionKey: null });
          paymentTab?.close();
          setIsSubmitting(false);
          setIsOtpOpen(true);
          return;
        }
        if (paymentResponse.status === 400 || paymentResponse.status === 404) {
          // Session is invalid/already paid, not a transient failure -
          // reusing it again would just fail the same way.
          setField('checkoutSessionId', null);
        }
        throw new Error(error.error || t('errors.createPaymentFailed'));
      }

      const paymentResult = await paymentResponse.json();
      const { redirectUrl } = paymentResult.data;

      // The order now holds these items and the server emptied the cart -
      // mirror that locally, and forget the session so the next checkout
      // (with new items) starts fresh. Unpaid orders are paid from
      // "Pesanan Saya", not by checking out again.
      useCartStore.setState({ items: [] });
      setData({ checkoutSessionId: null, checkoutSessionKey: null });

      // No tab (same-tab mode, or the popup was blocked): go to the payment
      // page right here - before, a blocked popup meant the shopper never
      // saw the payment page at all.
      if (!paymentTab) {
        window.location.assign(redirectUrl);
        return;
      }

      // Navigate the payment tab to Midtrans
      paymentTab.location.href = redirectUrl;

      toast.success(t('toast.paymentOpenedTitle'), {
        description: t('toast.paymentOpenedDescription'),
      });
      router.push('/account');
    } catch (error) {
      console.error('Checkout error:', error);
      toast.error(t('toast.errorTitle'), {
        description: error instanceof Error ? error.message : t('toast.genericRetry'),
      });
      // Close the payment tab if there was an error
      if (paymentTab) {
        paymentTab.close();
      }
      setIsSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <section className="relative bg-neutral-100 pt-24 pb-12 lg:pt-32 lg:pb-16">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
            <div className="text-center">
              <span className="inline-block text-xs uppercase tracking-widest text-neutral-500 mb-3">
                {t('title')}
              </span>
              <h1 className="text-4xl lg:text-6xl font-bold tracking-tighter mb-4">
                {t('title')}
              </h1>
            </div>
          </div>
        </section>
        <section className="py-12 lg:py-16">
          <EmptyCart />
        </section>
      </>
    );
  }

  return (
    <>
      {/* Compact title like the cart's: the form should start in the first screen */}
      <section className="pt-8 lg:pt-12">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <h1 className="text-3xl lg:text-5xl font-bold tracking-tighter">
            {t('title')}
          </h1>
        </div>
      </section>

      <section className="pt-6 pb-8 lg:pt-10 lg:pb-16">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          <div className="flex flex-col lg:flex-row gap-16">
            <div className="flex-1">
              {viewer === 'logged-in' ? (
                <SavedAddressSelector />
              ) : (
                <>
                  <ContactForm />
                  {viewer === 'guest' && !verifiedByOtp && (
                    <p className="-mt-2 mb-10 rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-600">
                      {t('savedAddress.loginHint')}{' '}
                      <Link
                        href={`/auth?redirect=${encodeURIComponent(pathname)}`}
                        className="font-medium text-neutral-900 underline underline-offset-2"
                      >
                        {t('savedAddress.login')}
                      </Link>
                    </p>
                  )}
                  <ShippingAddressForm />
                </>
              )}
              <ShippingMethodSelector checkoutSessionId={data.checkoutSessionId} />

              {/* Phones pay from the bottom bar (CheckoutMobileBar) */}
              <div className="mt-8 hidden lg:block">
                <AnimatedButton
                  onClick={() => handleSubmit(paymentProvider)}
                  disabled={isSubmitting}
                  className="w-full py-4 text-base"
                >
                  {isSubmitting
                    ? t('processingPayment')
                    : paymentProvider === 'paypal' ? t('payPaypal') : t('payLocal')} <Icon icon="solar:arrow-right-linear" className="w-5 h-5" />
                </AnimatedButton>
              </div>
            </div>

            {/* Phones see the summary in the bottom bar's drawer instead */}
            <div className="hidden lg:block lg:w-[480px]">
              <OrderSummaryCard
                selectedProvider={paymentProvider}
                onSelectProvider={setPaymentProvider}
                canPayWithMidtrans={canPayWithMidtrans}
                canPayWithPaypal={canPayWithPaypal}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <hr className="border-neutral-200" />
      </div>

      <CheckoutMobileBar
        onPay={() => handleSubmit(paymentProvider)}
        isSubmitting={isSubmitting}
        payLabel={paymentProvider === 'paypal' ? t('payPaypal') : t('payLocal')}
        summary={
          <OrderSummaryCard
            embedded
            selectedProvider={paymentProvider}
            onSelectProvider={setPaymentProvider}
            canPayWithMidtrans={canPayWithMidtrans}
            canPayWithPaypal={canPayWithPaypal}
          />
        }
      />

      <CheckoutOtpDialog
        email={data.email}
        isOpen={isOtpOpen}
        onClose={() => setIsOtpOpen(false)}
        onVerified={async () => {
          setIsOtpOpen(false);
          setVerifiedByOtp(true);
          // Signed in now, and the server merged the guest cart into the
          // account's cart. Reload it: if the account already had items, the
          // cart changed and the shopper must see that before paying.
          // Otherwise go straight to payment (this tab - no click left to
          // open a new one without a popup blocker).
          const signature = (list: typeof items) =>
            list.map((i) => `${i.productId}|${i.variantId ?? ''}|${i.quantity}`).sort().join(',');
          const before = signature(useCartStore.getState().items);
          useCartStore.setState({ isSynced: false, isLoading: false });
          await useCartStore.getState().checkAuthAndSync();
          if (signature(useCartStore.getState().items) !== before) {
            toast.info(t('otp.cartChanged'));
            return;
          }
          handleSubmit(paymentProvider, { sameTab: true });
        }}
      />

      <section className="relative z-10 -mb-16 lg:-mb-20">
        <USPSection />
      </section>
    </>
  );
}
