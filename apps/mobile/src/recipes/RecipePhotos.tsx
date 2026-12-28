import { Image } from 'expo-image';
import { type Ref, useImperativeHandle, useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View, type ViewInstance } from 'react-native';
import { t } from '../i18n';
import { colors, radius } from '../theme';
import { Txt } from '../ui/Txt';
import type { Recipe } from './recipes.query';
import type { PhotoOrigin } from './usePhotoViewer';

export type RecipePhotosHandle = { show: (index: number) => void };

type RecipePhotosProps = {
  images: Recipe['images'];
  onOpen: (index: number, origin: PhotoOrigin) => void;
  ref?: Ref<RecipePhotosHandle>;
};

/** Photos of a recipe; swipe to the next one, tap to see it on the full screen. */
export function RecipePhotos({ images, onOpen, ref }: RecipePhotosProps) {
  const root = useRef<ViewInstance>(null);
  const list = useRef<FlatList<Recipe['images'][number]>>(null);
  const [index, setIndex] = useState(0);
  const [width, setWidth] = useState(0);

  useImperativeHandle(ref, () => ({
    show: (next) => list.current?.scrollToOffset({ animated: false, offset: next * width }),
  }));

  function open(position: number) {
    root.current?.measureInWindow((x, y, measuredWidth, height) =>
      onOpen(position, { height, width: measuredWidth, x, y }),
    );
  }

  return (
    <View
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      ref={root}
      style={styles.root}
    >
      {width > 0 ? (
        <FlatList
          data={images}
          getItemLayout={(_data, position) => ({
            index: position,
            length: width,
            offset: width * position,
          })}
          horizontal
          initialNumToRender={1}
          keyExtractor={(image) => image.id}
          onScroll={({ nativeEvent }) => setIndex(Math.round(nativeEvent.contentOffset.x / width))}
          pagingEnabled
          ref={list}
          renderItem={({ index: position, item }) => (
            <Pressable
              accessibilityLabel={t({
                en: `Open photo ${position + 1} on the full screen`,
                pl: `Otwórz zdjęcie ${position + 1} na pełnym ekranie`,
              })}
              accessibilityRole='imagebutton'
              onPress={() => open(position)}
              style={{ width }}
            >
              <Image contentFit='cover' source={item.url} style={styles.image} transition={120} />
            </Pressable>
          )}
          scrollEventThrottle={32}
          showsHorizontalScrollIndicator={false}
          windowSize={3}
        />
      ) : null}
      {images.length > 1 ? (
        <View pointerEvents='none' style={styles.counter}>
          <Txt size={12} style={styles.counterText} weight='500'>
            {`${index + 1} / ${images.length}`}
          </Txt>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  counter: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: radius.pill,
    bottom: 10,
    paddingHorizontal: 9,
    paddingVertical: 3,
    position: 'absolute',
    right: 10,
  },
  counterText: { color: '#ffffff', fontVariant: ['tabular-nums'] },
  image: { flex: 1 },
  root: {
    aspectRatio: 3 / 2,
    backgroundColor: colors.inset,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
});
