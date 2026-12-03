export const domesticCouriers = {
  jne: { name: 'JNE', trackingUrl: 'https://www.jne.co.id/index.php/tracking-package' },
  jnt: { name: 'J&T Express', trackingUrl: 'https://www.jet.co.id/track' },
  sicepat: { name: 'SiCepat', trackingUrl: 'https://www.sicepat.com/' },
  idexpress: { name: 'ID Express', trackingUrl: 'https://idexpress.com/' },
  anteraja: { name: 'AnterAja', trackingUrl: 'https://anteraja.id/tracking' },
  pos: { name: 'POS Indonesia', trackingUrl: 'https://www.posindonesia.co.id/id/tracking' },
  tiki: { name: 'TIKI', trackingUrl: 'https://tiki.id/id/track' },
} as const;

export type DomesticCourier = keyof typeof domesticCouriers;

export const domesticCourierCodes = Object.keys(domesticCouriers) as DomesticCourier[];

export function getDomesticCourier(value: string | null | undefined): DomesticCourier | null {
  const code = value?.trim().toLowerCase();
  return code && Object.hasOwn(domesticCouriers, code) ? (code as DomesticCourier) : null;
}
