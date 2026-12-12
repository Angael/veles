import { inArray, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { foodProducts } from '../schema/calories.schema.ts';
import type * as schema from '../schema/index.ts';
import { foodProductExtraNutrients } from './food-product-extra-nutrients.ts';
import { foodProductSeeds, retiredFoodProductSeedKeys } from './food-products.ts';

/**
 * Makes the shared catalog match `foodProductSeeds`: adds missing seeds and deletes retired ones.
 * Existing nutrient values and products with edited macros are preserved. Safe to run on every deploy.
 */
export async function syncFoodProductSeeds(db: NodePgDatabase<typeof schema>) {
  return db.transaction(async (tx) => {
    // Serialize simultaneous syncs, for example two worker containers during a deploy.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(18522, 1)`);

    const adopted = await adoptUnkeyedSeedRows(tx);

    const inserted = await tx
      .insert(foodProducts)
      .values(
        foodProductSeeds.map(({ category: _category, name_en, name_pl, ...seed }) => ({
          ...seed,
          ...foodProductExtraNutrients[seed.seedKey],
          name: name_en,
          namePl: name_pl,
        })),
      )
      .onConflictDoNothing({ target: foodProducts.seedKey })
      .returning({ id: foodProducts.id });

    const backfilled = await backfillSeedNutrients(tx);

    const removed =
      retiredFoodProductSeedKeys.length > 0
        ? await tx
            .delete(foodProducts)
            .where(inArray(foodProducts.seedKey, retiredFoodProductSeedKeys))
            .returning({ id: foodProducts.id })
        : [];

    return {
      adopted: adopted.rowCount ?? 0,
      inserted: inserted.length,
      backfilled: backfilled.rowCount ?? 0,
      removed: removed.length,
    };
  });
}

/** Fill missing seed nutrients only while the saved macros still match the source product. */
function backfillSeedNutrients(tx: Pick<NodePgDatabase<typeof schema>, 'execute'>) {
  const rows = foodProductSeeds.flatMap((seed) => {
    const extra = foodProductExtraNutrients[seed.seedKey];
    if (!extra) return [];
    return [
      sql`(${seed.seedKey}::text, ${seed.name_en}::text, ${seed.name_pl}::text, ${seed.kcalPer100gHundredths}::integer, ${seed.proteinPer100gHundredths}::integer, ${seed.fatPer100gHundredths}::integer, ${seed.carbsPer100gHundredths}::integer, ${extra.saturatedFatPer100gHundredths}::integer, ${extra.saltPer100gHundredths}::integer, ${extra.fiberPer100gHundredths}::integer)`,
    ];
  });
  return tx.execute(sql`
    WITH source(seed_key, name_en, name_pl, kcal, protein, fat, carbs, saturated_fat, salt, fiber) AS (VALUES ${sql.join(rows, sql`, `)})
    UPDATE food_product p SET
      saturated_fat_per_100g_hundredths = COALESCE(p.saturated_fat_per_100g_hundredths, source.saturated_fat::integer),
      salt_per_100g_hundredths = COALESCE(p.salt_per_100g_hundredths, source.salt::integer),
      fiber_per_100g_hundredths = COALESCE(p.fiber_per_100g_hundredths, source.fiber::integer)
    FROM source
    WHERE (p.seed_key = source.seed_key OR (p.seed_key IS NULL AND p.barcode IS NULL AND p.name IN (source.name_en, source.name_pl)))
      AND p.kcal_per_100g_hundredths = source.kcal
      AND p.protein_per_100g_hundredths IS NOT DISTINCT FROM source.protein
      AND p.fat_per_100g_hundredths IS NOT DISTINCT FROM source.fat
      AND p.carbs_per_100g_hundredths IS NOT DISTINCT FROM source.carbs
      AND ((p.saturated_fat_per_100g_hundredths IS NULL AND source.saturated_fat IS NOT NULL)
        OR (p.salt_per_100g_hundredths IS NULL AND source.salt IS NOT NULL)
        OR (p.fiber_per_100g_hundredths IS NULL AND source.fiber IS NOT NULL))
  `);
}

/**
 * Gives a seed key to rows seeded before keys existed, matched by English or Polish name.
 * Without this the first sync would insert duplicates. Remove it once prod rows have keys.
 */
function adoptUnkeyedSeedRows(tx: Pick<NodePgDatabase<typeof schema>, 'execute'>) {
  const seeds = sql.join(
    foodProductSeeds.map((seed) => sql`(${seed.seedKey}, ${seed.name_en}, ${seed.name_pl})`),
    sql`, `,
  );

  return tx.execute(sql`
    WITH seed (seed_key, name_en, name_pl) AS (VALUES ${seeds}),
    candidate AS (
      SELECT DISTINCT ON (seed.seed_key) seed.seed_key, product.id
      FROM seed
      JOIN food_product product
        ON product.seed_key IS NULL
        AND product.barcode IS NULL
        AND product.name IN (seed.name_en, seed.name_pl)
      WHERE NOT EXISTS (SELECT 1 FROM food_product keyed WHERE keyed.seed_key = seed.seed_key)
      ORDER BY seed.seed_key, product.id
    )
    UPDATE food_product
    SET seed_key = candidate.seed_key
    FROM candidate
    WHERE food_product.id = candidate.id
  `);
}
