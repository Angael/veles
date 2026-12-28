import ChevronRightIcon from 'lucide-react-native/icons/chevron-right';
import { type Ref, useImperativeHandle, useRef, useState } from 'react';
import { Pressable, StyleSheet, type TextInputInstance, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { t } from '../i18n';
import { colors, space } from '../theme';
import { Txt } from '../ui/Txt';
import { ChecklistItem } from './ChecklistItem';
import { type ChecklistRow, MAX_ITEM_LENGTH } from './checklistRows';
import { NewChecklistItem } from './NewChecklistItem';

export type ChecklistHandle = { focusNewItem: () => void };

type ChecklistProps = {
  onAdd: (name: string) => void;
  /** Not given while the note is a draft: nothing can be done yet. */
  onCheck?: (id: string, checked: boolean) => void;
  onRemove: (id: string) => void;
  onRename: (id: string, name: string) => Promise<unknown>;
  query?: string;
  ref?: Ref<ChecklistHandle>;
  rows: ChecklistRow[];
};

/**
 * Editable rows, then a row for new items, then the finished ones. The focus moves to a neighbor
 * before a row goes away, so the keyboard does not close.
 */
export function Checklist({
  onAdd,
  onCheck,
  onRemove,
  onRename,
  query = '',
  ref,
  rows,
}: ChecklistProps) {
  const fields = useRef(new Map<string, TextInputInstance>());
  const newField = useRef<TextInputInstance>(null);
  const active = rows.filter((row) => !row.checked);
  const done = rows.filter((row) => row.checked);
  const matches = (row: ChecklistRow) => query !== '' && row.name.toLowerCase().includes(query);
  const [open, setOpen] = useState<boolean | null>(null);
  const expanded = open ?? done.some(matches);

  useImperativeHandle(ref, () => ({ focusNewItem: () => newField.current?.focus() }), []);

  function focus(row: ChecklistRow | undefined, caret?: number) {
    const field = row ? fields.current.get(row.id) : newField.current;
    field?.focus();
    if (field && caret !== undefined) {
      // The joined text reaches the native field one frame later.
      requestAnimationFrame(() => field.setSelection(caret, caret));
    }
  }

  function renderGroup(group: ChecklistRow[]) {
    return group.map((row, index) => {
      const previous = group[index - 1];
      const next = group[index + 1];
      return (
        <ChecklistItem
          inputRef={(field) => {
            if (field) fields.current.set(row.id, field);
            else fields.current.delete(row.id);
          }}
          key={row.id}
          match={matches(row)}
          onCheck={onCheck ? (checked) => onCheck(row.id, checked) : undefined}
          onEnter={() => focus(next)}
          onMerge={(text) => {
            if (!previous || previous.name.length + text.length > MAX_ITEM_LENGTH) return false;
            void onRename(previous.id, `${previous.name}${text}`).catch(() => undefined);
            focus(previous, previous.name.length);
            onRemove(row.id);
            return true;
          }}
          onRemove={() => {
            if (fields.current.get(row.id)?.isFocused()) focus(previous ?? next);
            onRemove(row.id);
          }}
          onRename={(name) => onRename(row.id, name)}
          row={row}
        />
      );
    });
  }

  return (
    <View>
      {onCheck ? <Progress done={done.length} total={rows.length} /> : null}
      {renderGroup(active)}
      <Animated.View layout={LinearTransition.duration(180)}>
        <NewChecklistItem
          inputRef={newField}
          onAdd={onAdd}
          onPrevious={() => {
            const last = active.at(-1);
            if (last) focus(last, last.name.length);
          }}
        />
        {done.length > 0 ? (
          <Pressable
            accessibilityRole='button'
            accessibilityState={{ expanded }}
            android_ripple={{ color: colors.ripple }}
            onPress={() => setOpen(!expanded)}
            style={styles.fold}
          >
            <ChevronRightIcon
              color={colors.muted}
              size={18}
              style={{ transform: [{ rotate: expanded ? '90deg' : '0deg' }] }}
            />
            <Txt size={14} tone='muted' weight='600'>
              {`${t({ en: 'Completed', pl: 'Ukończone' })} (${done.length})`}
            </Txt>
          </Pressable>
        ) : null}
      </Animated.View>
      {expanded ? renderGroup(done) : null}
    </View>
  );
}

function Progress({ done, total }: { done: number; total: number }) {
  if (total === 0) {
    return (
      <Txt size={13} tone='muted'>
        {t({ en: 'No items yet.', pl: 'Brak pozycji.' })}
      </Txt>
    );
  }
  const left = total - done;
  return (
    <View style={styles.progress}>
      <Txt accessibilityLiveRegion='polite' size={13} tone={left ? 'muted' : 'success'}>
        {left
          ? t({ en: `${left} left`, pl: `Pozostało: ${left}` })
          : t({ en: 'All done', pl: 'Gotowe' })}
      </Txt>
      <ProgressTrack done={done} total={total} />
      <Txt size={13} tone='muted'>{`${done} / ${total}`}</Txt>
    </View>
  );
}

export function ProgressTrack({
  done,
  total,
  width,
}: {
  done: number;
  total: number;
  width?: number;
}) {
  return (
    <View style={[styles.track, width === undefined ? styles.trackFill : { width }]}>
      <View style={[styles.bar, { width: `${(done / total) * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.accent, borderRadius: 3, height: '100%' },
  fold: { alignItems: 'center', flexDirection: 'row', gap: space.xs, minHeight: 48 },
  progress: { alignItems: 'center', flexDirection: 'row', gap: space.sm, minHeight: 28 },
  track: {
    backgroundColor: 'rgba(148, 163, 184, 0.18)',
    borderRadius: 3,
    height: 5,
    overflow: 'hidden',
  },
  trackFill: { flex: 1 },
});
