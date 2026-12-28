import CheckIcon from 'lucide-react-native/icons/check';
import Trash2Icon from 'lucide-react-native/icons/trash-2';
import type { Ref } from 'react';
import { Pressable, StyleSheet, type TextInputInstance, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { t } from '../i18n';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { tick } from '../ui/haptics';
import { SwipeToDelete } from '../ui/SwipeToDelete';
import { type ChecklistRow, MAX_ITEM_LENGTH, toItemName } from './checklistRows';
import { LineInput } from './LineInput';
import { useAutosave } from './useAutosave';

type ChecklistItemProps = {
  inputRef: Ref<TextInputInstance>;
  /** Found by the search on the list of notes. */
  match: boolean;
  onCheck?: (checked: boolean) => void;
  onEnter: () => void;
  /** Joins the text to the row above; false when it does not fit there. */
  onMerge: (text: string) => boolean;
  onRemove: () => void;
  onRename: (name: string) => Promise<unknown>;
  row: ChecklistRow;
};

/** One checklist row: tick, edit in place, and delete with the button or a swipe. */
export function ChecklistItem({
  inputRef,
  match,
  onCheck,
  onEnter,
  onMerge,
  onRemove,
  onRename,
  row,
}: ChecklistItemProps) {
  const { checked, id, name } = row;
  const field = useAutosave({
    normalize: toItemName,
    save: onRename,
    storageKey: `item:${id}`,
    value: name,
  });

  function remove() {
    field.discard();
    onRemove();
  }

  return (
    <Animated.View
      entering={FadeIn.duration(160)}
      exiting={FadeOut.duration(120)}
      layout={LinearTransition.duration(180)}
      style={match ? styles.match : null}
    >
      <SwipeToDelete onDelete={remove}>
        <View style={styles.row}>
          <Pressable
            accessibilityLabel={
              checked
                ? t({ en: `Mark ${name} as incomplete`, pl: `Oznacz ${name} jako niezrobione` })
                : t({ en: `Mark ${name} as complete`, pl: `Oznacz ${name} jako zrobione` })
            }
            accessibilityRole='checkbox'
            accessibilityState={{ checked, disabled: !onCheck }}
            disabled={!onCheck}
            hitSlop={{ bottom: 2, left: 12, top: 2 }}
            onPress={() => {
              tick();
              field.onBlur();
              onCheck?.(!checked);
            }}
            style={styles.checkArea}
          >
            <View style={[styles.box, checked ? styles.boxChecked : null]}>
              {checked ? <CheckIcon color='#ffffff' size={15} strokeWidth={3} /> : null}
            </View>
          </Pressable>
          <LineInput
            label={t({ en: 'Checklist item', pl: 'Pozycja listy' })}
            maxLength={MAX_ITEM_LENGTH}
            onBlur={field.onBlur}
            onChangeText={field.onChangeText}
            onEnter={onEnter}
            onMergeIntoPrevious={() => {
              if (onMerge(field.text)) field.discard();
            }}
            onRemoveEmpty={remove}
            placeholder={t({ en: 'New item', pl: 'Nowa pozycja' })}
            ref={inputRef}
            style={checked ? styles.done : null}
            value={field.text}
          />
          <Btn
            icon={Trash2Icon}
            label={t({ en: `Delete ${name}`, pl: `Usuń: ${name}` })}
            onPress={remove}
            size='sm'
            style={styles.delete}
            variant='ghostDanger'
          />
        </View>
      </SwipeToDelete>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    borderColor: colors.mutedStrong,
    borderRadius: 7,
    borderWidth: 1.6,
    height: 23,
    justifyContent: 'center',
    width: 23,
  },
  boxChecked: { backgroundColor: colors.primaryStrong, borderColor: colors.primaryStrong },
  checkArea: { justifyContent: 'center', minHeight: 44, paddingRight: space.sm },
  delete: { opacity: 0.6 },
  done: { color: colors.mutedStrong, textDecorationLine: 'line-through' },
  match: { backgroundColor: colors.primarySurface, borderRadius: 8 },
  row: { alignItems: 'center', flexDirection: 'row', minHeight: 44 },
});
