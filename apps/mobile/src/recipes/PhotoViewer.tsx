import { Image } from 'expo-image';
import XIcon from 'lucide-react-native/icons/x';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { t } from '../i18n';
import { radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Txt } from '../ui/Txt';
import { type PhotoOrigin, usePhotoViewer } from './usePhotoViewer';

type PhotoViewerProps = {
  images: { id: string; url: string }[];
  initialIndex: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
  /** Place of the photo on the page; the viewer grows out of it. */
  origin: PhotoOrigin;
};

/** Full-screen photos: swipe to the next one, pinch or double-tap to zoom, swipe down to close. */
export function PhotoViewer({
  images,
  initialIndex,
  onClose,
  onIndexChange,
  origin,
}: PhotoViewerProps) {
  const insets = useSafeAreaInsets();
  const { height, width } = useWindowDimensions();
  const [index, setIndex] = useState(initialIndex);
  const viewer = usePhotoViewer({
    count: images.length,
    height,
    initialIndex,
    onClose,
    onIndexChange: (next) => {
      setIndex(next);
      onIndexChange(next);
    },
    origin,
    width,
  });
  const close = useRef(viewer.close);
  close.current = viewer.close;

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      close.current();
      return true;
    });
    return () => subscription.remove();
  }, []);

  return (
    <View accessibilityViewIsModal style={StyleSheet.absoluteFill}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, viewer.backdropStyle]} />
      <GestureDetector gesture={viewer.gesture}>
        <Animated.View style={[StyleSheet.absoluteFill, viewer.contentStyle]}>
          {images.map((image, position) => (
            <Page
              key={image.id}
              label={t({
                en: `Photo ${position + 1} of ${images.length}`,
                pl: `Zdjęcie ${position + 1} z ${images.length}`,
              })}
              near={Math.abs(position - index) <= 1}
              onAspect={(aspect) => viewer.setAspect(position, aspect)}
              pager={viewer.pager}
              position={position}
              url={image.url}
              width={width}
              zoomStyle={position === index ? viewer.zoomStyle : null}
            />
          ))}
        </Animated.View>
      </GestureDetector>
      <Animated.View
        pointerEvents='box-none'
        style={[styles.bar, { top: insets.top + space.xs }, viewer.backdropStyle]}
      >
        <Btn
          icon={XIcon}
          label={t({ en: 'Close', pl: 'Zamknij' })}
          onPress={viewer.close}
          variant='outline'
        />
        {images.length > 1 ? (
          <View style={styles.counter}>
            <Txt size={14} style={styles.counterText} weight='500'>
              {`${index + 1} / ${images.length}`}
            </Txt>
          </View>
        ) : null}
      </Animated.View>
    </View>
  );
}

type PageProps = {
  label: string;
  /** Only the open photo and its neighbors load. */
  near: boolean;
  onAspect: (aspect: number) => void;
  pager: SharedValue<number>;
  position: number;
  url: string;
  width: number;
  zoomStyle: ReturnType<typeof usePhotoViewer>['zoomStyle'] | null;
};

function Page({ label, near, onAspect, pager, position, url, width, zoomStyle }: PageProps) {
  const pageStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pager.get() + position * width }],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, pageStyle]}>
      <Animated.View style={[styles.fill, zoomStyle]}>
        {near ? (
          <Image
            accessibilityLabel={label}
            contentFit='contain'
            onLoad={({ source }) => onAspect(source.width / source.height)}
            source={url}
            style={styles.fill}
          />
        ) : null}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: '#000000' },
  bar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    left: space.sm,
    position: 'absolute',
    right: space.sm,
  },
  counter: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  counterText: { color: '#ffffff', fontVariant: ['tabular-nums'] },
  fill: { flex: 1 },
});
