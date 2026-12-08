import { useMemo, useRef, useState } from 'react';
import { Card } from '@/components/ui/card/Card';
import { BodyHistory } from './BodyHistory';
import { buildHistoryDays } from './bodyHistoryDays';
import css from './BodyPage.module.css';
import type { getBodyOverview } from './body.api';
import { type BodyMetric, BodyOverview } from './chart/BodyOverview';
import type { BodyChartRange } from './chart/chartCalculations';
import { groupReadingsBySite } from './measurements/measurementReadings';
import { MeasurementsCard } from './measurements/MeasurementsCard';
import { RecentPhotosCard } from './photos/RecentPhotosCard';
import { TodayWeightForm } from './TodayWeightForm';
import { useI18n } from '@/lib/i18n/I18nProvider';

type BodyPageProps = {
  initialChartRange: BodyChartRange;
  overview: Awaited<ReturnType<typeof getBodyOverview>>;
};

/**
 * Body section: chart for the picked metric, one-tap weigh-in, latest tape readings (a tap charts
 * that site), recent photos, and the day log.
 */
export function BodyPage({ initialChartRange, overview }: BodyPageProps) {
  const { t } = useI18n();
  const { measurements, recentPhotos, weights } = overview;
  const chartRef = useRef<HTMLDivElement>(null);
  // Photo-only days have no weigh-in and stay out of the weight chart.
  const weighIns = useMemo(
    () => weights.flatMap(({ date, weightKg }) => (weightKg === null ? [] : [{ date, weightKg }])),
    [weights],
  );
  const weightSeries = useMemo(
    () => weighIns.map((entry) => ({ date: entry.date, value: entry.weightKg })),
    [weighIns],
  );
  const bySite = useMemo(() => groupReadingsBySite(measurements), [measurements]);
  const metrics: BodyMetric[] = [
    ...(weighIns.length > 0 ? ['weight' as const] : []),
    ...bySite.keys(),
  ];
  const [pickedMetric, setMetric] = useState<BodyMetric | undefined>(undefined);
  const metric = pickedMetric && metrics.includes(pickedMetric) ? pickedMetric : metrics[0];
  const days = useMemo(() => buildHistoryDays(weights, measurements), [weights, measurements]);

  /** Charts a tapped tape site and brings the chart into view on long phone pages. */
  function showSite(site: BodyMetric) {
    setMetric(site);
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    chartRef.current?.scrollIntoView({
      behavior: reduceMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  return (
    <main className={css.page}>
      {metric ? (
        <div className={css.chart} data-appear ref={chartRef}>
          <BodyOverview
            initialRange={initialChartRange}
            metric={metric}
            metrics={metrics}
            onMetricChange={setMetric}
            series={metric === 'weight' ? weightSeries : (bySite.get(metric) ?? [])}
          />
        </div>
      ) : (
        <Card as='section' className={css.emptyState} data-appear>
          <h1>{t({ en: 'Track your body', pl: 'Śledź swoje miary' })}</h1>
          <p>
            {t({
              en: 'Log today’s weight below, or add tape measurements and photos. Coming from another app? Import your weight from the ⋯ menu.',
              pl: 'Zapisz dzisiejszą wagę poniżej albo dodaj obwody i zdjęcia. Masz dane z innej aplikacji? Zaimportuj wagę z menu ⋯.',
            })}
          </p>
        </Card>
      )}
      <div data-appear='1'>
        <TodayWeightForm latestEntry={weighIns.at(-1)} />
      </div>
      <div data-appear='2'>
        <MeasurementsCard
          bySite={bySite}
          onSelect={showSite}
          selected={metric === 'weight' ? null : (metric ?? null)}
        />
      </div>
      <div data-appear='3'>
        <RecentPhotosCard photos={recentPhotos} />
      </div>
      {days.length > 0 ? (
        <div data-appear='4'>
          <BodyHistory days={days} />
        </div>
      ) : null}
    </main>
  );
}
