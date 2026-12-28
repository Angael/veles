import type { I18n } from '@/lib/i18n/I18nProvider';
import type { BodyPhoto, PhotoDay } from '../body.api';
import type { SwiperSlide } from './PhotoSwiper';

export type PhotoSlide = SwiperSlide & { day: PhotoDay };

/** Every photo as one slide, oldest first, each knowing its day for captions and comparisons. */
export function toPhotoSlides(
  days: PhotoDay[],
  { formatDate, t }: Pick<I18n, 'formatDate' | 't'>,
): PhotoSlide[] {
  return days.flatMap((day) => {
    const dateLabel = formatDate(day.date, { day: 'numeric', month: 'long', year: 'numeric' });

    return day.photos.map((photo: BodyPhoto, index) => ({
      alt: t({
        en: `Progress photo ${index + 1} from ${dateLabel}`,
        pl: `Zdjęcie postępów ${index + 1} z ${dateLabel}`,
      }),
      day,
      key: photo.id,
      url: photo.url,
    }));
  });
}
