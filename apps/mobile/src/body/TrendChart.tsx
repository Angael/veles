import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Stop,
  Text as SvgText,
} from 'react-native-svg';
import {
  BODY_CHART_RANGE_MONTHS,
  type BodyChartRange,
  type SeriesPoint,
} from '@/pages/body/chart/chartCalculations';
import {
  buildRows,
  getXAxisTicks,
  getXDomain,
  overlayDomain,
  YEAR_IN_MS,
} from '@/pages/body/chart/trendChartData';
import { formatDate, formatNumber, parseLocalDate } from '../i18n';
import { colors, FONT } from '../theme';
import { type BodyMetric, metricColors, metricUnit } from './bodyMetrics';
import { linePath, smoothPath, valueTicks } from './chartGeometry';
import { TrendTooltip } from './TrendTooltip';

const HEIGHT = 220;
const PLOT = { bottom: HEIGHT - 28, left: 50, right: 22, top: 10 };

type TrendChartProps = {
  activeMetric: BodyMetric;
  /** Every reading per metric, so the tooltip can estimate metrics not read on a day. */
  allSeries: Map<BodyMetric, SeriesPoint[]>;
  /** Newest reading of any metric; the visible window ends here. */
  endDate: string;
  range: BodyChartRange;
  /** Readings inside the window per metric, the active one included. */
  series: Map<BodyMetric, SeriesPoint[]>;
  trend: SeriesPoint[] | undefined;
};

/**
 * The active metric on a labelled axis, with every other metric drawn faintly behind it on its own
 * scale. Touch and slide to read any day.
 */
export function TrendChart(props: TrendChartProps) {
  const { activeMetric, allSeries, series } = props;
  const [width, setWidth] = useState(0);
  const [touchedTime, setTouchedTime] = useState<number | null>(null);
  const chart = useMemo(
    () => (width > 0 ? layoutChart(props, width) : null),
    // `props` is a new object on every render; these are all of its fields.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
    [activeMetric, allSeries, props.endDate, props.range, props.trend, series, width],
  );

  function touch(x: number) {
    if (!chart) return;
    const nearest = chart.rows.reduce<(typeof chart.rows)[number] | undefined>(
      (best, row) => (!best || Math.abs(row.x - x) < Math.abs(best.x - x) ? row : best),
      undefined,
    );
    setTouchedTime(nearest?.timestamp ?? null);
  }

  const pan = Gesture.Pan()
    .activeOffsetX([-6, 6])
    .failOffsetY([-14, 14])
    .onStart((event) => touch(event.x))
    .onUpdate((event) => touch(event.x))
    .onFinalize(() => setTouchedTime(null))
    .runOnJS(true);
  const press = Gesture.LongPress()
    .minDuration(120)
    .maxDistance(1000)
    .onStart((event) => touch(event.x))
    .onEnd(() => setTouchedTime(null))
    .runOnJS(true);

  const touched = chart?.rows.find((row) => row.timestamp === touchedTime);
  const color = metricColors[activeMetric];

  return (
    <GestureDetector gesture={Gesture.Simultaneous(pan, press)}>
      <View
        collapsable={false}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        style={styles.frame}
      >
        {chart ? (
          <Svg height={HEIGHT} width={width}>
            <Defs>
              <LinearGradient id='fill' x1='0' x2='0' y1='0' y2='1'>
                <Stop offset='0' stopColor={color} stopOpacity={0.16} />
                <Stop offset='1' stopColor={color} stopOpacity={0} />
              </LinearGradient>
            </Defs>
            {chart.yTicks.map(({ label, y }) => (
              <G key={label}>
                <Line
                  stroke={colors.border}
                  strokeDasharray='3 7'
                  x1={PLOT.left}
                  x2={width - PLOT.right}
                  y1={y}
                  y2={y}
                />
                <SvgText {...styles.tick} textAnchor='end' x={PLOT.left - 8} y={y + 4}>
                  {label}
                </SvgText>
              </G>
            ))}
            {chart.xTicks.map(({ label, x }) => (
              <SvgText {...styles.tick} key={x} textAnchor='middle' x={x} y={HEIGHT - 8}>
                {label}
              </SvgText>
            ))}
            {chart.overlays.map(({ metric, points }) => (
              <G key={metric}>
                <Path
                  d={linePath(points)}
                  fill='none'
                  stroke={metricColors[metric]}
                  strokeOpacity={0.24}
                  strokeWidth={1.5}
                />
                {points.map(({ x, y }) => (
                  <Circle
                    cx={x}
                    cy={y}
                    fill={metricColors[metric]}
                    fillOpacity={0.4}
                    key={x}
                    r={1.8}
                  />
                ))}
              </G>
            ))}
            {chart.areaPath ? <Path d={chart.areaPath} fill='url(#fill)' /> : null}
            <Path
              d={linePath(chart.active)}
              fill='none'
              stroke={color}
              strokeOpacity={chart.trendPath ? 0.45 : 1}
              strokeWidth={chart.trendPath ? 1.5 : 2.5}
            />
            {chart.trendPath ? (
              <Path
                d={chart.trendPath}
                fill='none'
                stroke={color}
                strokeLinecap='round'
                strokeWidth={3}
              />
            ) : (
              chart.active.map(({ x, y }) => <Circle cx={x} cy={y} fill={color} key={x} r={3} />)
            )}
            {touched ? (
              <>
                <Line
                  stroke={colors.muted}
                  strokeOpacity={0.5}
                  x1={touched.x}
                  x2={touched.x}
                  y1={PLOT.top}
                  y2={PLOT.bottom}
                />
                {touched.y === undefined ? null : (
                  <Circle cx={touched.x} cy={touched.y} fill={color} r={4.5} />
                )}
              </>
            ) : null}
          </Svg>
        ) : null}
        {touched ? (
          <TrendTooltip
            activeMetric={activeMetric}
            allSeries={allSeries}
            metrics={[...series.keys()]}
            row={touched}
            side={touched.x > width / 2 ? 'left' : 'right'}
          />
        ) : null}
      </View>
    </GestureDetector>
  );
}

/** Turns readings into pixels once per range, metric, and width, so sliding a finger stays smooth. */
function layoutChart(
  { activeMetric, endDate, range, series, trend }: TrendChartProps,
  width: number,
) {
  const rows = buildRows(series, activeMetric, trend);
  const values = rows.flatMap((row) => {
    const value = row[activeMetric];
    return value === undefined ? [] : [value, row.trend ?? value];
  });
  const end = parseLocalDate(endDate).getTime();
  const xDomain = getXDomain(rows.at(0)?.timestamp ?? end, end, BODY_CHART_RANGE_MONTHS[range]);
  const plotWidth = width - PLOT.left - PLOT.right - 6;
  const x = (time: number) =>
    PLOT.left + 6 + ((time - xDomain[0]) / Math.max(1, xDomain[1] - xDomain[0])) * plotWidth;
  const scale = ([min, max]: [number, number]) => {
    const span = Math.max(0.1, max - min);
    return (value: number) => PLOT.bottom - ((value - min) / span) * (PLOT.bottom - PLOT.top);
  };

  const min = values.length ? Math.floor(Math.min(...values)) : 0;
  const top = values.length ? Math.ceil(Math.max(...values)) : 1;
  const max = top === min ? min + 1 : top;
  const y = scale([min, max]);
  const toPoints = (points: SeriesPoint[], toY: (value: number) => number) =>
    points.map((point) => ({
      x: x(parseLocalDate(point.date).getTime()),
      y: toY(point.value),
    }));
  const active = toPoints(series.get(activeMetric) ?? [], y);
  const first = active.at(0);
  const last = active.at(-1);
  const isLong = xDomain[1] - xDomain[0] >= YEAR_IN_MS;

  return {
    active,
    areaPath:
      first && last && first !== last
        ? `${linePath(active)}L${last.x} ${PLOT.bottom}L${first.x} ${PLOT.bottom}Z`
        : null,
    overlays: [...series].flatMap(([metric, points]) =>
      metric === activeMetric || points.length === 0
        ? []
        : [{ metric, points: toPoints(points, scale(overlayDomain(points))) }],
    ),
    rows: rows.map((row) => {
      const value = row[activeMetric];
      return { ...row, x: x(row.timestamp), y: value === undefined ? undefined : y(value) };
    }),
    trendPath: trend
      ? smoothPath(
          rows.flatMap((row) =>
            row.trend === undefined ? [] : [{ x: x(row.timestamp), y: y(row.trend) }],
          ),
        )
      : null,
    xTicks: getXAxisTicks(xDomain, width, isLong).map((time) => ({
      label: formatDate(
        new Date(time),
        isLong ? { month: 'short', year: 'numeric' } : { day: 'numeric', month: 'short' },
      ),
      x: Math.min(x(time), width - 26),
    })),
    yTicks: valueTicks(min, max).map((value) => ({
      label: `${formatNumber(value)} ${metricUnit(activeMetric)}`,
      y: y(value),
    })),
  };
}

const styles = {
  ...StyleSheet.create({ frame: { height: HEIGHT } }),
  tick: { fill: colors.mutedStrong, fontFamily: FONT, fontSize: 12 },
};
