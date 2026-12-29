import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { space } from '../theme';
import { DOCK_CLEARANCE } from '../ui/dockMetrics';
import { LoadState } from '../ui/States';
import { diaryQueryOptions } from './diary.query';
import { useDiaryKey } from './keyVault';
import { PassphraseForm } from './PassphraseForm';

type DiaryGateProps = {
  children: (diaryKey: string) => ReactNode;
  /** Page frame around the passphrase form. */
  locked: (form: ReactNode) => ReactNode;
};

/** Shows diary content only after the phone has the diary key; asks for the passphrase before. */
export function DiaryGate({ children, locked }: DiaryGateProps) {
  const { data, error, refetch } = useQuery(diaryQueryOptions);
  const diaryKey = useDiaryKey(data?.keyRecord?.wrappedKey ?? null);

  if (diaryKey !== null) return children(diaryKey);
  return locked(
    <KeyboardAwareScrollView
      // Room for the button below the field.
      bottomOffset={170}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps='handled'
    >
      {data ? (
        <PassphraseForm key={data.keyRecord?.wrappedKey ?? 'new'} keyRecord={data.keyRecord} />
      ) : (
        <View>
          <LoadState error={error} onRetry={refetch} />
        </View>
      )}
    </KeyboardAwareScrollView>,
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: DOCK_CLEARANCE + space.xl,
    paddingHorizontal: space.sm,
  },
});
