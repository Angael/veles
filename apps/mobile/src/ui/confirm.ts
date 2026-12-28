import { Alert } from 'react-native';
import { t } from '../i18n';

type ConfirmOptions = { action: string; message?: string; title: string };

/** Asks in a system dialog; resolves false when the user cancels or taps outside. */
export function confirm({ action, message, title }: ConfirmOptions) {
  return new Promise<boolean>((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { onPress: () => resolve(false), style: 'cancel', text: t({ en: 'Cancel', pl: 'Anuluj' }) },
        { onPress: () => resolve(true), style: 'destructive', text: action },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
