'use client';

import { useEffect, useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils/cn';
import { useCheckoutStore } from '@/lib/store/checkout';
import { AddressForm } from '@/components/account/address-form';
import { mapAddressToCheckoutFields } from '@/lib/checkout/map-address-to-checkout-fields';
import { checkoutFormSchema } from '@/lib/validations/checkout';
import { formatPhone } from '@/lib/phone';

interface Address {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  address1: string;
  address2: string | null;
  rajaongkirCityId: string;
  rajaongkirCityName: string | null;
  rajaongkirProvince: string | null;
  rajaongkirCity: string | null;
  rajaongkirDistrict: string | null;
  rajaongkirSubdistrict: string | null;
  rajaongkirPostalCode: string | null;
  isDefault: boolean;
}

// Saved addresses are always Indonesian (RajaOngkir). Reset the destination
// country too: a country picked earlier as a guest is persisted in the store,
// and without this the checkout kept asking for an international city/postcode
// that the saved-address view has no field for.
const DOMESTIC_DESTINATION = {
  countryCode: 'ID',
  country: 'Indonesia',
  intlCity: '',
  intlState: '',
  intlPostalCode: '',
} as const;

// Address fields cleared while the shopper is typing a new/edited address, so
// "Bayar" can't silently go ahead with the previously selected address.
const EMPTY_ADDRESS = {
  firstName: '',
  lastName: '',
  phone: '',
  address1: '',
  address2: '',
  rajaongkirCityId: null,
  rajaongkirCityName: null,
  rajaongkirProvince: null,
  rajaongkirCity: null,
  rajaongkirDistrict: null,
  rajaongkirSubdistrict: null,
  rajaongkirPostalCode: null,
};

export function SavedAddressSelector() {
  const t = useTranslations('checkout');
  const { data, setData } = useCheckoutStore();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const selectAddress = useCallback((address: Address) => {
    setSelectedId(address.id);
    setData({ ...mapAddressToCheckoutFields(address), ...DOMESTIC_DESTINATION });
  }, [setData]);

  // Whether a saved address has everything checkout needs (e.g. an old
  // address saved with a malformed phone). Incomplete ones get an "Ubah"
  // prompt instead of leaving the shopper stuck.
  const isComplete = useCallback(
    (address: Address) =>
      checkoutFormSchema.safeParse({
        ...data,
        ...mapAddressToCheckoutFields(address),
        ...DOMESTIC_DESTINATION,
        // email comes from the account, not the address
        email: data.email || 'placeholder@example.com',
      }).success,
    [data]
  );

  const openForm = (address: Address | null) => {
    setError(null);
    setData(EMPTY_ADDRESS);
    if (address) setEditingAddress(address);
    else setIsAddingNew(true);
  };

  const closeForm = () => {
    setIsAddingNew(false);
    setEditingAddress(null);
    const previous = addresses.find((a) => a.id === selectedId) ?? addresses[0];
    if (previous) selectAddress(previous);
  };

  // Load saved addresses on mount
  useEffect(() => {
    let isCancelled = false;

    async function loadAddresses() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch('/api/addresses');
        if (!response.ok) throw new Error(t('savedAddress.errors.loadFailed'));

        const result = await response.json();
        const fetchedAddresses: Address[] = result.addresses || [];

        if (isCancelled) return;

        setAddresses(fetchedAddresses);

        if (fetchedAddresses.length === 0) {
          setData(EMPTY_ADDRESS);
          setIsAddingNew(true);
        } else {
          // Prefer the address this checkout was already using (e.g. back
          // from Midtrans without paying, or just typed before signing in);
          // switching to the default address there silently changed the
          // destination and created a second order.
          const current = useCheckoutStore.getState().data;
          const norm = (v: string | null | undefined) => (v ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
          const inUse = fetchedAddresses.find(
            (a) =>
              !!current.rajaongkirCityId &&
              a.rajaongkirCityId === current.rajaongkirCityId &&
              norm(a.address1) === norm(current.address1)
          );
          const defaultAddress = fetchedAddresses.find((a) => a.isDefault) ?? fetchedAddresses[0]!;
          selectAddress(inUse ?? defaultAddress);
        }
      } catch (err) {
        if (!isCancelled) {
          // Don't let an address left over in browser storage be paid for
          // without being shown.
          setData(EMPTY_ADDRESS);
          setError(err instanceof Error ? err.message : t('savedAddress.errors.loadFailed'));
        }
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    }

    loadAddresses();

    return () => {
      isCancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSaveAddress = async (addressData: Partial<Address>) => {
    setIsSaving(true);
    setError(null);
    const editing = editingAddress;

    try {
      const response = await fetch(editing ? `/api/addresses/${editing.id}` : '/api/addresses', {
        method: editing ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addressData),
      });

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.error || t('savedAddress.errors.saveFailed'));
      }

      const result = await response.json();
      const saved: Address = result.address;

      setAddresses((prev) =>
        editing ? prev.map((a) => (a.id === saved.id ? saved : a)) : [saved, ...prev]
      );
      selectAddress(saved);
      setIsAddingNew(false);
      setEditingAddress(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : t('savedAddress.errors.saveFailed'));
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="pb-8 mb-8 border-b border-neutral-200">
        <h2 className="text-lg font-semibold tracking-tight mb-6">{t('shipping.title')}</h2>
        <div className="flex items-center gap-2 text-neutral-500 text-sm py-4">
          <Icon icon="solar:spinner-linear" className="w-5 h-5 animate-spin" />
          {t('savedAddress.loading')}
        </div>
      </div>
    );
  }

  if (isAddingNew || editingAddress) {
    return (
      <div className="pb-8 mb-8 border-b border-neutral-200">
        <h2 className="text-lg font-semibold tracking-tight mb-6">{t('shipping.title')}</h2>
        {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
        <AddressForm
          key={editingAddress?.id ?? 'new'}
          initialData={editingAddress}
          onSave={handleSaveAddress}
          onCancel={closeForm}
        />
        <p className="text-sm text-neutral-500 mt-3">
          {isSaving ? t('savedAddress.saving') : t('savedAddress.saveFirst')}
        </p>
      </div>
    );
  }

  return (
    <div className="pb-8 mb-8 border-b border-neutral-200">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold tracking-tight">{t('shipping.title')}</h2>
        <button
          type="button"
          onClick={() => openForm(null)}
          className="text-sm font-medium text-neutral-600 hover:text-neutral-900 transition-colors inline-flex items-center gap-1.5"
        >
          <Icon icon="solar:add-circle-linear" className="w-4 h-4" />
          {t('savedAddress.addNew')}
        </button>
      </div>

      {error && <p className="text-sm text-red-500 mb-4">{error}</p>}

      <div className="space-y-3">
        {addresses.map((address) => {
          const isSelected = selectedId === address.id;
          const complete = isComplete(address);
          const locationParts = [
            address.rajaongkirSubdistrict,
            address.rajaongkirDistrict,
            address.rajaongkirCity,
          ].filter(Boolean);
          const location = locationParts.length > 0
            ? locationParts.join(', ')
            : address.rajaongkirCityName || '';

          return (
            <label
              key={address.id}
              className={cn(
                'flex items-start gap-4 p-4 border-2 rounded-xl cursor-pointer transition-colors',
                isSelected ? 'border-neutral-900 bg-neutral-50' : 'border-neutral-200 hover:bg-neutral-50'
              )}
            >
              <input
                type="radio"
                name="savedAddress"
                checked={isSelected}
                onChange={() => selectAddress(address)}
                className="sr-only"
              />
              <div
                className={cn(
                  'mt-1 w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-colors',
                  isSelected ? 'border-neutral-900' : 'border-neutral-300'
                )}
              >
                {isSelected && <div className="w-2 h-2 rounded-full bg-neutral-900" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                    {address.name}
                  </span>
                  {address.isDefault && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600">
                      <span className="w-1.5 h-1.5 bg-neutral-900 rounded-full" />
                      {t('savedAddress.defaultBadge')}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      openForm(address);
                    }}
                    className="ml-auto text-xs font-medium text-neutral-500 hover:text-neutral-900 underline underline-offset-2"
                  >
                    {t('savedAddress.edit')}
                  </button>
                </div>
                <p className="font-medium text-sm">{`${address.firstName} ${address.lastName}`.trim()}</p>
                <p className="text-sm text-neutral-500">{formatPhone(address.phone)}</p>
                <p className="text-sm text-neutral-600 leading-relaxed">
                  {address.address1}
                  {address.address2 && <>, {address.address2}</>}
                  <br />
                  {location}
                  {address.rajaongkirPostalCode && <> {address.rajaongkirPostalCode}</>}
                </p>
                {!complete && (
                  <p className="mt-2 text-xs text-red-500 flex items-center gap-1.5">
                    <Icon icon="solar:danger-circle-linear" className="w-4 h-4 shrink-0" />
                    {t('savedAddress.incomplete')}
                  </p>
                )}
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
}
