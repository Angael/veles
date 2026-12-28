import type { CalorieGoal, CalorieTotals } from '@/pages/calories/calories.api';
import ChevronUpIcon from 'lucide-react-native/icons/chevron-up';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatWhole, t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Txt } from '../ui/Txt';
import { MACROS } from './macros';
import { Meter } from './Meter';

type PinnedSummaryProps = {
  goal: CalorieGoal | null;
  onPress: () => void;
  totals: CalorieTotals;
};

/** Small day summary that stays at the top while the user scrolls the products; a tap goes up. */
export function PinnedSummary({ goal, onPress, totals }: PinnedSummaryProps) {
  const insets = useSafeAreaInsets();

  return (
    <Animated.View
      entering={FadeInUp.duration(180)}
      exiting={FadeOutUp.duration(140)}
      style={styles.root}
    >
      <Pressable
        accessibilityLabel={t({ en: 'Return to daily summary', pl: 'Wróć do podsumowania dnia' })}
        accessibilityRole='button'
        android_ripple={{ color: colors.ripple, foreground: true }}
        onPress={onPress}
        style={[styles.content, { paddingTop: insets.top + 6 }]}
      >
        <View style={styles.cell}>
          {goal ? (
            <Meter color={colors.accent} goal={goal.kcal} size='overlay' value={totals.kcal} />
          ) : null}
          <Value goal={goal?.kcal ?? null} unit=' kcal' value={totals.kcal} />
          <View style={styles.up}>
            <ChevronUpIcon color={colors.textStrong} size={16} />
          </View>
        </View>
        <View style={styles.macros}>
          {MACROS.map(({ color, key, label }) => {
            const target = goal?.[key] ?? null;
            return (
              <View key={key} style={styles.macro}>
                <Txt
                  maxFontSizeMultiplier={1.1}
                  numberOfLines={1}
                  size={12}
                  style={[styles.label, { color }]}
                  weight='600'
                >
                  {label}
                </Txt>
                <View style={styles.cell}>
                  {target === null ? null : (
                    <Meter color={color} goal={target} size='overlay' value={totals[key] ?? 0} />
                  )}
                  <Value goal={target} unit='g' value={totals[key] ?? 0} />
                </View>
              </View>
            );
          })}
        </View>
      </Pressable>
    </Animated.View>
  );
}

function Value({ goal, unit, value }: { goal: number | null; unit: string; value: number }) {
  return (
    <View style={goal === null ? styles.valuePlain : styles.value}>
      <Txt
        maxFontSizeMultiplier={1.1}
        numberOfLines={1}
        size={12}
        style={styles.valueText}
        tone='muted'
      >
        <Txt size={12} tone={goal !== null && value > goal ? 'danger' : 'strong'} weight='600'>
          {formatWhole(value)}
        </Txt>
        {goal === null ? unit : `/${formatWhole(goal)}${unit}`}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  cell: { justifyContent: 'center', minHeight: 20 },
  content: { gap: 4, paddingBottom: 6, paddingHorizontal: space.sm },
  label: { textAlign: 'center' },
  macro: { flex: 1, gap: 2 },
  macros: { flexDirection: 'row', gap: space.xs },
  root: {
    backgroundColor: '#0d1218',
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    elevation: 6,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  up: {
    backgroundColor: '#0d1218',
    borderRadius: radius.pill,
    position: 'absolute',
    right: 4,
  },
  value: {
    alignSelf: 'center',
    backgroundColor: 'rgba(13, 18, 24, 0.92)',
    borderRadius: radius.pill,
    paddingHorizontal: 7,
    position: 'absolute',
  },
  valuePlain: { alignSelf: 'center' },
  valueText: { fontVariant: ['tabular-nums'] },
});
