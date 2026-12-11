import { type BodyMeasurementSite, bodyMeasurementSites } from '@veles/db/schema';
import type { Localized } from '@/lib/i18n/locale';
import { MEASUREMENT_SITES } from '../measurements/measurementSites';

export type BodyMetric = 'weight' | BodyMeasurementSite;

/** Chart picker value: every metric together, or one metric alone. */
export type BodyChartView = 'all' | BodyMetric;

export const BODY_CHART_VIEW_COOKIE = 'body-chart-view';
export const BODY_CHART_VIEWS: BodyChartView[] = ['all', 'weight', ...bodyMeasurementSites];

/** Line and legend color per metric, so a site keeps one hue across the chart and the tiles. */
export function metricColor(metric: BodyMetric) {
  return `var(--c-body-${metric})`;
}

export function metricLabel(metric: BodyMetric): Localized {
  return metric === 'weight' ? { en: 'Weight', pl: 'Waga' } : MEASUREMENT_SITES[metric].label;
}

export function metricUnit(metric: BodyMetric) {
  return metric === 'weight' ? 'kg' : 'cm';
}
