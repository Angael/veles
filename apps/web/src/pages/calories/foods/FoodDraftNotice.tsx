import { useQuery } from '@tanstack/react-query';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { useEffect, useEffectEvent } from 'react';
import { toastManager } from '@/components/ui/toast/toastManager';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { FoodDraft } from './foodDraftStore';
import { foodDraftQueryOptions } from './foodDraft.query';

const TOAST_ID = 'food-draft';

/**
 * Offers a way back to an unfinished product after the phone killed the app or an upload failed.
 * Dismissing it keeps the draft; it is offered again on the next app start.
 */
export function FoodDraftNotice({ userId }: { userId: string }) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const onCreatePage = useLocation({
    select: (location) => location.pathname === '/calories/foods/new',
  });
  const draft = useQuery(foodDraftQueryOptions(userId)).data;

  const show = useEffectEvent((unfinished: FoodDraft) => {
    const photoCount = unfinished.photoScan?.photos.length ?? 0;
    const details = [
      unfinished.manual?.fields.name,
      photoCount > 0 ? t({ en: `Photos: ${photoCount}`, pl: `Zdjęcia: ${photoCount}` }) : null,
      unfinished.photoScan?.barcode || unfinished.manual?.fields.barcode,
    ];
    toastManager.add({
      actionProps: {
        children: t({ en: 'Continue', pl: 'Wróć do produktu' }),
        onClick: () => {
          toastManager.close(TOAST_ID);
          void navigate({
            search: { date: unfinished.date, log: unfinished.log },
            to: '/calories/foods/new',
          });
        },
      },
      description: details.filter(Boolean).join(' · '),
      id: TOAST_ID,
      timeout: 0,
      title: t({ en: 'Unfinished product', pl: 'Niedokończony produkt' }),
    });
  });

  useEffect(() => {
    if (draft && !onCreatePage) show(draft);
    else toastManager.close(TOAST_ID);
  }, [draft, onCreatePage]);

  return null;
}
