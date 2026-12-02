import { describe, expect, it } from 'vitest';
import { checkoutFormSchema, getFieldI18nKey } from './checkout';
import { mapAddressToCheckoutFields } from '@/lib/checkout/map-address-to-checkout-fields';
import { getCheckoutSessionKey, type CheckoutData } from '@/lib/store/checkout';

const savedAddress = {
  firstName: 'Wayan',
  lastName: '', // single name - common in Indonesia
  phone: '62812345678', // legacy format still in the DB
  address1: 'Jl. Raya Ubud 5',
  address2: null,
  rajaongkirCityId: '501',
  rajaongkirCityName: 'Ubud, Gianyar, Bali',
  rajaongkirProvince: 'Bali',
  rajaongkirCity: 'Gianyar',
  rajaongkirDistrict: 'Ubud',
  rajaongkirSubdistrict: 'Ubud',
  rajaongkirPostalCode: '80571',
};

const base = {
  email: 'buyer@example.com',
  countryCode: 'ID',
  intlCity: '',
  intlPostalCode: '',
};

describe('checkout form with a saved address', () => {
  it('accepts a single-name recipient with a legacy-format phone', () => {
    const result = checkoutFormSchema.safeParse({ ...base, ...mapAddressToCheckoutFields(savedAddress) });
    expect(result.success).toBe(true);
  });

  it('flags a street address shorter than the server minimum', () => {
    const result = checkoutFormSchema.safeParse({
      ...base, ...mapAddressToCheckoutFields({ ...savedAddress, address1: 'Jl 1' }),
    });
    expect(getFieldI18nKey(result, 'address1')).toBe('shipping.address1TooShort');
  });

  it('still requires a first name', () => {
    const result = checkoutFormSchema.safeParse({
      ...base, ...mapAddressToCheckoutFields({ ...savedAddress, firstName: '' }),
    });
    expect(getFieldI18nKey(result, 'firstName')).toBe('contact.firstNameRequired');
  });
});

describe('getCheckoutSessionKey', () => {
  const data = { ...base, ...mapAddressToCheckoutFields(savedAddress), notes: '', intlState: '' } as unknown as CheckoutData;

  it('changes when the shipping address changes', () => {
    expect(getCheckoutSessionKey({ ...data, address1: 'Jl. Lain 7' })).not.toBe(getCheckoutSessionKey(data));
    expect(getCheckoutSessionKey({ ...data, rajaongkirCityId: '999' })).not.toBe(getCheckoutSessionKey(data));
  });

  it('ignores the shipping method (updated on the existing session instead)', () => {
    expect(getCheckoutSessionKey({ ...data, shippingMethod: 'jne-yes' })).toBe(
      getCheckoutSessionKey({ ...data, shippingMethod: 'jne-regular' })
    );
  });
});
