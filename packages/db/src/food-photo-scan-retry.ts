/** Attempts per scan before it fails and waits for the user. */
export const foodPhotoScanMaxAttempts = 5;

const firstRetryDelaySeconds = 5;
const retryDelayFactor = 3;

/** Waits 5 s, 15 s, 45 s, then 135 s, so a short AI outage does not use up every attempt. */
export function foodPhotoScanRetryDelaySeconds(attempts: number) {
  return attempts === 0 ? 0 : firstRetryDelaySeconds * retryDelayFactor ** (attempts - 1);
}

export const foodPhotoScanFailures = [
  'noFood',
  'noPhotos',
  'account',
  'busy',
  'unavailable',
  'unreadable',
  'noNutrition',
  'other',
] as const;
export type FoodPhotoScanFailure = (typeof foodPhotoScanFailures)[number];

/** The `error` column holds `<failure>: <detail>`: the page shows the failure, the detail is for us. */
export function formatFoodPhotoScanError(failure: FoodPhotoScanFailure, detail: string) {
  return `${failure}: ${detail}`.slice(0, 500);
}

export function parseFoodPhotoScanFailure(error: string | null): FoodPhotoScanFailure | null {
  if (error === null) return null;
  return foodPhotoScanFailures.find((failure) => error.startsWith(`${failure}: `)) ?? 'other';
}
