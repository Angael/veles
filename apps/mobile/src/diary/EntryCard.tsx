import CloudOffIcon from 'lucide-react-native/icons/cloud-off';
import { memo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { formatDate, t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, radius, space } from '../theme';
import { longPressFeedback } from '../ui/haptics';
import { SwipeToDelete } from '../ui/SwipeToDelete';
import { Txt } from '../ui/Txt';
import { confirmDelete, untitledEntry } from './confirmDelete';
import type { DiaryEntry } from './useDiaryEntries';

type EntryCardProps = {
  entry: DiaryEntry;
  onDelete: (id: string) => void;
  onLongPress: (entry: DiaryEntry) => void;
};

export const EntryCard = memo(function EntryCard({ entry, onDelete, onLongPress }: EntryCardProps) {
  // A new key closes the swiped row when the user keeps the entry.
  const [attempt, setAttempt] = useState(0);
  const date = formatDate(entry.entryDate, { day: 'numeric', month: 'long', year: 'numeric' });

  async function askDelete() {
    if (await confirmDelete(entry.title)) onDelete(entry.id);
    else setAttempt(attempt + 1);
  }

  return (
    <SwipeToDelete key={attempt} onDelete={() => void askDelete()}>
      <Pressable
        accessibilityRole='button'
        android_ripple={{ color: colors.ripple, foreground: true }}
        onLongPress={() => {
          longPressFeedback();
          onLongPress(entry);
        }}
        onPress={() => nav.open('DiaryEntry', { id: entry.id })}
        style={styles.card}
      >
        <View style={styles.top}>
          <Txt size={13} style={styles.date}>
            {date}
          </Txt>
          {entry.unsaved ? (
            <CloudOffIcon
              accessibilityLabel={t({ en: 'Not sent yet', pl: 'Jeszcze niewysłane' })}
              color={colors.warning}
              size={16}
            />
          ) : null}
        </View>
        <Txt numberOfLines={2} size={17} tone={entry.title ? 'strong' : 'muted'} weight='600'>
          {entry.title || untitledEntry()}
        </Txt>
        {entry.unreadable ? (
          <Txt size={14} tone='danger'>
            {t({
              en: 'This entry could not be decrypted.',
              pl: 'Nie udało się odszyfrować tego wpisu.',
            })}
          </Txt>
        ) : null}
        {entry.markdown ? (
          <Txt numberOfLines={2} size={14} tone='muted'>
            {entry.markdown.trim()}
          </Txt>
        ) : null}
      </Pressable>
    </SwipeToDelete>
  );
});

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: 5,
    overflow: 'hidden',
    padding: space.md,
  },
  date: { color: colors.accent, flex: 1, fontVariant: ['tabular-nums'] },
  top: { alignItems: 'center', flexDirection: 'row', gap: space.xs },
});
