import Trash2Icon from 'lucide-react-native/icons/trash-2';
import { useRef } from 'react';
import { StyleSheet, TextInput, type TextInputInstance } from 'react-native';
import { t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { LineInput } from '../notes/LineInput';
import { colors, FONT } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { DateField } from '../ui/DateField';
import { Screen } from '../ui/Screen';
import { EmptyState, LoadState } from '../ui/States';
import { confirmDelete, untitledEntry } from './confirmDelete';
import { useDeleteDiaryEntryMutation } from './diary.query';
import { LockButton } from './DiaryActions';
import { DiaryGate } from './DiaryGate';
import { SaveIcon, UnsentNotice } from './SaveStatus';
import { type DiaryEntry, useDiaryEntries } from './useDiaryEntries';
import { useEntryEditor } from './useEntryEditor';

const MAX_TITLE_LENGTH = 160;
const MAX_TEXT_LENGTH = 16_000;
const title = () => t({ en: 'Entry', pl: 'Wpis' });

/** One diary entry. Everything saves by itself, encrypted on this phone. */
export function DiaryEntryScreen({ route }: ScreenProps<'DiaryEntry'>) {
  return (
    <DiaryGate
      locked={(form) => (
        <Screen scroll={false} title={title()}>
          {form}
        </Screen>
      )}
    >
      {(diaryKey) => <UnlockedEntry diaryKey={diaryKey} id={route.params.id} />}
    </DiaryGate>
  );
}

function UnlockedEntry({ diaryKey, id }: { diaryKey: string; id: string }) {
  const entries = useDiaryEntries(diaryKey);
  const entry = entries?.find((candidate) => candidate.id === id);
  if (entry && !entry.unreadable) return <EntryEditor diaryKey={diaryKey} entry={entry} />;

  return (
    <Screen title={title()}>
      {entries ? (
        <EmptyState
          action={{
            label: t({ en: 'All entries', pl: 'Wszystkie wpisy' }),
            onPress: () => nav.back(),
          }}
          text={
            entry
              ? t({
                  en: 'It was not changed. Check it on the website too.',
                  pl: 'Nic w nim nie zmieniono. Sprawdź go też na stronie.',
                })
              : t({ en: 'It was deleted.', pl: 'Został usunięty.' })
          }
          title={
            entry
              ? t({
                  en: 'This entry could not be decrypted',
                  pl: 'Nie udało się odszyfrować tego wpisu',
                })
              : t({ en: 'Entry not found', pl: 'Nie znaleziono wpisu' })
          }
        />
      ) : (
        <LoadState error={null} onRetry={() => undefined} />
      )}
    </Screen>
  );
}

function EntryEditor({ diaryKey, entry }: { diaryKey: string; entry: DiaryEntry }) {
  const editor = useEntryEditor(diaryKey, entry);
  const deleteEntry = useDeleteDiaryEntryMutation();
  const text = useRef<TextInputInstance>(null);

  async function askDelete() {
    if (!(await confirmDelete(editor.title))) return;
    editor.discard();
    deleteEntry.mutate(entry.id);
    nav.back();
  }

  return (
    <Screen
      actions={
        <>
          <SaveIcon state={editor.state} />
          <LockButton />
          <Btn
            icon={Trash2Icon}
            label={t({ en: 'Delete diary entry', pl: 'Usuń wpis' })}
            onPress={() => void askDelete()}
            variant='ghostDanger'
          />
        </>
      }
      title={title()}
    >
      <DateField
        label={t({ en: 'Diary entry date', pl: 'Data wpisu' })}
        onChange={(entryDate) => editor.change({ entryDate })}
        value={editor.entryDate}
      />
      <Card>
        <LineInput
          autoFocus={entry.empty}
          label={t({ en: 'Diary entry title', pl: 'Tytuł wpisu' })}
          maxLength={MAX_TITLE_LENGTH}
          onChangeText={(next) => editor.change({ title: next })}
          onEnter={() => text.current?.focus()}
          placeholder={untitledEntry()}
          style={styles.title}
          value={editor.title}
        />
        <TextInput
          accessibilityLabel={t({ en: 'Diary entry', pl: 'Wpis w dzienniku' })}
          cursorColor={colors.accent}
          maxFontSizeMultiplier={1.3}
          maxLength={MAX_TEXT_LENGTH}
          multiline
          onChangeText={(markdown) => editor.change({ markdown })}
          placeholder={t({ en: 'How was your day?', pl: 'Jak minął dzień?' })}
          placeholderTextColor={colors.mutedStrong}
          ref={text}
          // The whole page scrolls, not the field.
          scrollEnabled={false}
          selectionColor='rgba(125, 211, 252, 0.35)'
          style={styles.text}
          value={editor.markdown}
        />
      </Card>
      <UnsentNotice onRetry={editor.retry} state={editor.state} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  text: {
    color: colors.text,
    fontFamily: FONT,
    fontSize: 16,
    includeFontPadding: false,
    lineHeight: 27,
    minHeight: 300,
    paddingHorizontal: 0,
    paddingVertical: 0,
    textAlignVertical: 'top',
  },
  title: { flex: 0, fontSize: 21, fontWeight: '600', lineHeight: 28, paddingVertical: 2 },
});
