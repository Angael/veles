import { getBodyOverview } from '@/pages/body/body.api';
import { saveWeights } from '@/pages/body/weight.api';

/**
 * Server functions the Android app may call through `/api/app/<name>`. The app imports only the type
 * of this list. Installed apps can be older than the server: do not rename or remove an entry, and
 * keep its input and result compatible.
 */
export const appFunctions = {
  getBodyOverview,
  saveWeights,
};

export type AppFunctions = typeof appFunctions;
