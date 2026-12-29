import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Easing,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { t } from '../i18n';
import { colors } from '../theme';
import type { PickedPhoto } from './photos';

/** A chosen photo. The preparing look stays until the small photo (`uri`) is on the screen. */
export function PickedImage({ label, photo }: { label?: string; photo: Partial<PickedPhoto> }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <>
      {photo.uri ? (
        <Image
          accessibilityLabel={label}
          contentFit='cover'
          onDisplay={() => setLoaded(true)}
          onError={() => setLoaded(true)}
          source={photo.uri}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      {photo.preview && !loaded ? <PreparingPhoto uri={photo.preview} /> : null}
    </>
  );
}

/** A chosen photo while the phone makes it smaller: the photo itself, with light passing over it. */
export function PreparingPhoto({ uri }: { uri: string }) {
  const reduceMotion = useReducedMotion();
  const sweep = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    sweep.set(withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }), -1));
  }, [reduceMotion, sweep]);

  const lightStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: -160 + sweep.get() * 320 }, { rotate: '14deg' }],
  }));

  return (
    <Animated.View
      accessibilityLabel={t({ en: 'Preparing the photo', pl: 'Przygotowywanie zdjęcia' })}
      accessibilityRole='progressbar'
      style={[StyleSheet.absoluteFill, styles.root]}
    >
      <Image
        contentFit='cover'
        source={uri}
        style={[StyleSheet.absoluteFill, styles.photo]}
        transition={150}
      />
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
  root: { backgroundColor: colors.surfaceRaised, overflow: 'hidden' },
});
