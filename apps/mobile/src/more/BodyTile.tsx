import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import type { ApiOutput } from '../api/callApi';
import { formatNumber, t } from '../i18n';
import { colors } from '../theme';
import { Txt } from '../ui/Txt';
import { Tile, TileValue } from './Tile';

type Entries = ApiOutput<'getHomeDashboard'>['weightEntries'];

const HEIGHT = 34;
const oneDigit = { maximumFractionDigits: 1, minimumFractionDigits: 1 } as const;

/** Newest weight with the line of the last entries. */
export function BodyTile({ entries, index }: { entries: Entries | undefined; index: number }) {
  const latest = entries?.at(-1);
  const previous = entries?.at(-2);
  if (!latest) {
    return (
      <Tile index={index} section='Body'>
        <TileValue value={entries ? t({ en: 'No entries yet', pl: 'Brak pomiarów' }) : ''} />
      </Tile>
    );
  }
  const delta = previous ? latest.weightKg - previous.weightKg : 0;

  return (
    <Tile index={index} section='Body'>
      <Txt size={13} tone='muted'>
        <Txt size={19} tone='strong' weight='700'>
          {formatNumber(latest.weightKg, oneDigit)}
        </Txt>
        {' kg'}
        {Math.abs(delta) < 0.05
          ? null
          : `  ${formatNumber(delta, { ...oneDigit, signDisplay: 'always' })}`}
      </Txt>
      <Sparkline values={(entries ?? []).map(({ weightKg }) => weightKg)} />
    </Tile>
  );
}

function Sparkline({ values }: { values: number[] }) {
  const [width, setWidth] = useState(0);
  const min = Math.min(...values);
  const spread = Math.max(Math.max(...values) - min, 0.1);
  const line = values
    .map((value, index) => {
      const x = (index / Math.max(1, values.length - 1)) * width;
      const y = HEIGHT - 3 - ((value - min) / spread) * (HEIGHT - 6);
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join('');

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={styles.chart}>
      {width > 0 && values.length > 1 ? (
        <Svg height={HEIGHT} width={width}>
          <Defs>
            <LinearGradient id='body-tile' x1='0' x2='0' y1='0' y2='1'>
              <Stop offset='0' stopColor={colors.accent} stopOpacity={0.3} />
              <Stop offset='1' stopColor={colors.accent} stopOpacity={0} />
            </LinearGradient>
          </Defs>
          <Path d={`${line}L${width} ${HEIGHT}L0 ${HEIGHT}Z`} fill='url(#body-tile)' />
          <Path
            d={line}
            fill='none'
            stroke={colors.accent}
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
          />
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ chart: { height: HEIGHT, marginTop: 'auto' } });
