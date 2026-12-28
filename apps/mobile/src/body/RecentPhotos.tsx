import { Image } from 'expo-image';
import Columns2Icon from 'lucide-react-native/icons/columns-2';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import type { ApiOutput } from '../api/callApi';
import { formatDate, t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Txt } from '../ui/Txt';

type RecentPhotosProps = { photos: ApiOutput<'getBodyOverview'>['recentPhotos'] };

/** Latest photo days. A tap opens that day; Compare opens the first photo next to the last. */
export function RecentPhotos({ photos }: RecentPhotosProps) {
  return (
    <Card
      title={t({ en: 'Progress photos', pl: 'Zdjęcia postępów' })}
      trailing={
        photos.length > 1 ? (
          <Btn
            icon={Columns2Icon}
            onPress={() => nav.open('BodyPhotos')}
            size='sm'
            variant='outline'
          >
            {t({ en: 'Compare', pl: 'Porównaj' })}
          </Btn>
        ) : null
      }
    >
      {photos.length > 0 ? (
        <ScrollView
          contentContainerStyle={styles.strip}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.scroll}
        >
          {photos.map(({ date, photo }) => {
            const label = formatDate(date, { day: 'numeric', month: 'short' });
            return (
              <Pressable
                accessibilityLabel={t({ en: `Photos from ${label}`, pl: `Zdjęcia z ${label}` })}
                accessibilityRole='button'
                android_ripple={{ color: colors.ripple, foreground: true }}
                key={date}
                onPress={() => nav.open('BodyPhotos', { date })}
                style={styles.thumb}
              >
                <Image
                  contentFit='cover'
                  source={photo.url}
                  style={styles.image}
                  transition={150}
                />
                <View style={styles.date}>
                  <Txt size={12} style={styles.dateText} weight='500'>
                    {label}
                  </Txt>
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : (
        <Txt tone='muted'>
          {t({
            en: 'Add photos when you log. The same pose and light each time makes changes easy to see.',
            pl: 'Dodaj zdjęcia przy pomiarze. Ta sama poza i światło za każdym razem ułatwią porównanie.',
          })}
        </Txt>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  date: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    borderRadius: radius.pill,
    bottom: 6,
    left: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    position: 'absolute',
  },
  dateText: { color: '#ffffff' },
  image: { flex: 1 },
  scroll: { marginHorizontal: -space.md },
  strip: { gap: space.xs, paddingHorizontal: space.md },
  thumb: {
    backgroundColor: colors.inset,
    borderRadius: radius.sm,
    height: 156,
    overflow: 'hidden',
    width: 117,
  },
});
