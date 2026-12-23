import { Link } from '@tanstack/react-router';
import { ImageIcon, PencilIcon, RotateCwIcon, SparklesIcon, Trash2Icon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import { ListItem } from '@/components/ui/list/List';
import { useI18n } from '@/lib/i18n/I18nProvider';
import {
  useDeleteFoodPhotoScanMutation,
  useRetryFoodPhotoScanMutation,
} from '../photo-scan/foodPhotoScans.query';
import type { FoodPhotoScan } from '../photo-scan/foodPhotoScans.server';
import { photoScanAttemptText, photoScanTitle } from './photoScanText';
import css from './PhotoScanRow.module.css';

type Props = {
  date: string;
  grams: number | null;
  imageUrl: string | null;
  /** Missing while the photos are still uploading. */
  scan?: FoodPhotoScan;
};

/** A product on its way into the log: the photo is scanned by a moving light until it is ready. */
export function PhotoScanRow({ date, grams, imageUrl, scan }: Props) {
  const { formatWhole, t } = useI18n();
  const failed = scan?.status === 'failed';
  const attempt = photoScanAttemptText(scan);
  const subject =
    grams === null ? t({ en: 'New product', pl: 'Nowy produkt' }) : `${formatWhole(grams)} g`;

  return (
    <ListItem
      className={css.row}
      data-failed={failed || undefined}
      data-working={failed ? undefined : ''}
    >
      <div className={css.media}>
        {imageUrl ? (
          <img alt='' className={css.thumb} src={imageUrl} />
        ) : (
          <ImageIcon aria-hidden='true' className={css.thumb} />
        )}
      </div>
      <div className={css.text}>
        <strong className={css.title}>{t(photoScanTitle(scan))}</strong>
        <span className={css.meta}>{attempt ? `${subject} · ${t(attempt)}` : subject}</span>
      </div>
      {failed ? (
        <FailedScanActions date={date} scan={scan} />
      ) : (
        <SparklesIcon aria-hidden='true' className={css.sparkle} />
      )}
    </ListItem>
  );
}

function FailedScanActions({ date, scan }: { date: string; scan: FoodPhotoScan }) {
  const { t } = useI18n();
  const retryMutation = useRetryFoodPhotoScanMutation();
  const deleteMutation = useDeleteFoodPhotoScanMutation();

  return (
    <div className={css.actions}>
      <Btn
        aria-label={t({ en: 'Try again', pl: 'Spróbuj ponownie' })}
        icon={<RotateCwIcon aria-hidden='true' />}
        iconOnly
        loading={retryMutation.isPending}
        onClick={() => retryMutation.mutate(scan.id)}
        size='sm'
        variant='ghost'
      />
      <Btn
        aria-label={t({ en: 'Enter by hand', pl: 'Wpisz ręcznie' })}
        icon={<PencilIcon aria-hidden='true' />}
        iconOnly
        isLink
        render={
          <Link
            search={{
              barcode: scan.barcode ?? undefined,
              date,
              log: scan.grams !== null,
              manual: true,
            }}
            to='/calories/foods/new'
          />
        }
        size='sm'
        variant='ghost'
      />
      <Btn
        aria-label={t({ en: 'Delete', pl: 'Usuń' })}
        icon={<Trash2Icon aria-hidden='true' />}
        iconOnly
        loading={deleteMutation.isPending}
        onClick={() => deleteMutation.mutate(scan.id)}
        size='sm'
        variant='ghost'
      />
    </div>
  );
}
