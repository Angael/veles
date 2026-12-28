import { Image } from 'expo-image';
import ChevronLeftIcon from 'lucide-react-native/icons/chevron-left';
import ChevronRightIcon from 'lucide-react-native/icons/chevron-right';
import { useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import type { PhotoSlide } from '@/pages/body/photos/photoSlides';
import { t } from '../i18n';
import { colors, radius } from '../theme';
import { Txt } from '../ui/Txt';

type PhotoSwiperProps = {
  index: number;
  onIndexChange: (index: number) => void;
  slides: PhotoSlide[];
};

/** Swipe or tap the arrows to change the photo. Neighbors load early, so a swipe shows them at once. */
export function PhotoSwiper({ index, onIndexChange, slides }: PhotoSwiperProps) {
  const list = useRef<FlatList<PhotoSlide>>(null);
  const [initialIndex] = useState(index);
  const [width, setWidth] = useState(0);

  function go(target: number) {
    list.current?.scrollToIndex({ animated: true, index: target });
  }

  const arrow = (step: -1 | 1) => {
    const target = index + step;
    if (!slides[target]) return null;
    const Icon = step === 1 ? ChevronRightIcon : ChevronLeftIcon;
    return (
      <Pressable
        accessibilityLabel={
          step === 1
            ? t({ en: 'Next photo', pl: 'Następne zdjęcie' })
            : t({ en: 'Previous photo', pl: 'Poprzednie zdjęcie' })
        }
        accessibilityRole='button'
        hitSlop={8}
        onPress={() => go(target)}
        style={[styles.arrow, step === 1 ? styles.end : styles.start]}
      >
        <Icon color='#ffffff' size={20} />
      </Pressable>
    );
  };

  return (
    <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={styles.root}>
      {width > 0 ? (
        <FlatList
          data={slides}
          getItemLayout={(_data, itemIndex) => ({
            index: itemIndex,
            length: width,
            offset: width * itemIndex,
          })}
          horizontal
          initialNumToRender={1}
          initialScrollIndex={initialIndex}
          keyExtractor={(slide) => slide.key}
          onScroll={({ nativeEvent }) => {
            const next = Math.round(nativeEvent.contentOffset.x / width);
            if (next !== index && slides[next]) onIndexChange(next);
          }}
          pagingEnabled
          ref={list}
          renderItem={({ item }) => (
            <Image
              accessibilityLabel={item.alt}
              contentFit='cover'
              source={item.url}
              style={{ height: '100%', width }}
              transition={120}
            />
          )}
          scrollEventThrottle={32}
          showsHorizontalScrollIndicator={false}
          windowSize={3}
        />
      ) : null}
      {arrow(-1)}
      {arrow(1)}
      {slides.length > 1 ? (
        <View style={styles.counter}>
          <Txt size={12} style={styles.counterText} weight='500'>
            {index + 1} / {slides.length}
          </Txt>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  arrow: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: radius.pill,
    height: 36,
    justifyContent: 'center',
    marginTop: -18,
    position: 'absolute',
    top: '50%',
    width: 36,
  },
  counter: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: radius.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
    position: 'absolute',
    right: 8,
    top: 8,
  },
  counterText: { color: '#ffffff' },
  end: { right: 8 },
  root: {
    aspectRatio: 3 / 4,
    backgroundColor: colors.inset,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  start: { left: 8 },
});
