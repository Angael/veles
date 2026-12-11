import { Link } from '@tanstack/react-router';
import { Columns2Icon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import type { MeasurementReading } from '../measurements/measurementReadings';
import css from './BodyPhotosPage.module.css';
import { PhotoDayCaption } from './PhotoDayCaption';
import type { PhotoSlide } from './photoSlides';
import { PhotoSwiper } from './PhotoSwiper';
import { useI18n } from '@/lib/i18n/I18nProvider';

type PhotoBrowseProps = {
  index: number;
  measurements: MeasurementReading[];
  onCompare: () => void;
  onIndexChange: (index: number) => void;
  slides: PhotoSlide[];
};

/** One large swiper through every photo, with the day's numbers and a jump to compare. */
export function PhotoBrowse({
  index,
  measurements,
  onCompare,
  onIndexChange,
  slides,
}: PhotoBrowseProps) {
  const { t } = useI18n();
  const slide = slides[index];

  return (
    <div className={css.browse}>
      <PhotoSwiper
        initialIndex={index}
        label={t({ en: 'Progress photos', pl: 'Zdjęcia postępów' })}
        onIndexChange={onIndexChange}
        slides={slides}
      />
      {slide ? (
        <div className={css.caption}>
          <Link className={css.captionText} params={{ date: slide.day.date }} to='/body/$date'>
            <PhotoDayCaption day={slide.day} measurements={measurements} />
          </Link>
          {index > 0 ? (
            <Btn
              icon={<Columns2Icon aria-hidden='true' />}
              onClick={onCompare}
              radius='pill'
              size='sm'
              variant='outlineMain'
            >
              {t({ en: 'Compare with first', pl: 'Porównaj z pierwszym' })}
            </Btn>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
