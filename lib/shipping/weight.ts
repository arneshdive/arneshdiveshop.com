/** Used when a product has no weight set; keep in step with the admin form's placeholder. */
export const DEFAULT_PRODUCT_WEIGHT_GRAMS = 500;

export interface WeighableItem {
  quantity: number;
  product?: { weightGrams?: number | null } | null;
}

/** Weight of ONE unit of the item, in grams. */
export function unitWeightGrams(item: WeighableItem): number {
  return item.product?.weightGrams ?? DEFAULT_PRODUCT_WEIGHT_GRAMS;
}

/** Total package weight in grams: every unit of every item, added up. */
export function totalWeightGrams(items: WeighableItem[]): number {
  return items.reduce((total, item) => total + unitWeightGrams(item) * item.quantity, 0);
}

/** Couriers bill per whole kg, rounded up, with a 1 kg floor. */
export function billableKg(grams: number): number {
  return Math.max(1, Math.ceil(grams / 1000));
}
