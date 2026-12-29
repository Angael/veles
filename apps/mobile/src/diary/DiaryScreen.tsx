import { useIsFocused } from '@react-navigation/native';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { t } from '../i18n';
import { Screen } from '../ui/Screen';
import { useSendDiaryEntryMutation } from './diary.query';
import { DiaryGate } from './DiaryGate';
import { DiaryList } from './DiaryList';
import { unsavedEntries } from './unsavedEntries';

/** The private journal. The server has only encrypted text; it is decrypted on this phone. */
export function DiaryScreen() {
  useSendUnsavedEntries();

  return (
    <DiaryGate
      locked={(form) => (
        <Screen kind='section' scroll={false} title={t({ en: 'Diary', pl: 'Dziennik' })}>
          {form}
        </Screen>
      )}
    >
      {(diaryKey) => <DiaryList diaryKey={diaryKey} />}
    </DiaryGate>
  );
}

/** Tries again to send changes that failed before. They are encrypted, so no passphrase is needed. */
function useSendUnsavedEntries() {
  const focused = useIsFocused();
  const { mutate } = useSendDiaryEntryMutation();

  useEffect(() => {
    if (!focused) return undefined;
    const sendAll = () => {
      for (const id of Object.keys(unsavedEntries.get())) mutate(id);
    };
    sendAll();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') sendAll();
    });
    return () => subscription.remove();
  }, [focused, mutate]);
}
