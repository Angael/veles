import { reloadAsync, useUpdates } from 'expo-updates';
import { t } from '../i18n';
import { Button } from './Button';

/** Shows a button once a downloaded update is ready. Without a tap it starts on the next launch. */
export function UpdateBanner() {
  const { isUpdatePending } = useUpdates();
  if (!isUpdatePending) return null;

  return (
    <Button onPress={() => void reloadAsync()}>
      {t({ en: 'Use the new version', pl: 'Włącz nową wersję' })}
    </Button>
  );
}
