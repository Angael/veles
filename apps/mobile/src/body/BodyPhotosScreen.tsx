import { useQuery } from '@tanstack/react-query';
import Columns2Icon from 'lucide-react-native/icons/columns-2';
import GalleryHorizontalIcon from 'lucide-react-native/icons/gallery-horizontal';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { toPhotoSlides } from '@/pages/body/photos/photoSlides';
import type { ApiOutput } from '../api/callApi';
import { i18n, t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Screen } from '../ui/Screen';
import { Segmented } from '../ui/Segmented';
import { EmptyState, LoadState } from '../ui/States';
import { bodyPhotosQueryOptions } from './body.query';
import { PhotoCompare } from './PhotoCompare';
import { PhotoDayCaption } from './PhotoDayCaption';
import { PhotoSwiper } from './PhotoSwiper';

export function BodyPhotosScreen({ route }: ScreenProps<'BodyPhotos'>) {
  const { data, error, refetch } = useQuery(bodyPhotosQueryOptions);

  return (
    <Screen title={t({ en: 'Progress photos', pl: 'Zdjęcia postępów' })}>
      {data ? (
        // New or deleted photos move the positions, so the swipers start again.
        <Photos
          data={data}
          initialDate={route.params?.date}
          key={data.days.map((day) => day.photos.length).join()}
        />
      ) : (
        <LoadState error={error} onRetry={refetch} />
      )}
    </Screen>
  );
}

type PhotosProps = { data: ApiOutput<'getBodyPhotos'>; initialDate: string | undefined };

/** One large swiper through every photo, or two next to each other to compare any two days. */
function Photos({ data, initialDate }: PhotosProps) {
  const slides = useMemo(() => toPhotoSlides(data.days, i18n), [data.days]);
  const dateIndex = initialDate ? slides.findIndex((slide) => slide.day.date === initialDate) : -1;
  const [mode, setMode] = useState<'browse' | 'compare'>(
    dateIndex === -1 && data.days.length > 1 ? 'compare' : 'browse',
  );
  const [index, setIndex] = useState(dateIndex === -1 ? slides.length - 1 : dateIndex);
  const [afterIndex, setAfterIndex] = useState(slides.length - 1);
  const slide = slides[index];

  if (!slide) {
    return (
      <EmptyState
        action={{
          label: t({ en: 'Add photos', pl: 'Dodaj zdjęcia' }),
          onPress: () => nav.replace('BodyLog'),
        }}
        text={t({
          en: 'Take them in the same pose and light each time, and the change is easy to see.',
          pl: 'Rób je w tej samej pozie i świetle, a zmiana będzie dobrze widoczna.',
        })}
        title={t({ en: 'No progress photos yet', pl: 'Brak zdjęć postępów' })}
      />
    );
  }

  return (
    <>
      <Segmented
        label={t({ en: 'Photo view', pl: 'Widok zdjęć' })}
        onChange={setMode}
        options={[
          {
            icon: GalleryHorizontalIcon,
            label: t({ en: 'Browse', pl: 'Przeglądaj' }),
            value: 'browse',
          },
          { icon: Columns2Icon, label: t({ en: 'Compare', pl: 'Porównaj' }), value: 'compare' },
        ]}
        value={mode}
      />
      {mode === 'browse' ? (
        <>
          <PhotoSwiper index={index} onIndexChange={setIndex} slides={slides} />
          <View style={styles.caption}>
            <Pressable
              accessibilityRole='button'
              android_ripple={{ color: colors.ripple }}
              onPress={() => nav.open('BodyDay', { date: slide.day.date })}
              style={styles.day}
            >
              <PhotoDayCaption day={slide.day} measurements={data.measurements} />
            </Pressable>
            {index > 0 ? (
              <Btn
                icon={Columns2Icon}
                onPress={() => {
                  setAfterIndex(index);
                  setMode('compare');
                }}
                size='sm'
                variant='outline'
              >
                {t({ en: 'Compare', pl: 'Porównaj' })}
              </Btn>
            ) : null}
          </View>
        </>
      ) : (
        <PhotoCompare
          initialAfterIndex={afterIndex}
          measurements={data.measurements}
          slides={slides}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  caption: { alignItems: 'center', flexDirection: 'row', gap: space.sm },
  day: { borderRadius: radius.sm, flex: 1, gap: 2, overflow: 'hidden', paddingVertical: 4 },
});
