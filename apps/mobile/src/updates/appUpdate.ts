import { requireNativeModule } from 'expo';
import { Directory, File, Paths } from 'expo-file-system';
import { getNetworkStateAsync, NetworkStateType } from 'expo-network';
import * as Updates from 'expo-updates';
import { useEffect, useSyncExternalStore } from 'react';
import { AppState } from 'react-native';
import { navigationRef } from '../navigation/navigation';
import { sheetStore } from '../ui/sheetStore';
import { restTimer } from '../workouts/rest/restTimer';
import { type AppRelease, fetchLatestRelease, isNewer } from './appRelease';

type AppInstallerModule = {
  install: (uri: string) => Promise<void>;
  installWhenHidden: (uri: string) => Promise<void>;
  isAllowed: () => boolean;
  openSettings: () => void;
};

/** Kotlin code: `modules/app-installer`. */
export const appInstaller = requireNativeModule<AppInstallerModule>('VelesAppInstaller');

const CHECK_EVERY_MS = 60 * 60 * 1000;
const folder = new Directory(Paths.cache, 'app-update');

/** `available` waits for Wi-Fi or a tap. */
type AppUpdate = { release: AppRelease; status: 'available' | 'downloading' | 'ready' };

let update: AppUpdate | null = null;
let lastCheck = 0;
const listeners = new Set<() => void>();

function set(next: AppUpdate | null) {
  update = next;
  for (const listener of listeners) listener();
}

const apkFile = (version: string) => new File(folder, `veles-${version}.apk`);

/** Downloads under another name first, so a broken download is never installed. */
async function download(release: AppRelease) {
  const apk = apkFile(release.version);
  if (!apk.exists) {
    set({ release, status: 'downloading' });
    if (folder.exists) folder.delete();
    folder.create({ intermediates: true });
    const part = new File(folder, 'download.part');
    try {
      await File.downloadFileAsync(release.url, part);
      await part.move(apk);
    } catch (error) {
      set({ release, status: 'available' });
      throw error;
    }
  }
  set({ release, status: 'ready' });
}

async function checkAppRelease() {
  const current = Updates.runtimeVersion;
  if (!current || update?.status === 'downloading') return;
  const release = await fetchLatestRelease();
  if (!release || !isNewer(release.version, current)) {
    set(null);
    // The APK of the version that runs now.
    if (folder.exists) folder.delete();
    return;
  }
  if (!apkFile(release.version).exists) {
    set({ release, status: 'available' });
    const { type } = await getNetworkStateAsync();
    if (type !== NetworkStateType.WIFI) return;
  }
  await download(release);
}

/** Expo looks for a new code update only at a cold start, which can be days apart. */
async function checkCodeUpdate() {
  if (!Updates.isEnabled) return;
  const { isAvailable } = await Updates.checkForUpdateAsync();
  if (isAvailable) await Updates.fetchUpdateAsync();
}

function checkSoon() {
  if (Date.now() - lastCheck < CHECK_EVERY_MS) return;
  // Without a connection it tries again when the app opens the next time.
  const failed = () => {
    lastCheck = 0;
  };
  // The first check of the code is done by Expo itself.
  if (lastCheck > 0) checkCodeUpdate().catch(failed);
  lastCheck = Date.now();
  checkAppRelease().catch(failed);
}

/** Android closes the app to replace it, so nothing unsaved or running may be open. */
function isIdle() {
  // `canGoBack` would also count the earlier tabs.
  const onSection = (navigationRef.getRootState()?.routes.length ?? 1) === 1;
  return onSection && !restTimer.get() && !sheetStore.get().some(({ open }) => open);
}

/** Replaces the app while the user looks at something else. */
function installQuietly() {
  if (update?.status !== 'ready' || !appInstaller.isAllowed() || !isIdle()) return;
  // The button in More stays when Android wants to ask.
  appInstaller.installWhenHidden(apkFile(update.release.version).uri).catch(() => undefined);
}

/** Checks for new versions when the app opens and installs them when it goes to the background. */
export function useAutoUpdates() {
  useEffect(() => {
    checkSoon();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') checkSoon();
      if (state === 'background') installQuietly();
    });
    return () => subscription.remove();
  }, []);
}

/** The button in the app: downloads on any network and may show the system question. */
export async function installNow(release: AppRelease) {
  await download(release);
  await appInstaller.install(apkFile(release.version).uri);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAppUpdate() {
  return useSyncExternalStore(subscribe, () => update);
}
