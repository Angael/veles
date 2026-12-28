import { useMemo, useState } from 'react';
import { Share } from 'react-native';
import { pluralEn, pluralPl } from '@/lib/i18n/locale';
import { parseWeightEntries } from '@/pages/body/parseWeightEntries';
import { formatNumber, t } from '../i18n';
import { nav } from '../navigation/navigation';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { Screen } from '../ui/Screen';
import { TextField } from '../ui/TextField';
import { Txt } from '../ui/Txt';
import { useImportWeightsMutation } from './body.query';

/** Same limit as the server. */
const MAX_ENTRIES = 3000;

const aiPrompt = t({
  en: `Convert my weight history to plain text with exactly one entry per line in this format:
YYYY-MM-DD <weight>kg

Use ISO dates, kilograms, and no headings, bullets, notes, or code fences. Convert other weight units to kilograms. Example:
2026-08-01 78.4kg`,
  pl: `Przekształć moją historię wagi w zwykły tekst, dokładnie jeden wpis na linię, w tym formacie:
RRRR-MM-DD <waga>kg

Użyj dat ISO i kilogramów, bez nagłówków, punktorów, notatek i bloków kodu. Przelicz inne jednostki wagi na kilogramy. Przykład:
2026-08-01 78.4kg`,
});

/** Pastes weight history from another app, one line per day. */
export function BodyImportScreen() {
  const [text, setText] = useState('');
  const { entries, invalidLines } = useMemo(() => parseWeightEntries(text), [text]);
  const mutation = useImportWeightsMutation();
  const tooMany = entries.length > MAX_ENTRIES;
  const problem = tooMany
    ? t({
        en: `You can import up to ${formatNumber(MAX_ENTRIES)} entries at once.`,
        pl: `Jednorazowo możesz zaimportować maksymalnie ${formatNumber(MAX_ENTRIES)} wpisów.`,
      })
    : invalidLines
        .slice(0, 5)
        .map((line) =>
          t({ en: `Line ${line} is invalid.`, pl: `Linia ${line} jest nieprawidłowa.` }),
        )
        .join(' ');

  return (
    <Screen title={t({ en: 'Import weight', pl: 'Importuj wagę' })}>
      <Card title={t({ en: 'Data in another format?', pl: 'Dane w innym formacie?' })}>
        <Txt tone='muted'>
          {t({
            en: 'Send this prompt with your exported data to an AI assistant, then paste its answer below.',
            pl: 'Wyślij to polecenie razem z danymi do asystenta AI, a jego odpowiedź wklej poniżej.',
          })}
        </Txt>
        <Txt selectable size={13}>
          {aiPrompt}
        </Txt>
        <Btn onPress={() => void Share.share({ message: aiPrompt })} size='sm' variant='outline'>
          {t({ en: 'Send or copy prompt', pl: 'Wyślij lub kopiuj polecenie' })}
        </Btn>
      </Card>
      <Card>
        <Field
          error={problem}
          hint={
            entries.length > 0
              ? t({
                  en: `${entries.length} ${pluralEn(entries.length, 'entry', 'entries')} ready to import.`,
                  pl: `Gotowe do importu: ${entries.length} ${pluralPl(entries.length, 'wpis', 'wpisy', 'wpisów')}.`,
                })
              : t({ en: 'Format: YYYY-MM-DD 78.4kg', pl: 'Format: RRRR-MM-DD 78.4kg' })
          }
          label={t({ en: 'Weight data', pl: 'Dane wagi' })}
        >
          <TextField
            autoCapitalize='none'
            autoCorrect={false}
            multiline
            onChangeText={setText}
            placeholder={'2026-08-01 78.4kg\n2026-08-02 78.1kg'}
            value={text}
          />
        </Field>
        <Btn
          disabled={entries.length === 0 || Boolean(problem)}
          loading={mutation.isPending}
          onPress={() => mutation.mutate(entries, { onSuccess: () => nav.back() })}
          size='lg'
        >
          {`${t({ en: 'Import', pl: 'Importuj' })} ${entries.length || ''}`.trim()}
        </Btn>
      </Card>
    </Screen>
  );
}
