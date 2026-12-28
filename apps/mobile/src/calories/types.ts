import type { CalorieFood } from '@/pages/calories/calories.api';

export type FoodCategory = NonNullable<CalorieFood['category']>;
export type FoodUnit = CalorieFood['unit'];
/** What happens to the product that already has the barcode of a new one. */
export type BarcodeOwnerAction = 'delete' | 'detach';
