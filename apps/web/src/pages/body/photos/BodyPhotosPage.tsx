import { Link } from '@tanstack/react-router';
import { Columns2Icon, GalleryHorizontalIcon, PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import { TabsList, TabsPanel, TabsRoot, TabsTab } from '@/components/ui/tabs/Tabs';
import type { getBodyPhotos } from '../body.api';
import css from './BodyPhotosPage.module.css';
import { PhotoBrowse } from './PhotoBrowse';
import { PhotoCompare } from './PhotoCompare';
import { toPhotoSlides } from './photoSlides';
import { useI18n } from '@/lib/i18n/I18nProvider';

type BodyPhotosPageProps = {
  data: Awaited<ReturnType<typeof getBodyPhotos>>;
  /** Day to open in Browse; without it the page opens on first vs latest. */
  initialDate: string | undefined;
};

type Mode = 'browse' | 'compare';

/** Progress photos in a swiper, or two swipers side by side to compare any two days. */
export function BodyPhotosPage({ data, initialDate }: BodyPhotosPageProps) {
  const i18n = useI18n();
  const { t } = i18n;
  const slides = toPhotoSlides(data.days, i18n);
  const dateIndex = initialDate ? slides.findIndex((slide) => slide.day.date === initialDate) : -1;
  const [mode, setMode] = useState<Mode>(
    dateIndex === -1 && data.days.length > 1 ? 'compare' : 'browse',
  );
  const [browseIndex, setBrowseIndex] = useState(dateIndex === -1 ? slides.length - 1 : dateIndex);
  const [afterIndex, setAfterIndex] = useState(slides.length - 1);

  if (slides.length === 0) {
    return (
      <main>
        <Card as='section' className={css.empty}>
          <h1>{t({ en: 'No progress photos yet', pl: 'Brak zdjęć postępów' })}</h1>
          <p>
            {t({
              en: 'Take them in the same pose and light each time, and the swiper will show the change.',
              pl: 'Rób je w tej samej pozie i świetle, a przeglądarka zdjęć pokaże zmianę.',
            })}
          </p>
          <Btn
            icon={<PlusIcon aria-hidden='true' />}
            isLink
            radius='pill'
            render={<Link search={{ log: 'new' }} to='/body' />}
          >
            {t({ en: 'Add photos', pl: 'Dodaj zdjęcia' })}
          </Btn>
        </Card>
      </main>
    );
  }

  return (
    <main className={css.page}>
      <TabsRoot onValueChange={setMode} value={mode}>
        <TabsList label={t({ en: 'Photo view', pl: 'Widok zdjęć' })}>
          <TabsTab icon={<GalleryHorizontalIcon aria-hidden='true' size={18} />} value='browse'>
            {t({ en: 'Browse', pl: 'Przeglądaj' })}
          </TabsTab>
          <TabsTab icon={<Columns2Icon aria-hidden='true' size={18} />} value='compare'>
            {t({ en: 'Compare', pl: 'Porównaj' })}
          </TabsTab>
        </TabsList>
        <TabsPanel value='browse'>
          {mode === 'browse' ? (
            <PhotoBrowse
              index={browseIndex}
              measurements={data.measurements}
              onCompare={() => {
                setAfterIndex(browseIndex);
                setMode('compare');
              }}
              onIndexChange={setBrowseIndex}
              slides={slides}
            />
          ) : null}
        </TabsPanel>
        <TabsPanel value='compare'>
          {mode === 'compare' ? (
            <PhotoCompare
              initialAfterIndex={afterIndex}
              measurements={data.measurements}
              slides={slides}
            />
          ) : null}
        </TabsPanel>
      </TabsRoot>
    </main>
  );
}
