import { useQuery } from '@tanstack/react-query';
import CalendarPlusIcon from 'lucide-react-native/icons/calendar-plus';
import EllipsisIcon from 'lucide-react-native/icons/ellipsis';
import FileUpIcon from 'lucide-react-native/icons/file-up';
import ImagesIcon from 'lucide-react-native/icons/images';
import PlusIcon from 'lucide-react-native/icons/plus';
import { useMemo, useState } from 'react';
import { buildHistoryDays } from '@/pages/body/bodyHistoryDays';
import { groupReadingsBySite, summarizeSites } from '@/pages/body/measurements/measurementReadings';
import type { ApiOutput } from '../api/callApi';
import { formatDate, t } from '../i18n';
import { nav } from '../navigation/navigation';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Fab } from '../ui/Fab';
import { Menu } from '../ui/Menu';
import { Screen } from '../ui/Screen';
import { EmptyState, LoadState } from '../ui/States';
import { Txt } from '../ui/Txt';
import { useRefresh } from '../ui/useRefresh';
import { bodyOverviewQueryOptions } from './body.query';
import { BodyHistory } from './BodyHistory';
import { BodyOverview } from './BodyOverview';
import { toSeriesByMetric } from './bodySeries';
import { MeasurementTiles } from './MeasurementTiles';
import { RecentPhotos } from './RecentPhotos';

/** Body section: chart, tape readings, photos, and the day log; logging opens from the button. */
export function BodyScreen() {
  const { data, error, refetch } = useQuery(bodyOverviewQueryOptions);
  const [menuOpen, setMenuOpen] = useState(false);
  const refresh = useRefresh(refetch);

  return (
    <Screen
      {...refresh}
      actions={
        <Btn
          icon={EllipsisIcon}
          label={t({ en: 'More actions', pl: 'Więcej akcji' })}
          onPress={() => setMenuOpen(true)}
          variant='ghost'
        />
      }
      floating={
        <Fab icon={PlusIcon} onPress={() => nav.open('BodyLog')}>
          {t({ en: 'Log', pl: 'Zapisz' })}
        </Fab>
      }
      kind='section'
      title={t({ en: 'Body', pl: 'Miary' })}
    >
      {data ? <BodyContent overview={data} /> : <LoadState error={error} onRetry={refetch} />}
      <Menu
        items={[
          {
            description: t({
              en: 'Weight, measurements, and photos for a missed day',
              pl: 'Waga, obwody i zdjęcia z pominiętego dnia',
            }),
            icon: CalendarPlusIcon,
            label: t({ en: 'Add for another date', pl: 'Dodaj dla innej daty' }),
            onPress: () => nav.open('BodyLog'),
          },
          {
            description: t({ en: 'Browse and compare', pl: 'Przeglądaj i porównuj' }),
            icon: ImagesIcon,
            label: t({ en: 'Progress photos', pl: 'Zdjęcia postępów' }),
            onPress: () => nav.open('BodyPhotos'),
          },
          {
            description: t({
              en: 'Paste weight history from another app',
              pl: 'Wklej historię wagi z innej aplikacji',
            }),
            icon: FileUpIcon,
            label: t({ en: 'Import weight', pl: 'Importuj wagę' }),
            onPress: () => nav.open('BodyImport'),
          },
        ]}
        onClose={() => setMenuOpen(false)}
        open={menuOpen}
        title={t({ en: 'Body', pl: 'Miary' })}
      />
    </Screen>
  );
}

function BodyContent({ overview }: { overview: ApiOutput<'getBodyOverview'> }) {
  const { days, lastTapeDate, seriesByMetric, sites } = useMemo(() => {
    const summary = summarizeSites(groupReadingsBySite(overview.measurements));
    return {
      days: buildHistoryDays(overview.weights, overview.measurements),
      lastTapeDate: summary.map(({ latest }) => latest.date).reduce((a, b) => (a > b ? a : b), ''),
      seriesByMetric: toSeriesByMetric(overview),
      sites: summary,
    };
  }, [overview]);

  return (
    <>
      {seriesByMetric.size > 0 ? (
        <BodyOverview seriesByMetric={seriesByMetric} />
      ) : (
        <EmptyState
          text={t({
            en: 'Tap Log to save your weight. Tape measurements and photos go in the same place. Data from another app? Import your weight from the ⋯ menu.',
            pl: 'Dotknij Zapisz, aby zapisać wagę. Obwody i zdjęcia dodasz w tym samym miejscu. Masz dane z innej aplikacji? Zaimportuj wagę z menu ⋯.',
          })}
          title={t({ en: 'Track your body', pl: 'Śledź swoje miary' })}
        />
      )}
      {sites.length > 0 ? (
        <Card
          title={t({ en: 'Measurements', pl: 'Obwody' })}
          trailing={
            <Txt size={13} tone='muted'>
              {formatDate(lastTapeDate, { day: 'numeric', month: 'short', weekday: 'short' })}
            </Txt>
          }
        >
          <MeasurementTiles
            tiles={sites.map(({ change, latest, site }) => ({ change, cm: latest.value, site }))}
          />
        </Card>
      ) : null}
      <RecentPhotos photos={overview.recentPhotos} />
      {days.length > 0 ? <BodyHistory days={days} /> : null}
    </>
  );
}
