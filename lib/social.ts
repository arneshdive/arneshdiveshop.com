import { siteConfig } from '@/config/site';

/**
 * The shop's social and marketplace channels, edited in Admin -> Pengaturan
 * (shop_settings columns of the same name) and shown in the footer, Kontak,
 * Tentang Kami, the homepage and the business JSON-LD.
 *
 * A channel left empty in admin falls back to its default below (the links
 * that were hard-coded before this was editable), so nothing disappears from
 * the site just because a field was never filled in. Channels without a
 * default are hidden until set.
 */
export const CHANNEL_KEYS = ['instagram', 'instagramSeller', 'tiktok', 'facebook', 'shopee', 'tokopedia'] as const;
export type ChannelKey = (typeof CHANNEL_KEYS)[number];

type ChannelDef = {
  label: string;
  kind: 'social' | 'marketplace';
  icon: string;
  /** Hostnames a pasted URL may use (www. is ignored). */
  hosts: string[];
  /** Turns a bare handle into a full URL. */
  fromHandle: (handle: string) => string;
  default?: string;
};

export const CHANNELS: Record<ChannelKey, ChannelDef> = {
  instagram: {
    label: `Instagram · ${siteConfig.name}`,
    kind: 'social',
    icon: 'mdi:instagram',
    hosts: ['instagram.com'],
    fromHandle: (h) => `https://www.instagram.com/${h}`,
    default: siteConfig.links.instagram,
  },
  instagramSeller: {
    label: `Instagram · ${siteConfig.sellerName}`,
    kind: 'social',
    icon: 'mdi:instagram',
    hosts: ['instagram.com'],
    fromHandle: (h) => `https://www.instagram.com/${h}`,
    default: siteConfig.links.haesteInstagram,
  },
  tiktok: {
    label: 'TikTok',
    kind: 'social',
    icon: 'ic:baseline-tiktok',
    hosts: ['tiktok.com'],
    fromHandle: (h) => `https://www.tiktok.com/@${h}`,
  },
  facebook: {
    label: 'Facebook',
    kind: 'social',
    icon: 'mdi:facebook',
    hosts: ['facebook.com', 'fb.com'],
    fromHandle: (h) => `https://www.facebook.com/${h}`,
  },
  shopee: {
    label: 'Shopee',
    kind: 'marketplace',
    icon: 'simple-icons:shopee',
    hosts: ['shopee.co.id'],
    fromHandle: (h) => `https://shopee.co.id/${h}`,
    default: siteConfig.links.shopee,
  },
  tokopedia: {
    label: 'Tokopedia',
    kind: 'marketplace',
    icon: 'simple-icons:tokopedia',
    hosts: ['tokopedia.com'],
    fromHandle: (h) => `https://www.tokopedia.com/${h}`,
    default: siteConfig.links.tokopedia,
  },
};

const hostOf = (url: URL) => url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');

/**
 * Admin input -> stored value. Accepts a full link or a bare handle
 * ("@arnesh.official", "arnesh.official"). Empty -> null (use the default).
 * Returns { error } for a link to the wrong site, so a Tokopedia link can't
 * end up behind the Shopee button.
 */
export function normalizeChannelInput(key: ChannelKey, input: unknown): { value: string | null } | { error: string } {
  const def = CHANNELS[key];
  const raw = typeof input === 'string' ? input.trim() : '';
  if (!raw) return { value: null };

  if (/^https?:\/\//i.test(raw) || raw.includes('.')) {
    // Looks like a link (with or without https://), but handles like
    // "arnesh.official" also contain a dot: only treat it as a link when the
    // part before the first "/" is a known host.
    const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    try {
      const url = new URL(candidate);
      if (def.hosts.includes(hostOf(url))) {
        url.protocol = 'https:';
        return { value: url.toString().replace(/\/$/, '') };
      }
      if (/^https?:\/\//i.test(raw) || raw.includes('/')) {
        return { error: `Link ${def.label} harus dari ${def.hosts[0]}` };
      }
    } catch {
      if (/^https?:\/\//i.test(raw)) return { error: `Link ${def.label} tidak valid` };
    }
  }

  const handle = raw.replace(/^@/, '');
  if (!/^[A-Za-z0-9._-]{1,100}$/.test(handle)) {
    return { error: `Isi ${def.label} dengan link lengkap atau username` };
  }
  return { value: def.fromHandle(handle) };
}

export type ResolvedChannel = {
  key: ChannelKey;
  label: string;
  kind: 'social' | 'marketplace';
  icon: string;
  url: string;
  /** "@arnesh.official" style text for places that show the handle. */
  handle: string;
};

function handleOf(url: string) {
  try {
    const first = new URL(url).pathname.split('/').filter(Boolean)[0] ?? '';
    return first ? `@${first.replace(/^@/, '')}` : '';
  } catch {
    return '';
  }
}

/** Channels to show, in display order: the saved link, else the default; unset ones are left out. */
export function resolveChannels(saved: Partial<Record<ChannelKey, string | null>>): ResolvedChannel[] {
  return CHANNEL_KEYS.flatMap((key) => {
    const def = CHANNELS[key];
    const url = saved[key]?.trim() || def.default;
    if (!url) return [];
    return [{ key, label: def.label, kind: def.kind, icon: def.icon, url, handle: handleOf(url) }];
  });
}
