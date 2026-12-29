import { reloadAsync } from 'expo-updates';
import { DevSettings } from 'react-native';
import { type Locale, saveChosenLocale } from '../i18n';

/** Saves the language and starts the app's JavaScript again, so every text uses it. */
export async function changeLanguage(next: Locale | null) {
  saveChosenLocale(next);
  // A development build has no update to reload.
  if (__DEV__) DevSettings.reload();
  else await reloadAsync();
}
