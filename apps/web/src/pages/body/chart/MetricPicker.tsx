import clsx from 'clsx';
import css from './BodyOverview.module.css';
import { type BodyMetric, metricColor, metricLabel } from './bodyMetrics';
import { useI18n } from '@/lib/i18n/I18nProvider';

type MetricPickerProps = {
  metrics: BodyMetric[];
  onChange: (metric: BodyMetric) => void;
  value: BodyMetric;
};

/** Chart legend: one colored chip per drawn metric; picking one brings it to the front. */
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
          <span className={css.metricDot} style={{ background: metricColor(metric) }} />
          {t(metricLabel(metric))}
        </button>
      ))}
    </div>
  );
}
