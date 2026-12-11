import clsx from 'clsx';
import css from './BodyOverview.module.css';
import { type BodyChartView, metricColor, metricLabel } from './bodyMetrics';
import { useI18n } from '@/lib/i18n/I18nProvider';

type MetricPickerProps = {
  /** `all` first, then each metric with readings. */
  views: BodyChartView[];
  onChange: (view: BodyChartView) => void;
  value: BodyChartView;
};

/** Chip row above the chart: everything together, or one metric alone with its own axis. */
export function MetricPicker({ onChange, value, views }: MetricPickerProps) {
  const { t } = useI18n();

  return (
    <div
      aria-label={t({ en: 'Chart metric', pl: 'Wykres' })}
      className={css.metricPicker}
      role='radiogroup'
    >
      {views.map((view) => (
        <button
          aria-checked={view === value}
          className={clsx(css.metricOption, view === value && css.rangeOptionActive)}
          key={view}
          onClick={() => onChange(view)}
          role='radio'
          type='button'
        >
          {view === 'all' ? (
            t({ en: 'All', pl: 'Wszystko' })
          ) : (
            <>
              <span className={css.metricDot} style={{ background: metricColor(view) }} />
              {t(metricLabel(view))}
            </>
          )}
        </button>
      ))}
    </div>
  );
}
