import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { formatDate, formatNumber, t } from '../i18n';
import { colors } from '../theme';
import { dayNumber, type WeightPoint } from './weightTrend';

const HEIGHT = 170;
const PADDING = 8;
const KG_DIGITS = { maximumFractionDigits: 1, minimumFractionDigits: 1 };

/** Dots are the readings; the line is the smoothed trend. Both lists have the same dates. */
export function WeightChart({ points, trend }: { points: WeightPoint[]; trend: WeightPoint[] }) {
  const [width, setWidth] = useState(0);
  const first = points[0];
  const last = points.at(-1);
  if (!first || !last) return null;

  const values = [...points, ...trend].map((point) => point.kg);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const startDay = dayNumber(first.date);
  const days = dayNumber(last.date) - startDay || 1;
  const x = (date: string) =>
    PADDING + ((dayNumber(date) - startDay) / days) * (width - 2 * PADDING);
  const y = (kg: number) => PADDING + ((max - kg) / (max - min || 1)) * (HEIGHT - 2 * PADDING);

  return (
    <View
      accessibilityLabel={t({
        en: `Weight from ${formatNumber(min, KG_DIGITS)} to ${formatNumber(max, KG_DIGITS)} kg`,
        pl: `Waga od ${formatNumber(min, KG_DIGITS)} do ${formatNumber(max, KG_DIGITS)} kg`,
      })}
      accessible
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
    >
      <View style={styles.plot}>
        {width > 0 ? (
          <Svg height={HEIGHT} width={width}>
            {[min, max].map((kg) => (
              <Line
                key={kg}
                stroke={colors.border}
                strokeWidth={1}
                x1={0}
                x2={width}
                y1={y(kg)}
                y2={y(kg)}
              />
            ))}
            {points.map((point) => (
              <Circle
                cx={x(point.date)}
                cy={y(point.kg)}
                fill={colors.accent}
                key={point.date}
                opacity={0.4}
                r={points.length > 60 ? 1.5 : 3}
              />
            ))}
            <Polyline
              fill='none'
              points={trend.map((point) => `${x(point.date)},${y(point.kg)}`).join(' ')}
              stroke={colors.accent}
              strokeLinejoin='round'
              strokeWidth={2.5}
            />
          </Svg>
        ) : null}
      </View>
      <View style={styles.labels}>
        <Text style={styles.label}>
          {formatDate(first.date, { day: 'numeric', month: 'short', year: 'numeric' })}
        </Text>
        <Text style={styles.label}>
          {formatNumber(min, KG_DIGITS)}–{formatNumber(max, KG_DIGITS)} kg
        </Text>
        <Text style={styles.label}>
          {formatDate(last.date, { day: 'numeric', month: 'short', year: 'numeric' })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.muted, fontSize: 12 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  plot: { height: HEIGHT },
});
