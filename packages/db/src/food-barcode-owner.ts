import { eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import * as schema from './schema/index.ts';

type Transaction = Pick<NodePgDatabase<typeof schema>, 'delete' | 'update'>;

/** What happens to the product that has the barcode when a new product takes it over. */
export const barcodeOwnerActions = ['detach', 'delete'] as const;
export type BarcodeOwnerAction = (typeof barcodeOwnerActions)[number];

/** Frees the barcode; barcodes are unique, so this runs before the new product is inserted. */
export async function detachFoodBarcode(tx: Transaction, productId: string) {
  await tx
    .update(schema.foodProducts)
    .set({ barcode: null, updatedAt: new Date() })
    .where(eq(schema.foodProducts.id, productId));
}

/**
 * Deletes a product that a new one replaces. Recipes move to the new product, because an
 * ingredient reads its nutrition from there. Food logs keep their own values.
 */
export async function deleteReplacedFoodProduct(tx: Transaction, oldId: string, newId: string) {
  await tx
    .update(schema.recipeIngredients)
    .set({ productId: newId })
    .where(eq(schema.recipeIngredients.productId, oldId));
  await tx.delete(schema.foodProducts).where(eq(schema.foodProducts.id, oldId));
}
