import type { ReactNode } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '../theme';

type PressableScaleProps = {
  children: ReactNode;
  label: string;
  onPress: () => void;
  /** Shape and colors of the pressed surface. */
  style?: StyleProp<ViewStyle>;
  /** Place in the layout. */
  wrapperStyle?: StyleProp<ViewStyle>;
};

/** Large tappable card that gives way a little under the finger. */
export function PressableScale({
  children,
  label,
  onPress,
  style,
  wrapperStyle,
}: PressableScaleProps) {
  const pressed = useSharedValue(0);
  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: 1 - pressed.get() * 0.035 }],
  }));

  return (
    <Animated.View style={[wrapperStyle, scaleStyle]}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole='button'
        android_ripple={{ color: colors.ripple, foreground: true }}
        onPress={onPress}
        onPressIn={() => pressed.set(withTiming(1, { duration: 90 }))}
        onPressOut={() => pressed.set(withSpring(0, { dampingRatio: 0.55, duration: 380 }))}
        style={[style, { overflow: 'hidden' }]}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}
