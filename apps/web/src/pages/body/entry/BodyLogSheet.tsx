import type { BodyMeasurementSite } from '@veles/db/schema';
import { XIcon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import { DialogClose, DialogPopup, DialogRoot, DialogTitle } from '@/components/ui/dialog/Dialog';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useUnsavedChangesGuard } from '@/lib/useUnsavedChangesGuard';
import { useVisibleViewport } from '@/lib/useVisibleViewport';
import { BodyLogForm } from './BodyLogForm';
import css from './BodyLogSheet.module.css';
import type { BodyValues } from './bodyLogState';

type BodyLogSheetProps = {
  open: boolean;
  latest: BodyValues;
  trackedSites: BodyMeasurementSite[];
  /** Leaves the sheet's URL state; the unsaved-changes guard asks first when needed. */
  onClose: () => void;
};

/** Full-screen sheet on phones for any date: weight, tape sites, and photos in one save. */
export function BodyLogSheet({ latest, onClose, open, trackedSites }: BodyLogSheetProps) {
  const { t } = useI18n();
  const viewportStyle = useVisibleViewport(open);

  return (
    <DialogRoot
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
      open={open}
    >
      <DialogPopup className={css.popup} style={viewportStyle}>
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
        <SheetForm latest={latest} onClose={onClose} trackedSites={trackedSites} />
      </DialogPopup>
    </DialogRoot>
  );
}

/** The popup mounts only while open, so every opening starts fresh and the guard runs only then. */
function SheetForm({ latest, onClose, trackedSites }: Omit<BodyLogSheetProps, 'open'>) {
  const { markDirty, markSaved } = useUnsavedChangesGuard();

  return (
    <BodyLogForm
      latest={latest}
      onDirty={markDirty}
      onSaved={() => {
        markSaved();
        onClose();
      }}
      trackedSites={trackedSites}
      variant='sheet'
    />
  );
}
