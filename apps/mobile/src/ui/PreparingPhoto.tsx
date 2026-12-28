import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { t } from '../i18n';

/** A chosen photo while the phone makes it smaller: the photo itself, with light passing over it. */
export function PreparingPhoto({ uri }: { uri: string }) {
  const reduceMotion = useReducedMotion();
  const sweep = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    sweep.set(withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }), -1));
  }, [reduceMotion, sweep]);

  const lightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: `${-120 + sweep.get() * 240}%` }, { rotate: '14deg' }],
  }));

  return (
    <Animated.View
      accessibilityLabel={t({ en: 'Preparing the photo', pl: 'Przygotowywanie zdjęcia' })}
      accessibilityRole='progressbar'
      entering={FadeIn.duration(180)}
      exiting={FadeOut.duration(180)}
      style={[StyleSheet.absoluteFill, styles.root]}
    >
      <Image contentFit='cover' source={uri} style={[StyleSheet.absoluteFill, styles.photo]} />
      <Animated.View style={[styles.light, lightStyle]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  light: {
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    height: '150%',
    left: '25%',
    position: 'absolute',
    top: '-25%',
    width: '50%',
  },
  photo: { opacity: 0.55 },
  root: { overflow: 'hidden' },
});
