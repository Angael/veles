import type { CalorieGoal, CalorieTotals } from '@/pages/calories/calories.api';
import GoalIcon from 'lucide-react-native/icons/goal';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatNumber, formatWhole, t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Txt } from '../ui/Txt';
import { ExtrasSummary } from './ExtrasSummary';
import { MACROS } from './macros';
import { Meter } from './Meter';
import { useCountUp } from './useCountUp';

type DaySummaryProps = {
  goal: CalorieGoal | null;
  /** Bottom of the macro row inside the page; below it the small pinned summary takes over. */
  onMacrosBottom: (y: number) => void;
  totals: CalorieTotals;
};

/** Eaten kcal and macros of one day against the goals. */
export function DaySummary({ goal, onMacrosBottom, totals }: DaySummaryProps) {
  const shownKcal = useCountUp(totals.kcal);
  const offsets = useRef({ card: 0, macros: 0 });

  function measure(part: 'card' | 'macros', y: number) {
    offsets.current[part] = y;
    onMacrosBottom(offsets.current.card + offsets.current.macros);
  }

  return (
    <View onLayout={(event) => measure('card', event.nativeEvent.layout.y)}>
      <Card style={styles.card}>
        <View style={styles.top}>
          <Txt style={styles.amount} tone='muted'>
            <Txt size={38} style={styles.kcal} tone='strong' weight='700'>
              {formatWhole(shownKcal)}
            </Txt>
            {goal
              ? ` / ${formatWhole(goal.kcal)} kcal`
              : t({ en: ' kcal eaten', pl: ' kcal zjedzone' })}
          </Txt>
          <Btn
            icon={GoalIcon}
            label={t({ en: 'Edit goals', pl: 'Edytuj cele' })}
            onPress={() => nav.open('Goals')}
            size='sm'
            variant='outline'
          >
            {goal ? undefined : t({ en: 'Set goals', pl: 'Ustaw cele' })}
          </Btn>
        </View>
        {goal ? (
          <>
            <Meter color={colors.accent} goal={goal.kcal} size='lg' value={totals.kcal} />
            <EnergyStatus consumed={totals.kcal} goal={goal.kcal} />
          </>
        ) : (
          <Txt size={14} tone='muted'>
            {t({
              en: 'Set a daily goal to see how much is left.',
              pl: 'Ustaw dzienny cel, aby zobaczyć, ile zostało.',
            })}
          </Txt>
        )}
        <View
          onLayout={({ nativeEvent: { layout } }) => measure('macros', layout.y + layout.height)}
          style={styles.macros}
        >
          {MACROS.map(({ color, key, label }) => {
            const value = totals[key] ?? 0;
            const target = goal?.[key] ?? null;
            return (
              <View accessible key={key} style={styles.macro}>
                <Txt numberOfLines={1} size={14} style={{ color }} weight='600'>
                  {label}
                </Txt>
                <Txt numberOfLines={1} size={14} style={styles.value}>
                  <Txt
                    size={14}
                    tone={target !== null && value > target ? 'danger' : 'strong'}
                    weight='600'
                  >
                    {formatWhole(value)}
                  </Txt>
                  {target === null ? ' g' : ` / ${formatWhole(target)} g`}
                </Txt>
                {target === null ? null : (
                  <Meter color={color} goal={target} size='sm' value={value} />
                )}
              </View>
            );
          })}
        </View>
        <ExtrasSummary goal={goal} totals={totals} />
      </Card>
    </View>
  );
}

function EnergyStatus({ consumed, goal }: { consumed: number; goal: number }) {
  const over = consumed > goal;

  return (
    <View style={styles.status}>
      <Txt size={14} tone='muted'>
        <Txt size={14} tone={over ? 'danger' : 'strong'} weight='600'>
          {formatWhole(Math.abs(goal - consumed))}
        </Txt>
        {over ? t({ en: ' kcal over goal', pl: ' kcal ponad cel' }) : null}
        {over ? null : t({ en: ' kcal left', pl: ' kcal zostało' })}
      </Txt>
      {goal > 0 ? (
        <Txt size={14} style={styles.value}>
          {formatNumber(consumed / goal, { maximumFractionDigits: 0, style: 'percent' })}
        </Txt>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  amount: { flex: 1, lineHeight: 44 },
  card: { backgroundColor: 'rgba(22, 38, 50, 0.62)', borderColor: 'rgba(125, 211, 252, 0.22)' },
  kcal: { fontVariant: ['tabular-nums'], letterSpacing: -1.6, lineHeight: 44 },
  macro: { flex: 1, gap: 4 },
  macros: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: space.sm,
    paddingTop: space.sm,
  },
  status: { flexDirection: 'row', justifyContent: 'space-between' },
  top: { alignItems: 'center', flexDirection: 'row', gap: space.xs },
  value: { color: colors.mutedStrong, fontVariant: ['tabular-nums'] },
});
