'use client';

import { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { toast } from 'sonner';
import { AnimatedButton } from '@/components/ui/animated-button';
import { FieldLabel, Input, Select, Textarea, baseInputStyles } from '@/components/admin/input';
import { PhoneInput } from '@/components/ui/phone-input';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { COUNTRIES } from '@/lib/shipping/countries';
import { domesticCourierCodes, domesticCouriers } from '@/lib/shipping/couriers';
import { FormCardSkeleton, PageHeader } from '@/components/admin/skeletons';
import { CHANNELS, CHANNEL_KEYS, type ChannelKey } from '@/lib/social';

interface RajaongkirCity {
  id: string;
  name: string;
  type: string;
  province: string;
  city?: string;
  district?: string;
  fullName: string;
}

interface ShopSettingsData {
  storeName: string;
  email: string;
  phone: string;
  whatsapp: string;
  businessHours: string;
  orderNotificationEmails: string;
  rajaongkirCityId: string | null;
  rajaongkirCityName: string | null;
  originPostalCode: string | null;
  originCountryCode: string;
  activeCouriers: string[];
}

type SettingsForm = ShopSettingsData & Record<ChannelKey, string>;

const emptyChannels = Object.fromEntries(CHANNEL_KEYS.map((key) => [key, ''])) as Record<ChannelKey, string>;

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsForm>({
    storeName: '',
    email: '',
    phone: '',
    whatsapp: '',
    businessHours: '',
    orderNotificationEmails: '',
    rajaongkirCityId: null,
    rajaongkirCityName: null,
    originPostalCode: null,
    originCountryCode: 'ID',
    activeCouriers: ['jne', 'jnt', 'sicepat'],
    ...emptyChannels,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [cities, setCities] = useState<RajaongkirCity[]>([]);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const [citySearch, setCitySearch] = useState('');
  const [showCityDropdown, setShowCityDropdown] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Toggle courier on/off
  const toggleCourier = (code: string) => {
    setSettings(prev => {
      const isActive = prev.activeCouriers.includes(code);

      // Prevent unchecking the last courier
      if (isActive && prev.activeCouriers.length === 1) {
        toast.error('Minimal 1 kurir harus aktif');
        return prev;
      }

      return {
        ...prev,
        activeCouriers: isActive
          ? prev.activeCouriers.filter(c => c !== code)
          : [...prev.activeCouriers, code],
      };
    });
  };

  // Fetch settings on mount
  useEffect(() => {
    async function fetchSettings() {
      try {
        const response = await fetch('/api/admin/settings');
        if (response.ok) {
          const data = await response.json();
          setSettings({
            storeName: data.storeName || '',
            email: data.email || '',
            phone: data.phone || '',
            whatsapp: data.whatsapp || '',
            businessHours: data.businessHours || '',
            orderNotificationEmails: (data.orderNotificationEmails || '').split(',').filter(Boolean).join(', '),
            rajaongkirCityId: data.rajaongkirCityId || null,
            rajaongkirCityName: data.rajaongkirCityName || null,
            originPostalCode: data.originPostalCode || null,
            originCountryCode: data.originCountryCode || 'ID',
            activeCouriers: data.activeCouriers || ['jne', 'jnt', 'sicepat'],
            ...Object.fromEntries(CHANNEL_KEYS.map((key) => [key, data[key] || ''])) as Record<ChannelKey, string>,
          });
          if (data.rajaongkirCityName) {
            setCitySearch(data.rajaongkirCityName);
          }
        }
      } catch (error) {
        console.error('Error fetching settings:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchSettings();
  }, []);

  // Fetch cities from local cache
  const fetchCities = async (search: string) => {
    if (!search.trim()) {
      setCities([]);
      return;
    }
    
    setIsLoadingCities(true);
    try {
      const response = await fetch(`/api/shipping/cities?search=${encodeURIComponent(search)}`);
      if (response.ok) {
        const data = await response.json();
        setCities(data.cities || []);
      }
    } catch (error) {
      console.error('Error fetching cities:', error);
    } finally {
      setIsLoadingCities(false);
    }
  };

  // Debounced city search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (showCityDropdown) {
        fetchCities(citySearch);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [citySearch, showCityDropdown]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      
      if (response.ok) {
        // Usernames come back as full links (lib/social normalizes them)
        const saved = await response.json();
        setSettings((prev) => ({
          ...prev,
          ...Object.fromEntries(CHANNEL_KEYS.map((key) => [key, saved[key] || ''])) as Record<ChannelKey, string>,
        }));
        toast.success('Pengaturan berhasil disimpan');
      } else {
        const data = await response.json();
        toast.error(data.error || 'Gagal menyimpan pengaturan');
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Terjadi kesalahan saat menyimpan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCitySelect = (city: { id: string; name: string; type: string; province: string; city?: string; district?: string; fullName: string }) => {
    setSettings(prev => ({
      ...prev,
      rajaongkirCityId: city.id,
      rajaongkirCityName: city.fullName,
    }));
    setCitySearch(city.fullName);
    setShowCityDropdown(false);
  };

  const handleDeleteLocation = () => {
    setSettings(prev => ({ ...prev, rajaongkirCityId: null, rajaongkirCityName: null }));
    setCitySearch('');
    setShowDeleteDialog(false);
    toast.success('Lokasi berhasil dihapus');
  };

  if (isLoading) {
    return (
      <div className="pb-8">
        <div className="flex items-center justify-between mb-8">
          <PageHeader title="Pengaturan" subtitle="Kelola informasi toko dan preferensi" />
        </div>
        <div className="space-y-6" role="status" aria-label="Memuat pengaturan">
          <FormCardSkeleton fields={4} />
          <FormCardSkeleton fields={3} />
          <FormCardSkeleton fields={2} />
        </div>
      </div>
    );
  }

  return (
    <div className="pb-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-neutral-900">Pengaturan</h1>
          <p className="text-sm text-neutral-500 mt-1">Kelola informasi toko dan preferensi</p>
        </div>
        <AnimatedButton type="submit" form="settings-form" size="xs" disabled={isSaving}>
          {isSaving ? 'Menyimpan...' : 'Simpan'}
        </AnimatedButton>
      </div>

      <form id="settings-form" onSubmit={handleSave} className="space-y-6">
        {/* Shop Information */}
        <div className="bg-white rounded-xl p-6 space-y-4">
          <h2 className="text-base font-medium tracking-tight text-neutral-900">Informasi Toko</h2>

          <Input
            label="Nama toko"
            value={settings.storeName}
            onChange={(e) => setSettings({ ...settings, storeName: e.target.value })}
            placeholder="Nama toko Anda"
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Email"
              type="email"
              value={settings.email}
              onChange={(e) => setSettings({ ...settings, email: e.target.value })}
              placeholder="email@tokoanda.com"
            />
            <div>
              <FieldLabel htmlFor="settings-phone">Telepon</FieldLabel>
              <PhoneInput
                id="settings-phone"
                radius="lg"
                value={settings.phone}
                onChange={(phone) => setSettings({ ...settings, phone })}
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel htmlFor="settings-whatsapp">WhatsApp</FieldLabel>
              <PhoneInput
                id="settings-whatsapp"
                radius="lg"
                value={settings.whatsapp}
                onChange={(whatsapp) => setSettings({ ...settings, whatsapp })}
              />
            </div>
          </div>

          <Textarea
            label="Email penerima notifikasi pesanan"
            value={settings.orderNotificationEmails}
            onChange={(e) => setSettings({ ...settings, orderNotificationEmails: e.target.value })}
            placeholder="admin@tokoanda.com, gudang@tokoanda.com"
            rows={2}
          />
          <p className="-mt-2 text-xs text-neutral-500">
            Dapat email setiap ada pesanan yang sudah dibayar. Pisahkan dengan koma. Kalau kosong, email dikirim ke semua admin.
          </p>

          <Textarea
            label="Jam operasional"
            value={settings.businessHours}
            onChange={(e) => setSettings({ ...settings, businessHours: e.target.value })}
            placeholder="Senin – Jumat: 09:00 – 17:00 WIB&#10;Sabtu: 09:00 – 14:00 WIB&#10;Minggu: Tutup"
            rows={4}
            maxLength={200}
          />
        </div>

        {/* Social media & marketplaces */}
        <div className="bg-white rounded-xl p-6 space-y-4">
          <div>
            <h2 className="text-base font-medium tracking-tight text-neutral-900">Media Sosial & Marketplace</h2>
            <p className="text-sm text-neutral-500 mt-1">
              Tampil di footer, halaman Kontak, dan Tentang Kami, dan setiap kliknya tercatat di Analitik. Isi dengan link lengkap atau username.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {CHANNEL_KEYS.map((key) => {
              const channel = CHANNELS[key];
              return (
                <div key={key}>
                  <Input
                    label={channel.label}
                    inputMode="url"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={settings[key]}
                    onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
                    placeholder={channel.default ?? 'Link atau @username'}
                  />
                  <p className="text-xs text-neutral-400 mt-1.5">
                    {channel.default ? 'Kosong = pakai link bawaan' : 'Kosong = tidak ditampilkan'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Shipping Origin */}
        <div className="bg-white rounded-xl p-6 space-y-4">
          <h2 className="text-base font-medium tracking-tight text-neutral-900">Lokasi Pengiriman</h2>
          <p className="text-sm text-neutral-500">
            Pilih kota asal pengiriman untuk menghitung ongkos kirim
          </p>

          <div className="relative">
            <FieldLabel htmlFor="settings-origin-city">Kota Asal</FieldLabel>
            
            {settings.rajaongkirCityId ? (
              <div className="space-y-3">
                <div className="p-4 bg-neutral-50 rounded-lg">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-10 h-10 bg-neutral-200 rounded-lg flex items-center justify-center">
                      <Icon icon="solar:map-point-bold" className="w-5 h-5 text-neutral-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium leading-relaxed">
                        {settings.rajaongkirCityName}
                      </p>
                      <p className="text-xs text-neutral-400 mt-1 font-mono">
                        ID: {settings.rajaongkirCityId}
                      </p>
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDeleteDialog(true)}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 transition-colors cursor-pointer"
                >
                  <Icon icon="solar:trash-bin-trash-linear" className="w-4 h-4" />
                  Hapus Lokasi
                </button>
              </div>
            ) : (
              <div className="relative">
                <div className="relative">
                  <Icon icon="solar:magnifer-linear" className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400" />
                  <input
                    id="settings-origin-city"
                    type="text"
                    value={citySearch}
                    onChange={(e) => {
                      setCitySearch(e.target.value);
                      setShowCityDropdown(true);
                    }}
                    onFocus={() => setShowCityDropdown(true)}
                    placeholder="Cari kota atau kabupaten..."
                    className={`${baseInputStyles} pl-12`}
                  />
                  {isLoadingCities && (
                    <Icon icon="solar:spinner" className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 animate-spin text-neutral-400" />
                  )}
                </div>

                {/* City Dropdown */}
                {showCityDropdown && cities.length > 0 && (
                  <div className="absolute z-10 w-full mt-1 bg-white border border-neutral-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                    {cities.map((city) => (
                      <button
                        key={city.id}
                        type="button"
                        onClick={() => handleCitySelect(city)}
                        className="w-full px-4 py-3 text-left text-sm hover:bg-neutral-50 border-b border-neutral-100 last:border-0"
                      >
                        <p className="font-medium text-neutral-900">{city.name}</p>
                        <p className="text-xs text-neutral-500">{city.fullName}</p>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* International Shipping Origin (FedEx) */}
        <div className="bg-white rounded-xl p-6 space-y-4">
          <h2 className="text-base font-medium tracking-tight text-neutral-900">Asal Pengiriman Internasional</h2>
          <p className="text-sm text-neutral-500">
            Dipakai untuk menghitung ongkos kirim internasional (FedEx). Kosongkan jika belum melayani pengiriman ke luar negeri.
          </p>

          <div className="grid sm:grid-cols-2 gap-4">
            <Input
              label="Kode Pos"
              value={settings.originPostalCode ?? ''}
              onChange={(e) => setSettings({ ...settings, originPostalCode: e.target.value })}
              placeholder="80227"
            />
            <Select
              label="Negara Asal"
              value={settings.originCountryCode}
              onChange={(e) => setSettings({ ...settings, originCountryCode: e.target.value })}
            >
              {COUNTRIES.map((country) => (
                <option key={country.code} value={country.code}>{country.name}</option>
              ))}
            </Select>
          </div>
        </div>

        {/* Active Couriers */}
        <div className="bg-white rounded-xl p-6 space-y-4">
          <h2 className="text-base font-medium tracking-tight text-neutral-900">Kurir Pengiriman</h2>
          <p className="text-sm text-neutral-500">
            Pilih kurir yang tersedia untuk pelanggan
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {domesticCourierCodes.map((code) => {
              const isActive = settings.activeCouriers.includes(code);
              return (
                <label
                  key={code}
                  className={
                    `flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    isActive
                      ? 'border-neutral-900 bg-neutral-50'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`
                  }
                >
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={() => toggleCourier(code)}
                    className="w-4 h-4 rounded border-neutral-300 text-neutral-900 focus:ring-neutral-900"
                  />
                  <span className={`text-sm font-medium ${isActive ? 'text-neutral-900' : 'text-neutral-500'}`}>
                    {domesticCouriers[code].name}
                  </span>
                </label>
              );
            })}
          </div>

          <p className="text-xs text-neutral-400">
            💡 Minimal 1 kurir harus aktif
          </p>
        </div>

      </form>

      {/* Delete Location Dialog */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={handleDeleteLocation}
        title="Hapus Lokasi"
        message="Apakah Anda yakin ingin menghapus lokasi pengiriman? Anda perlu mengatur ulang untuk menghitung ongkir."
        confirmText="Hapus"
        variant="danger"
      />
    </div>
  );
}
