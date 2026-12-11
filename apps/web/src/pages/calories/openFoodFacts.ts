import { type } from 'arktype';

const openFoodFactsNumberType = type('number | string.numeric.parse | null').pipe((value) =>
  value !== null && Number.isFinite(value) && value >= 0 ? value : null,
);
const urlType = type('string.url');
const openFoodFactsImageUrlType = type('string | null').pipe((value) => {
  if (value === null) return null;
  const normalized = value.trim();
  return normalized && urlType.allows(normalized) ? normalized : null;
});
const openFoodFactsProductType = type({
  'product_name?': 'string | null',
  'brands?': 'string | null',
  'image_url?': openFoodFactsImageUrlType,
  'product_quantity?': openFoodFactsNumberType,
  'product_quantity_unit?': 'string | null',
  'nutriments?': {
    'energy-kcal_100g?': openFoodFactsNumberType,
    'proteins_100g?': openFoodFactsNumberType,
    'fat_100g?': openFoodFactsNumberType,
    'carbohydrates_100g?': openFoodFactsNumberType,
    'saturated-fat_100g?': openFoodFactsNumberType,
    'salt_100g?': openFoodFactsNumberType,
    'sodium_100g?': openFoodFactsNumberType,
    'fiber_100g?': openFoodFactsNumberType,
  },
});
const openFoodFactsResponseType = type({ product: openFoodFactsProductType });

type OpenFoodFactsApiProduct = typeof openFoodFactsProductType.infer;
export type OpenFoodFactsProduct = {
  barcode: string;
  name: string;
  imageUrl: string | null;
  productSizeGrams: number | null;
  kcalPer100g: number;
  proteinPer100g: number | null;
  fatPer100g: number | null;
  carbsPer100g: number | null;
  saturatedFatPer100g: number | null;
  saltPer100g: number | null;
  fiberPer100g: number | null;
};

/** EU labels print salt; sodium-only labels (e.g. US) convert with the EU factor of 2.5. */
const SALT_PER_SODIUM = 2.5;

function saltPer100g(nutriments: OpenFoodFactsApiProduct['nutriments']): number | null {
  const salt = nutriments?.salt_100g ?? null;
  if (salt !== null) return salt;
  const sodium = nutriments?.sodium_100g ?? null;
  return sodium === null ? null : Math.round(sodium * SALT_PER_SODIUM * 100) / 100;
}

function withBrand(name: string, brand: string | null | undefined) {
  const normalizedBrand = normalizeText(brand);
  return normalizedBrand ? `${name} (${normalizedBrand})` : name;
}

function normalizeText(value: string | null | undefined): string | null {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

/** Converts the subset of an Open Food Facts product that Veles stores. */
function parseProduct(
  product: OpenFoodFactsApiProduct,
  barcode: string,
): OpenFoodFactsProduct | null {
  const name = normalizeText(product.product_name);
  const kcalPer100g = product.nutriments?.['energy-kcal_100g'] ?? null;

  if (name === null || kcalPer100g === null) return null;

  const quantityUnit = normalizeText(product.product_quantity_unit)?.toLowerCase();

  return {
    barcode,
    name: withBrand(name, product.brands),
    imageUrl: normalizeText(product.image_url),
    productSizeGrams: quantityUnit === 'g' ? (product.product_quantity ?? null) : null,
    kcalPer100g,
    proteinPer100g: product.nutriments?.proteins_100g ?? null,
    fatPer100g: product.nutriments?.fat_100g ?? null,
    carbsPer100g: product.nutriments?.carbohydrates_100g ?? null,
    saturatedFatPer100g: product.nutriments?.['saturated-fat_100g'] ?? null,
    saltPer100g: saltPer100g(product.nutriments),
    fiberPer100g: product.nutriments?.fiber_100g ?? null,
  };
}

/** Keeps a slow Open Food Facts response from holding the barcode lookup. */
const OPEN_FOOD_FACTS_TIMEOUT_MS = 8_000;

/** Looks up a barcode using Open Food Facts v3, falling back to v2. */
export async function getOpenFoodFactsProduct(
  barcode: string,
): Promise<OpenFoodFactsProduct | null> {
  const requestedFields = [
    'product_name',
    'brands',
    'image_url',
    // Include the source quantity so OFF also returns its derived quantity fields.
    'quantity',
    'product_quantity',
    'product_quantity_unit',
    'nutriments',
  ].join(',');
  const endpoints = [
    `https://world.openfoodfacts.org/api/v3/product/${encodeURIComponent(barcode)}.json?fields=${requestedFields}`,
    `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(barcode)}.json?fields=${requestedFields}`,
  ];

  for (const endpoint of endpoints) {
    try {
      const response = await fetch(endpoint, {
        headers: { accept: 'application/json' },
        signal: AbortSignal.timeout(OPEN_FOOD_FACTS_TIMEOUT_MS),
      });
      if (!response.ok) continue;

      const parsedResponse = openFoodFactsResponseType(await response.json());
      if (parsedResponse instanceof type.errors) continue;

      const product = parseProduct(parsedResponse.product, barcode);
      if (product !== null) return product;
    } catch {
      continue;
    }
  }

  return null;
}
