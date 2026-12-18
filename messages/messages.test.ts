import { describe, expect, it } from 'vitest';
import id from './id.json';
import en from './en.json';
import es from './es.json';
import fr from './fr.json';
import ja from './ja.json';

function leafPaths(value: unknown, prefix = ''): string[] {
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, child]) => leafPaths(child, prefix ? `${prefix}.${key}` : key));
  }
  return [prefix];
}

// A key missing from one language makes next-intl throw on that page, so the
// order pages' keys must exist in every language.
describe('order page messages', () => {
  const scopes = ['progress', 'shippingDetails', 'confirmReceived'] as const;
  for (const scope of scopes) {
    it(`has the same ${scope} keys in every language`, () => {
      const reference = leafPaths(id.account.orders.detail[scope]).sort();
      for (const [name, locale] of Object.entries({ en, es, fr, ja })) {
        expect(leafPaths(locale.account.orders.detail[scope]).sort(), name).toEqual(reference);
      }
    });
  }
});
