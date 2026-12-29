import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import type { ApiOutput } from '../api/callApi';
import { MACROS } from '../calories/macros';
import { Meter } from '../calories/Meter';
import { useCountUp } from '../calories/useCountUp';
import { formatWhole, t } from '../i18n';
import { colors, space } from '../theme';
import { Txt } from '../ui/Txt';
import { Tile } from './Tile';

type Nutrition = ApiOutput<'getHomeDashboard'>['nutrition'];

const SIZE = 104;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const LENGTH = 2 * Math.PI * RADIUS;
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Today's kcal in a ring and the macros next to it, as in the home screen widget. */
export function TodayTile({ nutrition }: { nutrition: Nutrition | undefined }) {
  const goal = nutrition?.goal ?? null;
  const totals = nutrition?.totals;
  const kcal = totals?.kcal ?? 0;
  const shownKcal = useCountUp(kcal);

  return (
    <Tile index={0} section='Calories' wide>
      <View style={styles.row}>
        <View style={styles.ring}>
          <Ring goal={goal?.kcal ?? 0} value={kcal} />
          <Txt size={22} style={styles.kcal} tone='strong' weight='700'>
            {formatWhole(shownKcal)}
          </Txt>
          <Txt size={12} tone='muted'>
            {goal ? t({ en: 'of ', pl: 'z ' }) + formatWhole(goal.kcal) : 'kcal'}
          </Txt>
        </View>
        <View style={styles.macros}>
          {MACROS.map(({ color, key, label }) => {
            const value = totals?.[key] ?? 0;
            const target = goal?.[key] ?? null;
            return (
              <View key={key} style={styles.macro}>
                <View style={styles.macroText}>
                  <Txt size={13} style={{ color }} weight='600'>
                    {label}
                  </Txt>
                  <Txt size={13} tone='muted'>
                    {formatWhole(value)}
                    {target === null ? ' g' : ` / ${formatWhole(target)} g`}
                  </Txt>
                </View>
                <Meter color={color} goal={target ?? Math.max(value, 1)} size='sm' value={value} />
              </View>
            );
          })}
        </View>
      </View>
    </Tile>
  );
}

/** Closes at the goal; the red part shows what is over it. */
function Ring({ goal, value }: { goal: number; value: number }) {
  const reduceMotion = useReducedMotion();
  const scale = Math.max(goal, value, 1);
  const share = goal > 0 ? Math.min(value, goal) / scale : 0;
  const isOver = goal > 0 && value > goal;
  const progress = useSharedValue(0);

  useEffect(() => {
    const timing = { duration: reduceMotion ? 0 : 800, easing: Easing.out(Easing.cubic) };
    progress.set(withTiming(share, timing));
  }, [progress, reduceMotion, share]);
  const arcProps = useAnimatedProps(() => ({
    strokeDashoffset: LENGTH * (1 - progress.get()),
    strokeOpacity: progress.get() > 0.002 ? 1 : 0,
  }));

  return (
    <Svg height={SIZE} style={styles.svg} width={SIZE}>
      <Circle
        cx={SIZE / 2}
        cy={SIZE / 2}
        fill='none'
        r={RADIUS}
        stroke={isOver ? colors.dangerStrong : 'rgba(148, 163, 184, 0.18)'}
        strokeWidth={STROKE}
      />
      <AnimatedCircle
        animatedProps={arcProps}
        cx={SIZE / 2}
        cy={SIZE / 2}
        fill='none'
        r={RADIUS}
        stroke={colors.accent}
        strokeDasharray={LENGTH}
        strokeLinecap={isOver ? 'butt' : 'round'}
        strokeWidth={STROKE}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  kcal: { fontVariant: ['tabular-nums'], letterSpacing: -0.6 },
  macro: { gap: 5 },
  macros: { flex: 1, gap: space.xs },
  macroText: { flexDirection: 'row', justifyContent: 'space-between' },
  ring: { alignItems: 'center', height: SIZE, justifyContent: 'center', width: SIZE },
  row: { alignItems: 'center', flexDirection: 'row', gap: space.lg, paddingTop: 2 },
  svg: { position: 'absolute', transform: [{ rotate: '-90deg' }] },
});
