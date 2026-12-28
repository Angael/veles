import FileTextIcon from 'lucide-react-native/icons/file-text';
import ListChecksIcon from 'lucide-react-native/icons/list-checks';
import UsersIcon from 'lucide-react-native/icons/users';
import { Pressable, StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Txt } from '../ui/Txt';
import { ProgressTrack } from './Checklist';
import type { Note } from './notes.query';

/** Characters shown before a found word, so it is visible in a long text. */
const LEAD = 24;

function Found({ query, text }: { query: string; text: string }) {
  const index = query ? text.toLowerCase().indexOf(query) : -1;
  if (index < 0) return text;
  const start = Math.max(0, index - LEAD);
  return (
    <>
      {`${start > 0 ? '…' : ''}${text.slice(start, index)}`}
      <Txt style={styles.found}>{text.slice(index, index + query.length)}</Txt>
      {text.slice(index + query.length)}
    </>
  );
}

function previewText({ content, rows, type }: Note, query: string) {
  if (type === 'note') return content.trim();
  if (rows.length === 0) return t({ en: 'No items yet.', pl: 'Brak pozycji.' });
  const match = query ? rows.find(({ name }) => name.toLowerCase().includes(query)) : undefined;
  if (match) return `${match.checked ? '✓ ' : ''}${match.name}`;
  const left = rows.filter(({ checked }) => !checked).map(({ name }) => name);
  return left.join(' · ') || t({ en: 'All done', pl: 'Gotowe' });
}

type NotePreviewProps = { note: Note; onPress: () => void; query: string };

/** One note on the list: title, a piece of its text, and the progress of a checklist. */
export function NotePreview({ note, onPress, query }: NotePreviewProps) {
  const isChecklist = note.type === 'shopping_list';
  const Icon = isChecklist ? ListChecksIcon : FileTextIcon;
  const text = previewText(note, query);
  const done = note.rows.filter(({ checked }) => checked).length;

  return (
    <Pressable
      accessibilityRole='button'
      android_ripple={{ color: colors.ripple, foreground: true }}
      onPress={onPress}
      style={styles.root}
    >
      <View style={styles.title}>
        <Icon color={colors.muted} size={19} strokeWidth={1.8} />
        <Txt numberOfLines={2} size={17} style={styles.titleText} tone='strong' weight='600'>
          <Found query={query} text={note.title} />
        </Txt>
        {!note.isOwned || note.shared ? (
          <UsersIcon
            accessibilityLabel={
              note.isOwned ? t({ en: 'Shared', pl: 'Udostępniona' }) : note.ownerName
            }
            color={colors.success}
            size={17}
          />
        ) : null}
      </View>
      {text ? (
        <Txt numberOfLines={3} size={14} tone='muted'>
          <Found query={query} text={text} />
        </Txt>
      ) : null}
      {isChecklist && note.rows.length > 0 ? (
        <View style={styles.progress}>
          <Txt size={13} tone='muted'>{`${done} / ${note.rows.length}`}</Txt>
          <ProgressTrack done={done} total={note.rows.length} width={64} />
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  found: { backgroundColor: 'rgba(125, 211, 252, 0.3)', color: colors.textStrong },
  progress: { alignItems: 'center', flexDirection: 'row', gap: space.xs },
  root: { borderRadius: radius.sm, gap: 6, overflow: 'hidden', padding: space.sm },
  title: { alignItems: 'center', flexDirection: 'row', gap: space.xs },
  titleText: { flex: 1 },
});
