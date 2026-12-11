import { useNavigate } from '@tanstack/react-router';
import { PlusIcon } from 'lucide-react';
import { useMemo } from 'react';
import { Card } from '@/components/ui/card/Card';
import { FloatingButton } from '@/components/ui/floating-button/FloatingButton';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { BodyHistory } from './BodyHistory';
import { buildHistoryDays } from './bodyHistoryDays';
import css from './BodyPage.module.css';
import type { getBodyOverview } from './body.api';
import { BodyOverview } from './chart/BodyOverview';
import type { BodyMetric } from './chart/bodyMetrics';
import type { getBodyChartSettings } from './weight.api';
import type { SeriesPoint } from './chart/chartCalculations';
import { BodyLogSheet } from './entry/BodyLogSheet';
import type { BodyValues } from './entry/bodyLogState';
import { groupReadingsBySite } from './measurements/measurementReadings';
import { MeasurementsCard } from './measurements/MeasurementsCard';
import type { MeasurementsCm } from './measurements/measurementSites';
import { RecentPhotosCard } from './photos/RecentPhotosCard';

type BodyPageProps = {
  chartSettings: Awaited<ReturnType<typeof getBodyChartSettings>>;
  /** True while the log sheet is open; it lives in the URL so Back closes it. */
  logOpen: boolean;
  overview: Awaited<ReturnType<typeof getBodyOverview>>;
};

/**
 * Body section: one chart with every tracked metric, latest tape readings (only once the user
 * measures), recent photos, and the day log. Logging lives in a sheet behind the floating button.
 */
export function BodyPage({ chartSettings, logOpen, overview }: BodyPageProps) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { measurements, recentPhotos, weights } = overview;
  const bySite = useMemo(() => groupReadingsBySite(measurements), [measurements]);
  const seriesByMetric = useMemo(() => {
    // Photo-only days have no weigh-in and stay out of the chart.
    const weightSeries = weights.flatMap(({ date, weightKg }) =>
      weightKg === null ? [] : [{ date, value: weightKg }],
    );
    const series = new Map<BodyMetric, SeriesPoint[]>(
      weightSeries.length > 0 ? [['weight', weightSeries]] : [],
    );
    for (const [site, points] of bySite) series.set(site, points);
    return series;
  }, [weights, bySite]);
  const days = useMemo(() => buildHistoryDays(weights, measurements), [weights, measurements]);
  const trackedSites = [...bySite.keys()];
  const latest = latestValues(seriesByMetric);

  function setLogOpen(open: boolean) {
    void navigate({
      replace: !open,
      resetScroll: false,
      search: open ? { log: 'new' } : {},
      to: '/body',
    });
  }

  return (
    <main className={css.page}>
      {seriesByMetric.size > 0 ? (
        <div data-appear>
          <BodyOverview
            initialRange={chartSettings.range}
            initialView={chartSettings.view}
            seriesByMetric={seriesByMetric}
          />
        </div>
      ) : (
        <Card as='section' className={css.emptyState} data-appear>
          <h1>{t({ en: 'Track your body', pl: 'Śledź swoje miary' })}</h1>
          <p>
            {t({
              en: 'Tap + to log your weight; tape measurements and photos go in the same place when you want them. Coming from another app? Import your weight from the ⋯ menu.',
              pl: 'Dotknij +, aby zapisać wagę; obwody i zdjęcia dodasz tam samo, kiedy zechcesz. Masz dane z innej aplikacji? Zaimportuj wagę z menu ⋯.',
            })}
          </p>
        </Card>
      )}
      {bySite.size > 0 ? (
        <div data-appear='1'>
          <MeasurementsCard bySite={bySite} />
        </div>
      ) : null}
      <div data-appear='2'>
        <RecentPhotosCard photos={recentPhotos} />
      </div>
      {days.length > 0 ? (
        <div data-appear='3'>
          <BodyHistory days={days} />
        </div>
      ) : null}
      <FloatingButton icon={<PlusIcon aria-hidden='true' />} onClick={() => setLogOpen(true)}>
        {t({ en: 'Log', pl: 'Zapisz' })}
      </FloatingButton>
      <BodyLogSheet
        latest={latest}
        onClose={() => setLogOpen(false)}
        open={logOpen}
        savedOn={(date) => valuesOn(date, overview)}
        trackedSites={trackedSites}
      />
    </main>
  );
}

/** Newest weight and newest reading per tape site; the quick-log fields start at these. */
function latestValues(seriesByMetric: Map<BodyMetric, SeriesPoint[]>): BodyValues {
  const measurements: MeasurementsCm = {};

  for (const [metric, points] of seriesByMetric) {
    const point = points.at(-1);
    if (metric !== 'weight' && point) measurements[metric] = point.value;
  }

  return { measurements, weightKg: seriesByMetric.get('weight')?.at(-1)?.value ?? null };
}

/** What one date already has saved. */
function valuesOn(date: string, overview: BodyPageProps['overview']): BodyValues {
  const measurements: MeasurementsCm = {};

  for (const reading of overview.measurements) {
    if (reading.date === date) measurements[reading.site] = reading.cm;
  }

  const weightKg = overview.weights.find((entry) => entry.date === date)?.weightKg ?? null;
  return { measurements, weightKg };
}
