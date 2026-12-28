import type { LucideIcon } from 'lucide-react-native';
import ChevronRightIcon from 'lucide-react-native/icons/chevron-right';
import ImageIcon from 'lucide-react-native/icons/image';
import RulerIcon from 'lucide-react-native/icons/ruler';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { BodyHistoryDay } from '@/pages/body/bodyHistoryDays';
import { formatDate, t, toLocalDate } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Txt } from '../ui/Txt';
import { formatMetric } from './bodyMetrics';
import { WeightChange } from './ChangeText';

const PAGE_SIZE = 10;

/** Newest days first. The whole history is already on the phone, so older days open at once. */
export function BodyHistory({ days }: { days: BodyHistoryDay[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const remaining = days.length - visibleCount;
  const today = toLocalDate(new Date());

  return (
    <Card style={styles.card}>
      {days.slice(0, visibleCount).map((day, index) => (
        <Pressable
          accessibilityRole='button'
          android_ripple={{ color: colors.ripple }}
          key={day.date}
          onPress={() => nav.open('BodyDay', { date: day.date })}
          style={[styles.row, index > 0 ? styles.divider : null]}
        >
          <View style={styles.when}>
            <Txt numberOfLines={1} tone='muted'>
              {day.date === today
                ? t({ en: 'Today', pl: 'Dziś' })
                : formatDate(day.date, {
                    day: 'numeric',
                    month: 'short',
                    weekday: 'short',
                    ...(day.date.slice(0, 4) === today.slice(0, 4) ? {} : { year: 'numeric' }),
                  })}
            </Txt>
            {day.photoCount > 0 ? <Badge count={day.photoCount} icon={ImageIcon} /> : null}
            {day.measurementCount > 0 ? (
              <Badge count={day.measurementCount} icon={RulerIcon} />
            ) : null}
          </View>
          <Txt style={styles.numbers} tone='strong' weight='600'>
            {day.weightKg === null ? '' : formatMetric('weight', day.weightKg)}
          </Txt>
          <View style={styles.change}>
            {day.weightChange === undefined ? null : <WeightChange change={day.weightChange} />}
          </View>
          <ChevronRightIcon color={colors.muted} size={18} />
        </Pressable>
      ))}
      {remaining > 0 ? (
        <Btn
          onPress={() => setVisibleCount((count) => count + PAGE_SIZE * 2)}
          style={styles.more}
          variant='ghost'
        >
          {t({ en: `Show older (${remaining})`, pl: `Pokaż starsze (${remaining})` })}
        </Btn>
      ) : null}
    </Card>
  );
}

function Badge({ count, icon: Icon }: { count: number; icon: LucideIcon }) {
  return (
    <View style={styles.badge}>
      <Icon color={colors.muted} size={14} />
      <Txt size={12} tone='muted'>
        {count}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: 'center', flexDirection: 'row', gap: 3 },
  card: { gap: 0, overflow: 'hidden', paddingHorizontal: 0, paddingVertical: space.xs },
  change: { alignItems: 'flex-end', width: 58 },
  divider: { borderTopColor: colors.border, borderTopWidth: 1 },
  more: { alignSelf: 'center', marginTop: space.xs },
  numbers: { fontVariant: ['tabular-nums'] },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    minHeight: 52,
    paddingHorizontal: space.md,
  },
  when: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: 8 },
});
