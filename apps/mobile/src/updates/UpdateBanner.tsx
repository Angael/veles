import { reloadAsync, useUpdates } from 'expo-updates';
import DownloadIcon from 'lucide-react-native/icons/download';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { t } from '../i18n';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { showError } from '../ui/toast';
import { Txt } from '../ui/Txt';
import { appInstaller, installNow, useAppUpdate } from './appUpdate';

/** Updates install themselves; this offers them at once, and asks for the needed permission. */
export function UpdateBanner() {
  const { isUpdatePending } = useUpdates();
  const update = useAppUpdate();
  const allowed = useInstallAllowed();

  if (!allowed) {
    return (
      <Card title={t({ en: 'Automatic updates', pl: 'Automatyczne aktualizacje' })}>
        <Txt tone='muted'>
          {t({
            en: 'Turn on “Allow from this source”, so Veles can install its new versions.',
            pl: 'Włącz „Zezwalaj z tego źródła”, żeby Veles mógł sam instalować nowe wersje.',
          })}
        </Txt>
        <Btn onPress={() => appInstaller.openSettings()}>
          {t({ en: 'Open settings', pl: 'Otwórz ustawienia' })}
        </Btn>
      </Card>
    );
  }

  if (update) {
    const { release, status } = update;
    return (
      <Card title={`Veles ${release.version}`}>
        <Txt tone='muted'>
          {t({
            en: 'It installs by itself after you leave the app. If you do it now, Veles closes; then open it again.',
            pl: 'Zainstaluje się sam, gdy wyjdziesz z aplikacji. Jeśli zrobisz to teraz, Veles się zamknie; otwórz go wtedy ponownie.',
          })}
        </Txt>
        <Btn
          icon={DownloadIcon}
          loading={status === 'downloading'}
          onPress={() => {
            installNow(release).catch(() =>
              showError(
                t({ en: 'The update did not install', pl: 'Aktualizacja się nie zainstalowała' }),
              ),
            );
          }}
        >
          {status === 'downloading'
            ? t({ en: 'Downloading', pl: 'Pobieranie' })
            : t({ en: 'Install now', pl: 'Zainstaluj teraz' })}
        </Btn>
      </Card>
    );
  }

  if (!isUpdatePending) return null;
  return (
    <Btn onPress={() => void reloadAsync()}>
      {t({ en: 'Use the new version', pl: 'Włącz nową wersję' })}
    </Btn>
  );
}

/** The switch is in the Android settings, so it is read again when the user comes back. */
function useInstallAllowed() {
  const [allowed, setAllowed] = useState(() => appInstaller.isAllowed());
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setAllowed(appInstaller.isAllowed());
    });
    return () => subscription.remove();
  }, []);
  return allowed;
}
