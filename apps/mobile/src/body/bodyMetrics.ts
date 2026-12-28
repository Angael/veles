import type { BodyChartView, BodyMetric } from '@/pages/body/chart/bodyMetrics';
import { MEASUREMENT_SITES } from '@/pages/body/measurements/measurementSites';
import { formatNumber, t } from '../i18n';

export type { BodyChartView, BodyMetric };
export type BodyMeasurementSite = Exclude<BodyMetric, 'weight'>;

/** Same hue per metric as on the website, in the chart and on the tiles. */
export const metricColors: Record<BodyMetric, string> = {
  arm: '#f472b6',
  belly: '#fbbf7a',
  calf: '#2dd4bf',
  chest: '#86efac',
  hips: '#c084fc',
  neck: '#a5b4fc',
  thigh: '#facc15',
  waist: '#f87171',
  weight: '#7dd3fc',
};

export function metricLabel(metric: BodyMetric) {
  return t(metric === 'weight' ? { en: 'Weight', pl: 'Waga' } : MEASUREMENT_SITES[metric].label);
}

export function metricUnit(metric: BodyMetric) {
  return metric === 'weight' ? 'kg' : 'cm';
}

export const KG_DIGITS = { maximumFractionDigits: 1, minimumFractionDigits: 1 };
export const CM_DIGITS = { maximumFractionDigits: 1 };

export function metricDigits(metric: BodyMetric) {
  return metric === 'weight' ? KG_DIGITS : CM_DIGITS;
}

export function formatMetric(metric: BodyMetric, value: number) {
  return `${formatNumber(value, metricDigits(metric))} ${metricUnit(metric)}`;
}

export function formatChange(metric: BodyMetric, value: number) {
  return formatNumber(value, { ...metricDigits(metric), signDisplay: 'exceptZero' });
}
