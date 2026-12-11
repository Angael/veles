import { useNavigate } from '@tanstack/react-router';
import { CalendarPlusIcon, EllipsisIcon, FileUpIcon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import { MenuBtn, MenuBtnItem, MenuBtnPopup, MenuBtnRoot } from '@/components/ui/menu-btn/MenuBtn';
import { useI18n } from '@/lib/i18n/I18nProvider';

/** Rare actions in the page header, so daily logging keeps the space under the chart. */
export function BodyPageActions() {
  const { t } = useI18n();
  const navigate = useNavigate();

  return (
    <MenuBtnRoot>
      <Btn
        aria-label={t({ en: 'More actions', pl: 'Więcej akcji' })}
        icon={<EllipsisIcon aria-hidden='true' />}
        iconOnly
        radius='pill'
        render={<MenuBtn />}
        size='sm'
        variant='ghost'
      />
      <MenuBtnPopup
        aria-label={t({ en: 'Body actions', pl: 'Akcje miar' })}
        heading={t({ en: 'Body', pl: 'Miary' })}
      >
        <MenuBtnItem
          description={t({
            en: 'Weight, measurements, and photos for a missed day',
            pl: 'Waga, obwody i zdjęcia z pominiętego dnia',
          })}
          icon={<CalendarPlusIcon aria-hidden='true' />}
          label={t({ en: 'Add for another date', pl: 'Dodaj dla innej daty' })}
          onClick={() => void navigate({ resetScroll: false, search: { log: 'new' }, to: '/body' })}
        />
        <MenuBtnItem
          description={t({
            en: 'Paste weight history from another app',
            pl: 'Wklej historię wagi z innej aplikacji',
          })}
          icon={<FileUpIcon aria-hidden='true' />}
          label={t({ en: 'Import weight', pl: 'Importuj wagę' })}
          onClick={() => void navigate({ to: '/body/import' })}
        />
      </MenuBtnPopup>
    </MenuBtnRoot>
  );
}
