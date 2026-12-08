import { Link } from '@tanstack/react-router';
import { Columns2Icon, ImageOffIcon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import type { BodyPhoto } from '../body.api';
import pageCss from '../BodyPage.module.css';
import css from './RecentPhotosCard.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

type RecentPhotosCardProps = {
  /** First photo of each recent photo day, newest first. */
  photos: Array<{ date: string; photo: BodyPhoto }>;
};

/** Strip of recent photo days; a tap opens the swiper at that day, Compare opens first vs latest. */
export function RecentPhotosCard({ photos }: RecentPhotosCardProps) {
  const { formatDate, t } = useI18n();

  return (
    <Card as='section' aria-labelledby='body-photos-title' className={pageCss.section}>
      <div className={pageCss.sectionHeader}>
        <h2 id='body-photos-title'>{t({ en: 'Progress photos', pl: 'Zdjęcia postępów' })}</h2>
        {photos.length > 1 ? (
          <Btn
            icon={<Columns2Icon aria-hidden='true' />}
            isLink
            radius='pill'
            render={<Link to='/body/photos' />}
            size='sm'
            variant='outlineMain'
          >
            {t({ en: 'Compare', pl: 'Porównaj' })}
          </Btn>
        ) : null}
      </div>
      {photos.length > 0 ? (
        <ul className={css.strip}>
          {photos.map(({ date, photo }) => {
            const label = formatDate(date, { day: 'numeric', month: 'short' });

            return (
              <li key={date}>
                <Link className={css.thumb} search={{ date }} to='/body/photos'>
                  {photo.url ? (
                    <img alt='' decoding='async' loading='lazy' src={photo.url} />
                  ) : (
                    <span className={css.missing}>
                      <ImageOffIcon aria-hidden='true' />
                    </span>
                  )}
                  <time dateTime={date}>{label}</time>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className={pageCss.sectionEmpty}>
          {t({
            en: 'Add photos with Measure. Same pose and light each time makes changes easy to see.',
            pl: 'Dodaj zdjęcia przy pomiarze. Ta sama poza i światło za każdym razem ułatwią porównanie.',
          })}
        </p>
      )}
    </Card>
  );
}
