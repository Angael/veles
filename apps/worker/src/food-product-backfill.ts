import { setTimeout as delay } from 'node:timers/promises';
import { foodProducts } from '@veles/db/schema';
import { and, eq, isNotNull, isNull, or, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type * as schema from '@veles/db/schema';

type Nutriments = Record<string, unknown>;

function numberValue(value: unknown): number | null {
  let number = NaN;
  if (typeof value === 'number') number = value;
  if (typeof value === 'string' && value.trim()) number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : null;
}

/** Only use current label data when its basic nutrition still agrees with the saved product. */
function matchesProduct(nutrients: Nutriments, product: typeof foodProducts.$inferSelect) {
  const pairs: [number | null, string, number][] = [
    [product.kcalPer100gHundredths, 'energy-kcal_100g', 2],
    [product.proteinPer100gHundredths, 'proteins_100g', 0.5],
    [product.fatPer100gHundredths, 'fat_100g', 0.5],
    [product.carbsPer100gHundredths, 'carbohydrates_100g', 0.5],
  ];
  return pairs.every(([saved, key, tolerance]) => {
    if (saved === null) return true;
    const value = numberValue(nutrients[key]);
    return value !== null && Math.abs(saved / 100 - value) <= Math.max(tolerance, value * 0.02);
  });
}

/** Backfill barcode products from Open Food Facts without replacing user-entered values. */
export function createFoodProductBackfill(db: NodePgDatabase<typeof schema>) {
  return async (signal: AbortSignal) => {
    const products = await db
      .select()
      .from(foodProducts)
      .where(
        and(
          isNotNull(foodProducts.barcode),
          or(
            isNull(foodProducts.saturatedFatPer100gHundredths),
            isNull(foodProducts.saltPer100gHundredths),
            isNull(foodProducts.fiberPer100gHundredths),
          ),
        ),
      );
    let updated = 0;
    for (const product of products) {
      if (signal.aborted) break;
      try {
        const response = await fetch(
          `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(product.barcode ?? '')}.json?fields=nutriments`,
          {
            headers: { 'User-Agent': 'Veles/1.0 (food product nutrient backfill)' },
            signal: AbortSignal.any([signal, AbortSignal.timeout(8000)]),
          },
        );
        if (!response.ok) continue;
        const body: unknown = await response.json();
        if (
          !body ||
          typeof body !== 'object' ||
          !('product' in body) ||
          !body.product ||
          typeof body.product !== 'object' ||
          !('nutriments' in body.product) ||
          !body.product.nutriments ||
          typeof body.product.nutriments !== 'object'
        )
          continue;
        const nutrients: Nutriments = Object.fromEntries(Object.entries(body.product.nutriments));
        if (!matchesProduct(nutrients, product)) continue;
        const sodium = numberValue(nutrients.sodium_100g);
        const salt = numberValue(nutrients.salt_100g) ?? (sodium === null ? null : sodium * 2.5);
        const hundredths = (value: number | null) =>
          value === null ? null : Math.round(value * 100);
        const values = {
          saturatedFatPer100gHundredths:
            product.saturatedFatPer100gHundredths ??
            hundredths(numberValue(nutrients['saturated-fat_100g'])),
          saltPer100gHundredths: product.saltPer100gHundredths ?? hundredths(salt),
          fiberPer100gHundredths:
            product.fiberPer100gHundredths ?? hundredths(numberValue(nutrients.fiber_100g)),
        };
        if (
          values.saturatedFatPer100gHundredths === product.saturatedFatPer100gHundredths &&
          values.saltPer100gHundredths === product.saltPer100gHundredths &&
          values.fiberPer100gHundredths === product.fiberPer100gHundredths
        )
          continue;
        const rows = await db
          .update(foodProducts)
          .set(values)
          .where(
            and(
              eq(foodProducts.id, product.id),
              sql`${foodProducts.barcode} IS NOT DISTINCT FROM ${product.barcode}`,
              sql`${foodProducts.kcalPer100gHundredths} IS NOT DISTINCT FROM ${product.kcalPer100gHundredths}`,
              sql`${foodProducts.proteinPer100gHundredths} IS NOT DISTINCT FROM ${product.proteinPer100gHundredths}`,
              sql`${foodProducts.fatPer100gHundredths} IS NOT DISTINCT FROM ${product.fatPer100gHundredths}`,
              sql`${foodProducts.carbsPer100gHundredths} IS NOT DISTINCT FROM ${product.carbsPer100gHundredths}`,
              sql`${foodProducts.saturatedFatPer100gHundredths} IS NOT DISTINCT FROM ${product.saturatedFatPer100gHundredths}`,
              sql`${foodProducts.saltPer100gHundredths} IS NOT DISTINCT FROM ${product.saltPer100gHundredths}`,
              sql`${foodProducts.fiberPer100gHundredths} IS NOT DISTINCT FROM ${product.fiberPer100gHundredths}`,
            ),
          )
          .returning({ id: foodProducts.id });
        updated += rows.length;
      } catch (error) {
        console.warn('food product backfill lookup failed', {
          productId: product.id,
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      } finally {
        await delay(1100, undefined, { signal }).catch(() => undefined);
      }
    }
    console.info('food product barcode backfill finished', { checked: products.length, updated });
  };
}
