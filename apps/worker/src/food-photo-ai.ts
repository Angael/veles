import type { FoodPhotoScanFailure } from '@veles/db/food-photo-scan-retry';
import { type FoodProductUnit, foodProductUnits } from '@veles/db/seed/food-products';

export type AiConfig = {
  apiKey: string;
  /** OpenAI-compatible base URL, e.g. `https://openrouter.ai/api/v1`. */
  baseUrl: string;
  model: string;
};

export type FoodPhotoImage = { dataUrl: string };

type Nutrition = {
  kcalPer100g: number;
  proteinPer100g: number | null;
  fatPer100g: number | null;
  carbsPer100g: number | null;
  saturatedFatPer100g: number | null;
  saltPer100g: number | null;
  fiberPer100g: number | null;
};

export type FoodPhotoResult = Nutrition & {
  name: string;
  unit: FoodProductUnit;
  /** Weight of one unit, e.g. the net weight of the package. */
  productSizeGrams: number | null;
  /** Index of the photo that best shows the product. */
  coverPhotoIndex: number;
};

/** A failure with a reason the user can be told. */
export class FoodPhotoScanError extends Error {
  readonly failure: FoodPhotoScanFailure;

  constructor(failure: FoodPhotoScanFailure, message: string, options?: ErrorOptions) {
    super(message, options);
    this.failure = failure;
  }
}

function requestFailure(status: number): FoodPhotoScanFailure {
  if (status === 429) return 'busy';
  // Bad key, no credit left, or no access to the model.
  if (status === 401 || status === 402 || status === 403) return 'account';
  return 'unavailable';
}

const requestTimeoutMs = 90_000;

const photosPrompt = `You read photos of one food product for a calorie diary.
The photos come in any order. They can show the front, the back, the nutrition table, the ingredients, or food without a package. Combine what you can read from all of them.
Return ONLY one JSON object:
{"food": true, "name": string, "unit": "package"|"piece"|"slice"|"serving", "unitGrams": number|null, "coverPhoto": number, "nutritionTableVisible": boolean, "kcalPer100g": number|null, "proteinPer100g": number|null, "fatPer100g": number|null, "carbsPer100g": number|null, "saturatedFatPer100g": number|null, "saltPer100g": number|null, "fiberPer100g": number|null}
Rules:
- Nutrition values are per 100 g (or 100 ml). If the label only shows per serving, convert to per 100 g.
- If kJ and kcal are both shown, use kcal. Never return kJ.
- "saturatedFatPer100g" is the "of which saturates" / "w tym kwasy tłuszczowe nasycone" row under fat.
- "saltPer100g" is salt ("sól"). If the label shows only sodium, return sodium × 2.5. Watch for mg: 400 mg is 0.4 g.
- "fiberPer100g" is fiber ("błonnik"). Return null for any row the label does not show; never return 0 for a missing row.
- "nutritionTableVisible": true only if a nutrition table is readable. If false, return null for all nutrition values. Do not guess them.
- "name": short product name with brand, in the language printed on the package. For food without a package use a plain name in Polish, e.g. "Banan".
- "unit": what one portion of this product is. Use "package" for packaged products, "piece" for single items such as a fruit or an egg, "slice" for sliced food, "serving" otherwise.
- "unitGrams": weight of one unit. For "package" use the printed net weight of the whole package. For food without a package use a typical weight of one item. Use null if unknown.
- "coverPhoto": number of the photo, starting at 1, that best shows what the product looks like.
- If the photos show no food, return {"food": false, "reason": string}.`;

const lookupPrompt = `You look up typical nutrition values of a food for a calorie diary. Use web search.
Return ONLY one JSON object:
{"kcalPer100g": number, "proteinPer100g": number|null, "fatPer100g": number|null, "carbsPer100g": number|null, "saturatedFatPer100g": number|null, "saltPer100g": number|null, "fiberPer100g": number|null}
Values are per 100 g (or 100 ml). Never return kJ.
Salt is in grams; if a source gives only sodium, return sodium × 2.5. Use null for a value you cannot find.`;

type ChatMessage = { role: 'system' | 'user'; content: unknown };

/** Sends one request to an OpenAI-compatible chat API and returns the answer text. */
async function chat(
  config: AiConfig,
  request: { messages: ChatMessage[]; webSearch?: boolean },
  signal: AbortSignal,
) {
  const response = await fetchAnswer(`${config.baseUrl.replace(/\/$/, '')}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
      'X-Title': 'Veles',
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0,
      // Reasoning shares this budget with the answer; a tight one can leave the answer empty.
      max_tokens: 4000,
      reasoning: { effort: 'low' },
      response_format: { type: 'json_object' },
      ...(request.webSearch ? { plugins: [{ id: 'web', max_results: 3 }] } : {}),
      messages: request.messages,
    }),
    signal: AbortSignal.any([signal, AbortSignal.timeout(requestTimeoutMs)]),
  });

  if (!response.ok) {
    throw new FoodPhotoScanError(
      requestFailure(response.status),
      `AI request failed: ${response.status} ${response.text.slice(0, 300)}`,
    );
  }

  const body = parseJsonObject(response.text) as {
    choices?: { finish_reason?: string | null; message?: { content?: string | null } }[];
    error?: { code?: number; message?: string };
  };
  // OpenRouter reports a provider that fails after the headers were sent as 200 with an error.
  if (body.error) {
    throw new FoodPhotoScanError(
      requestFailure(body.error.code ?? 0),
      `AI request failed: ${body.error.code} ${body.error.message}`,
    );
  }
  const choice = body.choices?.[0];
  const content = choice?.message?.content;
  if (!content) {
    throw new FoodPhotoScanError(
      'unreadable',
      `AI answer is empty (${choice?.finish_reason ?? 'no finish reason'})`,
    );
  }
  return content;
}

/** Reads the whole answer; timeouts and network errors count as an unavailable AI. */
async function fetchAnswer(url: string, init: RequestInit) {
  try {
    const response = await fetch(url, init);
    return { ok: response.ok, status: response.status, text: await response.text() };
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'unknown error';
    throw new FoodPhotoScanError('unavailable', `AI request failed: ${detail}`, { cause: error });
  }
}

/**
 * Reads everything it can from the photos. Web search is a paid extra, so a second text-only
 * request uses it only when the photos have no readable nutrition table, e.g. for a banana.
 */
export async function analyzeFoodPhotos(
  config: AiConfig,
  images: FoodPhotoImage[],
  signal: AbortSignal,
): Promise<FoodPhotoResult> {
  const answer = await chat(
    config,
    {
      messages: [
        { role: 'system', content: photosPrompt },
        {
          role: 'user',
          content: [
            { type: 'text', text: `${images.length} photo(s) of one product.` },
            ...images.map((image) => ({ type: 'image_url', image_url: { url: image.dataUrl } })),
          ],
        },
      ],
    },
    signal,
  );
  const { nutrition, ...product } = parsePhotoAnswer(answer, images.length);
  if (nutrition) return { ...product, ...nutrition };

  const lookupAnswer = await chat(
    config,
    {
      messages: [
        { role: 'system', content: lookupPrompt },
        { role: 'user', content: `Food: ${product.name}` },
      ],
      webSearch: true,
    },
    signal,
  );
  const lookedUp = parseNutrition(parseJsonObject(lookupAnswer));
  if (!lookedUp) throw new FoodPhotoScanError('noNutrition', 'AI answer misses kcal');
  return { ...product, ...lookedUp };
}

/** Accepts JSON wrapped in prose or code fences, because not every model honors JSON mode. */
function parseJsonObject(text: string) {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start)
    throw new FoodPhotoScanError('unreadable', 'AI answer has no JSON object');

  let raw: unknown;
  try {
    raw = JSON.parse(text.slice(start, end + 1));
  } catch (error) {
    throw new FoodPhotoScanError('unreadable', 'AI answer is not valid JSON', { cause: error });
  }
  if (typeof raw !== 'object' || raw === null) {
    throw new FoodPhotoScanError('unreadable', 'AI answer is not an object');
  }
  return raw as Record<string, unknown>;
}

function parseNutrition(data: Record<string, unknown>): Nutrition | null {
  const kcalPer100g = amount(data.kcalPer100g);
  if (kcalPer100g === null) return null;
  return {
    kcalPer100g,
    proteinPer100g: amount(data.proteinPer100g),
    fatPer100g: amount(data.fatPer100g),
    carbsPer100g: amount(data.carbsPer100g),
    saturatedFatPer100g: amount(data.saturatedFatPer100g),
    saltPer100g: amount(data.saltPer100g),
    fiberPer100g: amount(data.fiberPer100g),
  };
}

function parseUnit(value: unknown): FoodProductUnit {
  return foodProductUnits.find((unit) => unit === value) ?? 'package';
}

function parseCoverPhotoIndex(value: unknown, photoCount: number) {
  const number = amount(value);
  return number !== null && Number.isInteger(number) && number >= 1 && number <= photoCount
    ? number - 1
    : 0;
}

/** Validates the photo answer; `nutrition` is null when it must be looked up instead. */
function parsePhotoAnswer(text: string, photoCount: number) {
  const data = parseJsonObject(text);

  if (data.food === false) {
    throw new FoodPhotoScanError(
      'noFood',
      typeof data.reason === 'string' ? data.reason : 'No food found on the photos',
    );
  }

  const name = typeof data.name === 'string' ? data.name.trim().slice(0, 200) : '';
  if (!name) throw new FoodPhotoScanError('unreadable', 'AI answer misses the name');

  return {
    name,
    unit: parseUnit(data.unit),
    productSizeGrams: positiveOrNull(amount(data.unitGrams)),
    coverPhotoIndex: parseCoverPhotoIndex(data.coverPhoto, photoCount),
    nutrition: data.nutritionTableVisible === false ? null : parseNutrition(data),
  };
}

function amount(value: unknown) {
  const number = typeof value === 'string' ? Number(value.replace(',', '.')) : value;
  if (typeof number !== 'number' || !Number.isFinite(number) || number < 0 || number > 100_000) {
    return null;
  }
  return Math.round(number * 100) / 100;
}

function positiveOrNull(value: number | null) {
  return value !== null && value > 0 ? value : null;
}
