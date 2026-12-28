import type { BodyMeasurementSite } from './bodyMetrics';
import { StyleSheet, View } from 'react-native';
import { MEASUREMENT_SITES } from '@/pages/body/measurements/measurementSites';
import { formatNumber, t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Txt } from '../ui/Txt';
import { CM_DIGITS, formatChange, metricColors } from './bodyMetrics';

export type MeasurementTile = {
  /** Change since the previous reading of this site; undefined when there is none. */
  change: number | undefined;
  cm: number;
  /** Which days the value and change come from, when that is not obvious. */
  note?: string;
  site: BodyMeasurementSite;
};

/** Two columns of tape readings; the dot has the color of the chart line. */
export function MeasurementTiles({ tiles }: { tiles: MeasurementTile[] }) {
  return (
    <View style={styles.grid}>
      {tiles.map(({ change, cm, note, site }) => (
        <View key={site} style={styles.tile}>
          <View style={styles.label}>
            <View style={[styles.dot, { backgroundColor: metricColors[site] }]} />
            <Txt size={14}>{t(MEASUREMENT_SITES[site].label)}</Txt>
          </View>
          <View style={styles.values}>
            <Txt size={20} style={styles.numbers} tone='strong' weight='600'>
              {formatNumber(cm, CM_DIGITS)}
              <Txt size={13} tone='muted'>
                {' cm'}
              </Txt>
            </Txt>
            <Txt size={14} style={styles.numbers} tone={change ? 'default' : 'muted'}>
              {change === undefined ? '—' : formatChange(site, change)}
            </Txt>
          </View>
          {note ? (
            <Txt size={12} tone='muted'>
              {note}
            </Txt>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  dot: { borderRadius: 4, height: 8, width: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  label: { alignItems: 'center', flexDirection: 'row', gap: 7 },
  numbers: { fontVariant: ['tabular-nums'] },
  tile: {
    backgroundColor: colors.inset,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexBasis: '47%',
    flexGrow: 1,
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  values: { alignItems: 'baseline', flexDirection: 'row', justifyContent: 'space-between' },
});
