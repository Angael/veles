import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import PencilIcon from 'lucide-react-native/icons/pencil';
import { Pressable, StyleSheet, View } from 'react-native';
import { MEASUREMENT_SITE_KEYS } from '@/pages/body/measurements/measurementSites';
import type { ApiOutput } from '../api/callApi';
import { formatDate, formatNumber, t } from '../i18n';
import type { ScreenProps } from '../navigation/navigation';
import { nav } from '../navigation/navigation';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Screen } from '../ui/Screen';
import { EmptyState, LoadState } from '../ui/States';
import { Txt } from '../ui/Txt';
import { useRefresh } from '../ui/useRefresh';
import { bodyDayQueryOptions } from './body.query';
import { KG_DIGITS } from './bodyMetrics';
import { WeightChange } from './ChangeText';
import { MeasurementTiles } from './MeasurementTiles';

/** One day's weight, tape readings with their change, and photos. */
export function BodyDayScreen({ route }: ScreenProps<'BodyDay'>) {
  const { date } = route.params;
  const { data, error, refetch } = useQuery(bodyDayQueryOptions(date));

  return (
    <Screen
      {...useRefresh(refetch)}
      actions={
        data ? (
          <Btn
            icon={PencilIcon}
            onPress={() => nav.open('BodyEdit', { date })}
            size='sm'
            variant='outline'
          >
            {t({ en: 'Edit', pl: 'Edytuj' })}
          </Btn>
        ) : null
      }
      title={formatDate(date, {
        day: 'numeric',
        month: 'short',
        weekday: 'short',
        year: 'numeric',
      })}
    >
      {data ? <DayContent day={data} /> : null}
      {data === undefined ? <LoadState error={error} onRetry={refetch} /> : null}
      {data === null ? (
        <EmptyState
          text={t({ en: 'Nothing is saved for this day.', pl: 'Nic nie zapisano tego dnia.' })}
          title={t({ en: 'Empty day', pl: 'Pusty dzień' })}
        />
      ) : null}
    </Screen>
  );
}

function DayContent({ day }: { day: NonNullable<ApiOutput<'getBodyDay'>> }) {
  const difference = (now: number, before: number) => Math.round((now - before) * 10) / 10;
  const tiles = MEASUREMENT_SITE_KEYS.flatMap((site) => {
    const cm = day.measurements[site];
    const before = day.previousMeasurements[site];
    if (cm === undefined) return [];
    return [{ change: before === undefined ? undefined : difference(cm, before), cm, site }];
  });

  return (
    <>
      <Card>
        <View style={styles.weight}>
          {day.weightKg === null ? (
            <Txt tone='muted'>{t({ en: 'No weight', pl: 'Bez wagi' })}</Txt>
          ) : (
            <Txt size={32} tone='strong' weight='700'>
              {formatNumber(day.weightKg, KG_DIGITS)}
              <Txt size={17} tone='muted'>
                {' kg'}
              </Txt>
            </Txt>
          )}
          {day.weightKg !== null && day.previousWeightKg !== null ? (
            <WeightChange change={difference(day.weightKg, day.previousWeightKg)} suffix=' kg' />
          ) : null}
        </View>
      </Card>
      {tiles.length > 0 ? (
        <Card title={t({ en: 'Measurements', pl: 'Obwody' })}>
          <MeasurementTiles tiles={tiles} />
        </Card>
      ) : null}
      <Card title={t({ en: 'Progress photos', pl: 'Zdjęcia postępów' })}>
        {day.photos.length > 0 ? (
          <View style={styles.photos}>
            {day.photos.map((photo, index) => (
              <Pressable
                accessibilityLabel={t({
                  en: `Open photo ${index + 1}`,
                  pl: `Otwórz zdjęcie ${index + 1}`,
                })}
                accessibilityRole='imagebutton'
                android_ripple={{ color: colors.ripple, foreground: true }}
                key={photo.id}
                onPress={() => nav.open('BodyPhotos', { date: day.date })}
                style={styles.photo}
              >
                <Image
                  contentFit='cover'
                  source={photo.url}
                  style={styles.image}
                  transition={150}
                />
              </Pressable>
            ))}
          </View>
        ) : (
          <Txt tone='muted'>
            {t({ en: 'No photos for this day.', pl: 'Brak zdjęć z tego dnia.' })}
          </Txt>
        )}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  image: { flex: 1 },
  photo: {
    aspectRatio: 3 / 4,
    backgroundColor: colors.inset,
    borderRadius: radius.sm,
    flexBasis: '47%',
    flexGrow: 1,
    maxWidth: '100%',
    overflow: 'hidden',
  },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  weight: { alignItems: 'center', flexDirection: 'row', gap: space.sm },
});
