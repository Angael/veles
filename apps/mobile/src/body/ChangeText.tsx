import { StyleSheet, View } from 'react-native';
import { getChangeDirection } from '@/pages/body/chart/chartCalculations';
import { colors, radius } from '../theme';
import { Txt } from '../ui/Txt';
import { formatChange } from './bodyMetrics';

/** Weight change as a pill; going down is green, as on the website. */
export function WeightChange({ change, suffix = '' }: { change: number; suffix?: string }) {
  const down = getChangeDirection(change) === 'down';

  return (
    <View style={[styles.pill, down ? styles.down : null]}>
      <Txt size={13} style={styles.numbers} tone={down ? 'success' : 'default'} weight='600'>
        {formatChange('weight', change)}
        {suffix}
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  down: { backgroundColor: colors.successSurface },
  numbers: { fontVariant: ['tabular-nums'] },
  pill: {
    backgroundColor: 'rgba(153, 165, 177, 0.14)',
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
});
