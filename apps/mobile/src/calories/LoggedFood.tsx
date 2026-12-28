import type { CalorieLog } from '@/pages/calories/calories.api';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { formatWhole, t } from '../i18n';
import { colors } from '../theme';
import { longPressFeedback } from '../ui/haptics';
import { SwipeToDelete } from '../ui/SwipeToDelete';
import { FoodRow } from './FoodRow';

type LoggedFoodProps = {
  /** Glows once, because the AI has just turned photos into this product. */
  aiReveal: boolean;
  log: CalorieLog;
  onDelete: () => void;
  onMenu: () => void;
  onOpen: () => void;
  onToggle: () => void;
  selected: boolean;
  /** Something is selected, so a tap anywhere on the row selects too. */
  selecting: boolean;
};

/** One product in the diary: tap edits, swipe deletes, long press opens all actions. */
export function LoggedFood({
  aiReveal,
  log,
  onDelete,
  onMenu,
  onOpen,
  onToggle,
  selected,
  selecting,
}: LoggedFoodProps) {
  const glow = useSharedValue(aiReveal ? 1 : 0);
  useEffect(() => {
    if (aiReveal) glow.set(withDelay(500, withTiming(0, { duration: 1200 })));
  }, [aiReveal, glow]);
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow.get() }));

  return (
    <Animated.View
      entering={FadeIn.duration(220)}
      exiting={FadeOut.duration(140)}
      layout={LinearTransition.duration(200)}
      style={styles.row}
    >
      <SwipeToDelete enabled={!selecting} onDelete={onDelete}>
        <FoodRow
          carbs={log.carbs}
          category={log.category}
          extras={log}
          fat={log.fat}
          imageUrl={log.imageUrl}
          kcal={log.kcal}
          meta={
            log.grams === null
              ? t({ en: 'Custom entry', pl: 'Własny wpis' })
              : `${formatWhole(log.grams)} g`
          }
          name={log.name}
          onLongPress={() => {
            longPressFeedback();
            onMenu();
          }}
          onPress={selecting ? onToggle : onOpen}
          onToggle={onToggle}
          protein={log.protein}
          selected={selected}
        />
      </SwipeToDelete>
      <Animated.View pointerEvents='none' style={[styles.glow, glowStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  glow: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.primarySurfaceStrong,
    borderColor: colors.accent,
    borderWidth: 1,
  },
  row: { borderBottomColor: colors.border, borderBottomWidth: 1 },
});
