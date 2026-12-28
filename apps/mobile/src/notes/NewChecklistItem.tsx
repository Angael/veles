import PlusIcon from 'lucide-react-native/icons/plus';
import { type Ref, useEffect, useRef, useState } from 'react';
import { StyleSheet, type TextInputInstance, View } from 'react-native';
import { t } from '../i18n';
import { colors, space } from '../theme';
import { MAX_ITEM_LENGTH, toItemNames } from './checklistRows';
import { LineInput } from './LineInput';
import { registerField } from './useAutosave';

type NewChecklistItemProps = {
  inputRef: Ref<TextInputInstance>;
  onAdd: (name: string) => void;
  onPrevious: () => void;
};

/** Always-empty last row. Enter adds the text and the keyboard stays open for the next one. */
export function NewChecklistItem({ inputRef, onAdd, onPrevious }: NewChecklistItemProps) {
  const [text, setText] = useState('');
  const typed = useRef('');
  const label = t({ en: 'New item…', pl: 'Nowa pozycja…' });

  function change(next: string) {
    typed.current = next;
    setText(next);
  }

  const commit = useRef(() => {});
  commit.current = () => {
    const names = toItemNames(typed.current);
    if (typed.current) change('');
    for (const name of names) onAdd(name);
  };

  // Text left in the field is added too: on leaving the note and before a conversion.
  useEffect(() => registerField(() => commit.current()), []);

  return (
    <View style={styles.row}>
      <PlusIcon color={colors.mutedStrong} size={20} style={styles.icon} />
      <LineInput
        label={label}
        // A pasted list becomes many rows, so its limit is higher than for one row.
        maxLength={MAX_ITEM_LENGTH * 50}
        onBlur={() => commit.current()}
        onChangeText={(next) => {
          change(next);
          if (/[\r\n]/.test(next)) commit.current();
        }}
        onEnter={() => commit.current()}
        onRemoveEmpty={onPrevious}
        placeholder={label}
        ref={inputRef}
        value={text}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  icon: { marginRight: space.sm + 3 },
  row: { alignItems: 'center', flexDirection: 'row', minHeight: 44 },
});
