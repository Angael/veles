import { Link } from '@tanstack/react-router';
import { ImageOffIcon } from 'lucide-react';
import type { BodyPhoto } from '../body.api';
import css from './BodyDayPage.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

type DayPhotoGalleryProps = {
  date: string;
  photos: BodyPhoto[];
};

/** The day's photos; a tap opens the swiper at this day to compare with others. */
export function DayPhotoGallery({ date, photos }: DayPhotoGalleryProps) {
  const { formatDate, t } = useI18n();
  const dateLabel = formatDate(date, { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <ul className={css.gallery}>
      {photos.map((photo, index) => {
        const alt = t({
          en: `Progress photo ${index + 1} from ${dateLabel}`,
          pl: `Zdjęcie postępów ${index + 1} z ${dateLabel}`,
        });

        return (
          <li className={css.photo} key={photo.id}>
            {photo.url ? (
              <Link search={{ date }} to='/body/photos'>
                <img alt={alt} decoding='async' loading='lazy' src={photo.url} />
              </Link>
            ) : (
              <div aria-label={alt} className={css.missingPhoto} role='img'>
                <ImageOffIcon aria-hidden='true' />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
