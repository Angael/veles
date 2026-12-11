import type { BodyMeasurementSite } from '@veles/db/schema';
import { XIcon } from 'lucide-react';
import { useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { DialogClose, DialogPopup, DialogRoot, DialogTitle } from '@/components/ui/dialog/Dialog';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useTodayLocalDate } from '@/lib/useTodayLocalDate';
import { useUnsavedChangesGuard } from '@/lib/useUnsavedChangesGuard';
import { BodyLogForm } from './BodyLogForm';
import css from './BodyLogSheet.module.css';
import type { BodyValues } from './bodyLogState';

type BodyLogSheetProps = {
  open: boolean;
  latest: BodyValues;
  /** What a date already has saved; those fields start filled and count as measured. */
  savedOn: (date: string) => BodyValues;
  trackedSites: BodyMeasurementSite[];
  /** Leaves the sheet's URL state; the unsaved-changes guard asks first when needed. */
  onClose: () => void;
};

/** Bottom sheet for logging weight, tape sites, and photos for today or a missed day. */
export function BodyLogSheet({ onClose, open, ...formProps }: BodyLogSheetProps) {
  const { t } = useI18n();

  return (
    <DialogRoot
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      open={open}
    >
      <DialogPopup className={css.popup}>
        <header className={css.header}>
          <DialogTitle>{t({ en: 'Log body', pl: 'Zapisz pomiary' })}</DialogTitle>
          <DialogClose
            render={
              <Btn
                aria-label={t({ en: 'Close', pl: 'Zamknij' })}
                icon={<XIcon aria-hidden='true' />}
                iconOnly
                size='sm'
                variant='ghost'
              />
            }
          />
        </header>
        <SheetForm onClose={onClose} {...formProps} />
      </DialogPopup>
    </DialogRoot>
  );
}

/**
 * The popup mounts only while open, so every opening starts at today with fresh fields. Picking
 * another date restarts the fields from what that date has saved.
 */
function SheetForm({ latest, onClose, savedOn, trackedSites }: Omit<BodyLogSheetProps, 'open'>) {
  const today = useTodayLocalDate();
  const [date, setDate] = useState(today);
  const { markDirty, markSaved } = useUnsavedChangesGuard();

  return (
    <BodyLogForm
      date={date}
      key={date}
      latest={latest}
      onDateChange={setDate}
      onDirty={markDirty}
      onSaved={() => {
        markSaved();
        onClose();
      }}
      saved={savedOn(date)}
      trackedSites={trackedSites}
    />
  );
}
