import type { FoodShareRecipient } from '@/pages/calories/dashboard/foodLogShares.api';
import { useQuery } from '@tanstack/react-query';
import { StyleSheet, View } from 'react-native';
import { formatWhole, t } from '../i18n';
import { colors, space } from '../theme';
import { Txt } from '../ui/Txt';
import { GoalPreview } from './GoalPreview';
import { MACROS } from './macros';
import { Meter } from './Meter';
import { sharedDayQueryOptions } from './shares.query';

type SharedDayProps = {
  /** Shows what the friend's day would be with these kcal, instead of the products. */
  addedKcal?: number;
  date: string;
  friend: FoodShareRecipient;
};

/** One day of a friend who shares their diary with this user. */
export function SharedDay({ addedKcal, date, friend }: SharedDayProps) {
  const { data, isPending } = useQuery(sharedDayQueryOptions(friend.id, date));
  if (!data) {
    return (
      <Txt tone='muted'>
        {friend.name}
        {isPending
          ? t({ en: ' — Loading diary…', pl: ' — Wczytywanie dziennika…' })
          : t({ en: ' — Diary unavailable', pl: ' — Dziennik niedostępny' })}
      </Txt>
    );
  }
  const { goalKcal, logs, totals } = data;

  return (
    <View style={styles.root}>
      <Txt tone='strong' weight='600'>
        {friend.name}
      </Txt>
      {addedKcal === undefined ? (
        <>
          <Txt tone='muted'>
            <Txt size={20} tone='strong' weight='600'>
              {formatWhole(totals.kcal)}
            </Txt>
            {goalKcal === null ? ' kcal' : ` / ${formatWhole(goalKcal)} kcal`}
          </Txt>
          {goalKcal === null ? null : (
            <Meter color={colors.accent} goal={goalKcal} size='sm' value={totals.kcal} />
          )}
          <View style={styles.macros}>
            {MACROS.map(({ color, key, label }) => (
              <Txt key={key} size={13} tone='muted'>
                <Txt size={13} style={{ color }}>
                  {label}
                </Txt>
                {` ${formatWhole(totals[key] ?? 0)} g`}
              </Txt>
            ))}
          </View>
          {logs.length > 0 ? (
            logs.map((log) => (
              <View key={log.id} style={styles.log}>
                <View style={styles.name}>
                  <Txt tone='strong' weight='500'>
                    {log.name}
                  </Txt>
                  {log.grams === null ? null : (
                    <Txt size={13} tone='muted'>{`${formatWhole(log.grams)} g`}</Txt>
                  )}
                </View>
                <Txt size={14}>{`${formatWhole(log.kcal)} kcal`}</Txt>
              </View>
            ))
          ) : (
            <Txt size={14} tone='muted'>
              {t({ en: 'No products logged yet.', pl: 'Brak zapisanych produktów.' })}
            </Txt>
          )}
        </>
      ) : null}
      {addedKcal === undefined ? null : (
        <GoalPreview
          consumedKcal={totals.kcal}
          foodKcal={addedKcal}
          goalKcal={goalKcal}
          pending={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  log: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: space.sm,
    paddingTop: space.xs,
  },
  macros: { columnGap: space.sm, flexDirection: 'row', flexWrap: 'wrap' },
  name: { flex: 1, gap: 1 },
  root: { gap: space.xs },
});
