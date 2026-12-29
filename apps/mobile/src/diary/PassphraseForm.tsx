import type { DiaryKeyRecord } from '@/pages/diary/diaryCrypto';
import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { StyleSheet, type TextInputInstance, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { t } from '../i18n';
import { space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { errorFeedback, successFeedback } from '../ui/haptics';
import { Toggle } from '../ui/Toggle';
import { Txt } from '../ui/Txt';
import { diaryQueryOptions, openDiary, useDiaryPassphraseMutation } from './diary.query';
import { WrongPassphraseError } from './diaryCrypto';
import { DiaryLock } from './DiaryLock';
import { PassphraseField } from './PassphraseField';

const MIN_LENGTH = 8;

/** Unlocks the diary, or sets the passphrase of a new one. */
export function PassphraseForm({ keyRecord }: { keyRecord: DiaryKeyRecord | null }) {
  const client = useQueryClient();
  const mutation = useDiaryPassphraseMutation();
  const repeat = useRef<TextInputInstance>(null);
  const [passphrase, setPassphrase] = useState('');
  const [repeated, setRepeated] = useState('');
  const [remember, setRemember] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const shift = useSharedValue(0);
  const shake = useAnimatedStyle(() => ({ transform: [{ translateX: shift.get() }] }));
  const isSetup = keyRecord === null;
  const rememberLabel = t({ en: 'Remember on this device', pl: 'Zapamiętaj na tym urządzeniu' });

  function reject(message: string) {
    setProblem(message);
    errorFeedback();
    const step = (x: number) => withTiming(x, { duration: 55 });
    shift.set(withSequence(step(-9), step(8), step(-6), step(4), step(0)));
  }

  function submit() {
    if (mutation.isPending || mutation.isSuccess) return;
    if (!passphrase) return;
    if (isSetup && passphrase.length < MIN_LENGTH) {
      reject(t({ en: 'Use at least 8 characters.', pl: 'Użyj co najmniej 8 znaków.' }));
      return;
    }
    if (isSetup && passphrase !== repeated) {
      reject(t({ en: 'Passphrases do not match.', pl: 'Hasła nie są takie same.' }));
      return;
    }
    setProblem(null);
    mutation.mutate(
      { keyRecord, passphrase, remember },
      {
        onError: (error) => {
          if (error instanceof WrongPassphraseError) {
            reject(t({ en: 'Wrong passphrase.', pl: 'Nieprawidłowe hasło.' }));
            return;
          }
          const text = isSetup
            ? t({ en: 'The passphrase could not be saved.', pl: 'Nie udało się zapisać hasła.' })
            : t({ en: 'The diary could not be opened.', pl: 'Nie udało się otworzyć dziennika.' });
          reject(`${text} ${error.message}`);
          // Another device may have set the passphrase in the meantime.
          if (isSetup) void client.invalidateQueries({ queryKey: diaryQueryOptions.queryKey });
        },
        onSuccess: successFeedback,
      },
    );
  }

  return (
    <Animated.View entering={FadeInDown.duration(260)}>
      <Animated.View style={shake}>
        <Card style={styles.card}>
          <DiaryLock
            onOpened={() => {
              if (mutation.data) void openDiary(client, mutation.data);
            }}
            open={mutation.isSuccess}
          />
          <View style={styles.text}>
            <Txt
              accessibilityRole='header'
              size={21}
              style={styles.center}
              tone='strong'
              weight='600'
            >
              {isSetup
                ? t({ en: 'Protect your diary', pl: 'Chroń swój dziennik' })
                : t({ en: 'Diary locked', pl: 'Dziennik zablokowany' })}
            </Txt>
            <Txt style={styles.center} tone='muted'>
              {isSetup
                ? t({
                    en: 'Your entries are encrypted on this device with a passphrase. The server never sees it. If you forget it, nobody can recover your entries.',
                    pl: 'Wpisy są szyfrowane na tym urządzeniu hasłem. Serwer nigdy go nie widzi. Jeśli je zapomnisz, nikt nie odzyska Twoich wpisów.',
                  })
                : t({
                    en: 'Enter your passphrase to read your entries.',
                    pl: 'Wpisz hasło, aby przeczytać wpisy.',
                  })}
            </Txt>
          </View>
          <Field
            error={isSetup ? null : problem}
            hint={
              isSetup ? t({ en: 'At least 8 characters', pl: 'Co najmniej 8 znaków' }) : undefined
            }
            label={t({ en: 'Passphrase', pl: 'Hasło' })}
          >
            <PassphraseField
              isNew={isSetup}
              label={t({ en: 'Passphrase', pl: 'Hasło' })}
              onChange={(text) => {
                setPassphrase(text);
                setProblem(null);
              }}
              onSubmit={isSetup ? () => repeat.current?.focus() : submit}
              returnKeyType={isSetup ? 'next' : 'go'}
              value={passphrase}
            />
          </Field>
          {isSetup ? (
            <Field error={problem} label={t({ en: 'Repeat passphrase', pl: 'Powtórz hasło' })}>
              <PassphraseField
                isNew
                label={t({ en: 'Repeat passphrase', pl: 'Powtórz hasło' })}
                onChange={(text) => {
                  setRepeated(text);
                  setProblem(null);
                }}
                onSubmit={submit}
                ref={repeat}
                returnKeyType='go'
                value={repeated}
              />
            </Field>
          ) : null}
          <View style={styles.remember}>
            <Txt onPress={() => setRemember(!remember)} style={styles.rememberText}>
              {rememberLabel}
            </Txt>
            <Toggle label={rememberLabel} onChange={setRemember} value={remember} />
          </View>
          <Btn
            disabled={!passphrase || (isSetup && !repeated)}
            loading={mutation.isPending}
            onPress={submit}
            size='lg'
          >
            {isSetup
              ? t({ en: 'Set passphrase', pl: 'Ustaw hasło' })
              : t({ en: 'Unlock', pl: 'Odblokuj' })}
          </Btn>
        </Card>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { gap: space.md, paddingVertical: space.lg },
  center: { textAlign: 'center' },
  remember: { alignItems: 'center', flexDirection: 'row', gap: space.sm },
  rememberText: { flex: 1, paddingVertical: space.xs },
  text: { gap: space.xs },
});
