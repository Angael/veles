import { RELEASE_URL } from '../api/config';

export type AppRelease = { url: string; version: string };

const TAG = /^android-v(\d+\.\d+\.\d+)$/;

/** Reads the answer of GitHub's "latest release" address; null when it has no APK. */
function parseRelease(value: unknown): AppRelease | null {
  if (typeof value !== 'object' || value === null) return null;
  if (!('tag_name' in value) || typeof value.tag_name !== 'string') return null;
  if (!('assets' in value) || !Array.isArray(value.assets)) return null;
  const version = TAG.exec(value.tag_name)?.[1];
  const assets: unknown[] = value.assets;
  for (const asset of assets) {
    if (typeof asset !== 'object' || asset === null) continue;
    if (!('browser_download_url' in asset)) continue;
    const url = asset.browser_download_url;
    if (version && typeof url === 'string' && url.endsWith('.apk')) return { url, version };
  }
  return null;
}

export function isNewer(version: string, than: string) {
  const [next, now] = [version, than].map((text) => text.split('.').map(Number));
  for (const [index, part] of (next ?? []).entries()) {
    const difference = part - (now?.[index] ?? 0);
    if (difference !== 0) return difference > 0;
  }
  return false;
}

export async function fetchLatestRelease(): Promise<AppRelease | null> {
  const response = await fetch(RELEASE_URL, { headers: { accept: 'application/json' } });
  // 404: nothing is published yet.
  return response.ok ? parseRelease(await response.json()) : null;
}
