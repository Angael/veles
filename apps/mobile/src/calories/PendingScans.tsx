import {
  createPhotoScanSightings,
  recordPhotoScans,
  settlePhotoScans,
  visiblePhotoScans,
} from '@/pages/calories/dashboard/photoScanRows';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { t } from '../i18n';
import { showToast } from '../ui/toast';
import { calorieDashboardKey } from './dashboard.query';
import { photoScansQueryOptions, usePhotoScanUploads } from './photoScans.query';
import { PhotoScanRow } from './PhotoScanRow';

type PendingScansProps = { date: string; logIds: ReadonlySet<string> };

/**
 * Products the AI still works on. A finished one stays until its diary entry has loaded, so the
 * row turns into the entry without a gap.
 */
export function PendingScans({ date, logIds }: PendingScansProps) {
  const queryClient = useQueryClient();
  const scans = useQuery(photoScansQueryOptions(date)).data;
  const uploads = usePhotoScanUploads(date);
  const [sightings] = useState(createPhotoScanSightings);
  const [, setSettledCount] = useState(0);

  useEffect(() => {
    const finished = recordPhotoScans(sightings, scans ?? [], logIds);
    if (finished.length === 0) return;
    if (finished.some((scan) => sightings.watched.has(scan.id) && scan.grams === null)) {
      showToast(t({ en: 'Product added', pl: 'Dodano produkt' }));
    }
    void queryClient.invalidateQueries({ queryKey: calorieDashboardKey }).finally(() => {
      settlePhotoScans(sightings, finished);
      setSettledCount((count) => count + finished.length);
    });
  }, [logIds, queryClient, scans, sightings]);

  return (
    <>
      {visiblePhotoScans(scans ?? [], logIds, sightings).map((scan) => (
        <PhotoScanRow
          date={date}
          grams={scan.grams}
          imageUrl={scan.imageUrl}
          key={scan.id}
          scan={scan}
        />
      ))}
      {uploads.map((upload) => (
        <PhotoScanRow
          date={date}
          grams={upload.grams ?? null}
          imageUrl={upload.photos[0]?.uri ?? null}
          key={`upload-${upload.id}`}
        />
      ))}
    </>
  );
}
