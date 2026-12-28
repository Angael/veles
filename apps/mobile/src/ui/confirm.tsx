import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { space } from '../theme';
import { Btn } from './Btn';
import { sheetStore } from './sheetStore';
import { Txt } from './Txt';

type ConfirmOptions = { action: string; message?: string; title: string };

let nextId = 0;

/** Asks in a sheet; resolves false when the user cancels, taps outside, or goes back. */
export function confirm({ action, message, title }: ConfirmOptions) {
  nextId += 1;
  const id = `confirm-${nextId}`;

  return new Promise<boolean>((resolve) => {
    const answer = (confirmed: boolean) => {
      sheetStore.upsert({ content: null, id, onClose: () => undefined, open: false });
      resolve(confirmed);
    };

    sheetStore.upsert({
      content: (
        <>
          {message ? <Txt tone='muted'>{message}</Txt> : null}
          <View style={styles.buttons}>
            <Btn onPress={() => answer(false)} size='lg' style={styles.button} variant='outline'>
              {t({ en: 'Cancel', pl: 'Anuluj' })}
            </Btn>
            <Btn onPress={() => answer(true)} size='lg' style={styles.button} variant='danger'>
              {action}
            </Btn>
          </View>
        </>
      ),
      id,
      onClose: () => answer(false),
      open: true,
      title,
    });
  });
}

const styles = StyleSheet.create({
  button: { flex: 1 },
  buttons: { flexDirection: 'row', gap: space.sm },
});
