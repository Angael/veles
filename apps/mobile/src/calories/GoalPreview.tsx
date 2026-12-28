import { StyleSheet, View } from 'react-native';
import { formatWhole, t } from '../i18n';
import { colors, radius } from '../theme';
import { Txt } from '../ui/Txt';

type GoalPreviewProps = {
  consumedKcal: number;
  foodKcal: number;
  goalKcal: number | null;
  pending: boolean;
};

/** Shows how the new food changes the day against its kcal goal. */
export function GoalPreview({ consumedKcal, foodKcal, goalKcal, pending }: GoalPreviewProps) {
  if (pending || goalKcal === null) {
    return (
      <Txt size={14} tone='muted'>
        {pending
          ? t({ en: 'Checking daily calories…', pl: 'Sprawdzanie dziennych kalorii…' })
          : t({
              en: 'Set a calorie goal to preview this day.',
              pl: 'Ustaw cel kaloryczny, aby zobaczyć podgląd dnia.',
            })}
      </Txt>
    );
  }

  const added = Math.max(0, foodKcal);
  const projected = consumedKcal + added;
  const consumedShare = Math.min(100, (consumedKcal / goalKcal) * 100);
  const addedShare = Math.min(100 - consumedShare, (added / goalKcal) * 100);

  return (
    <View accessible style={styles.root}>
      <View style={styles.track}>
        <View style={[styles.consumed, { width: `${consumedShare}%` }]} />
        <View style={[styles.added, { width: `${addedShare}%` }]} />
      </View>
      <Txt size={14} style={styles.text} tone='muted'>
        {`${formatWhole(consumedKcal)} + `}
        <Txt size={14} style={styles.addedText}>
          {formatWhole(added)}
        </Txt>
        {' = '}
        <Txt size={14} tone={projected > goalKcal ? 'danger' : 'strong'} weight='600'>
          {formatWhole(projected)}
        </Txt>
        {` / ${formatWhole(goalKcal)} kcal`}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  added: { backgroundColor: colors.accent },
  addedText: { color: colors.accent },
  consumed: { backgroundColor: colors.mutedStrong },
  root: { gap: 8 },
  text: { fontVariant: ['tabular-nums'] },
  track: {
    backgroundColor: 'rgba(148, 163, 184, 0.18)',
    borderRadius: radius.pill,
    flexDirection: 'row',
    height: 9,
    overflow: 'hidden',
  },
});
