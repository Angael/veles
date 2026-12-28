import { pluralEn, pluralPl } from '@/lib/i18n/locale';
import StarIcon from 'lucide-react-native/icons/star';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { t } from '../i18n';
import { colors } from '../theme';
import { tick } from '../ui/haptics';

const RATINGS = [1, 2, 3, 4, 5] as const;

type StarsProps = { onChange: (rating: number) => void; value: number | null };

/** Rating from 1 to 5; the chosen stars light up one after another. */
export function Stars({ onChange, value }: StarsProps) {
  return (
    <View
      accessibilityLabel={t({ en: 'Rating', pl: 'Ocena' })}
      accessibilityRole='radiogroup'
      style={styles.stars}
    >
      {RATINGS.map((rating) => (
        <Pressable
          accessibilityLabel={t({
            en: `${rating} ${pluralEn(rating, 'star', 'stars')}`,
            pl: `${rating} ${pluralPl(rating, 'gwiazdka', 'gwiazdki', 'gwiazdek')}`,
          })}
          accessibilityRole='radio'
          accessibilityState={{ checked: rating === value }}
          android_ripple={{ borderless: true, color: colors.ripple, radius: 22 }}
          key={rating}
          onPress={() => {
            tick();
            onChange(rating);
          }}
          style={styles.button}
        >
          <Star order={rating} rating={value ?? 0} />
        </Pressable>
      ))}
    </View>
  );
}

function Star({ order, rating }: { order: number; rating: number }) {
  const selected = order <= rating;
  const scale = useSharedValue(1);
  const shownRating = useRef(rating);

  useEffect(() => {
    if (shownRating.current === rating) return;
    shownRating.current = rating;
    if (order > rating) return;
    scale.set(
      withDelay(
        order * 35,
        withSequence(
          withTiming(1.35, { duration: 90 }),
          withSpring(1, { damping: 9, stiffness: 260 }),
        ),
      ),
    );
  }, [order, rating, scale]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  return (
    <Animated.View style={style}>
      <StarIcon
        color={selected ? colors.accent : colors.mutedStrong}
        fill={selected ? colors.accent : 'none'}
        size={26}
        strokeWidth={1.8}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: { alignItems: 'center', height: 44, justifyContent: 'center', width: 42 },
  stars: { flexDirection: 'row', marginLeft: -8 },
});
