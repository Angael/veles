import clsx from 'clsx';
import { MEASUREMENT_SITES } from '../measurements/measurementSites';
import css from './BodyOverview.module.css';
import type { BodyMetric } from './BodyOverview';
import { useI18n } from '@/lib/i18n/I18nProvider';

type MetricPickerProps = {
  metrics: BodyMetric[];
  onChange: (metric: BodyMetric) => void;
  value: BodyMetric;
};

/** Chip row above the chart that switches between weight and each measured tape site. */
export function MetricPicker({ metrics, onChange, value }: MetricPickerProps) {
  const { t } = useI18n();

  return (
    <div
      aria-label={t({ en: 'Chart metric', pl: 'Wykres' })}
      className={css.metricPicker}
      role='radiogroup'
    >
      {metrics.map((metric) => (
        <button
          aria-checked={metric === value}
          className={clsx(css.metricOption, metric === value && css.rangeOptionActive)}
          key={metric}
          onClick={() => onChange(metric)}
          role='radio'
          type='button'
        >
          {metric === 'weight'
            ? t({ en: 'Weight', pl: 'Waga' })
            : t(MEASUREMENT_SITES[metric].label)}
        </button>
      ))}
    </div>
  );
}
