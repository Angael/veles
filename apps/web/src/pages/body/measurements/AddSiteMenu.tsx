import type { BodyMeasurementSite } from '@veles/db/schema';
import { PlusIcon, RulerIcon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import { MenuBtn, MenuBtnItem, MenuBtnPopup, MenuBtnRoot } from '@/components/ui/menu-btn/MenuBtn';
import { MEASUREMENT_SITE_KEYS, MEASUREMENT_SITES } from './measurementSites';
import { useI18n } from '@/lib/i18n/I18nProvider';

type AddSiteMenuProps = {
  /** Sites already in the form; the menu offers the rest. */
  shown: BodyMeasurementSite[];
  onAdd: (site: BodyMeasurementSite) => void;
};

/** Small "+ Measurement" button that adds a tape site the user has never measured. */
export function AddSiteMenu({ onAdd, shown }: AddSiteMenuProps) {
  const { t } = useI18n();
  const available = MEASUREMENT_SITE_KEYS.filter((site) => !shown.includes(site));

  if (available.length === 0) {
    return null;
  }

  return (
    <MenuBtnRoot>
      <Btn
        icon={<PlusIcon aria-hidden='true' />}
        radius='pill'
        render={<MenuBtn />}
        size='sm'
        variant='ghost'
      >
        {t({ en: 'Measurement', pl: 'Obwód' })}
      </Btn>
      <MenuBtnPopup
        aria-label={t({ en: 'Add a measurement', pl: 'Dodaj obwód' })}
        heading={t({ en: 'Add a measurement', pl: 'Dodaj obwód' })}
        positionerProps={{ align: 'start' }}
      >
        {available.map((site) => (
          <MenuBtnItem
            description={t(MEASUREMENT_SITES[site].hint)}
            icon={<RulerIcon aria-hidden='true' />}
            key={site}
            label={t(MEASUREMENT_SITES[site].label)}
            onClick={() => onAdd(site)}
          />
        ))}
      </MenuBtnPopup>
    </MenuBtnRoot>
  );
}
