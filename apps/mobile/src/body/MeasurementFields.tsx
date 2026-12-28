import type { BodyMeasurementSite } from './bodyMetrics';
import PlusIcon from 'lucide-react-native/icons/plus';
import RulerIcon from 'lucide-react-native/icons/ruler';
import { useRef, useState } from 'react';
import { StyleSheet, type TextInputInstance, View } from 'react-native';
import type { MeasurementValues } from '@/pages/body/measurements/MeasurementFields';
import {
  MAX_MEASUREMENT_CM,
  MEASUREMENT_SITE_KEYS,
  MEASUREMENT_SITES,
  type MeasurementsCm,
} from '@/pages/body/measurements/measurementSites';
import { formatNumber, t } from '../i18n';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Menu } from '../ui/Menu';
import { NumberField } from '../ui/NumberField';
import { Txt } from '../ui/Txt';
import { CM_DIGITS } from './bodyMetrics';

export type { MeasurementValues };

type MeasurementFieldsProps = {
  onAddSite: (site: BodyMeasurementSite) => void;
  onChange: (site: BodyMeasurementSite, cm: number | null) => void;
  /** Saved readings shown in empty fields. */
  placeholders: MeasurementsCm;
  /** Sites the user tracks, plus any added in this form. */
  sites: BodyMeasurementSite[];
  /** Prefilled rows that are not confirmed yet; they look gray and are not saved. */
  untouched?: ReadonlySet<BodyMeasurementSite>;
  values: MeasurementValues;
};

/** One row per tape site with a hint where to measure; the keyboard's Next goes to the next row. */
export function MeasurementFields({
  onAddSite,
  onChange,
  placeholders,
  sites,
  untouched,
  values,
}: MeasurementFieldsProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const inputs = useRef(new Map<BodyMeasurementSite, TextInputInstance>());
  const available = MEASUREMENT_SITE_KEYS.filter((site) => !sites.includes(site));

  return (
    <View style={styles.root}>
      <Txt size={13}>{t({ en: 'Measurements', pl: 'Obwody' })}</Txt>
      {sites.map((site, index) => {
        const { hint, label } = MEASUREMENT_SITES[site];
        const placeholder = placeholders[site];
        const next = sites[index + 1];
        return (
          <View key={site} style={[styles.row, index > 0 ? styles.divider : null]}>
            <View style={styles.name}>
              <Txt tone='strong' weight='500'>
                {t(label)}
              </Txt>
              <Txt size={12} tone='muted'>
                {t(hint)}
              </Txt>
            </View>
            <View style={styles.input}>
              <NumberField
                label={t(label)}
                max={MAX_MEASUREMENT_CM}
                onChange={(cm) => onChange(site, cm)}
                onSubmit={next ? () => inputs.current.get(next)?.focus() : undefined}
                placeholder={
                  placeholder === undefined ? undefined : formatNumber(placeholder, CM_DIGITS)
                }
                ref={(input) => {
                  if (input) inputs.current.set(site, input);
                  else inputs.current.delete(site);
                }}
                step={0.1}
                suffix='cm'
                untouched={untouched?.has(site)}
                value={values[site] ?? null}
              />
            </View>
          </View>
        );
      })}
      {available.length > 0 ? (
        <Btn
          icon={PlusIcon}
          onPress={() => setMenuOpen(true)}
          size='sm'
          style={styles.add}
          variant='outline'
        >
          {t({ en: 'Measurement', pl: 'Obwód' })}
        </Btn>
      ) : null}
      <Menu
        items={available.map((site) => ({
          description: t(MEASUREMENT_SITES[site].hint),
          icon: RulerIcon,
          key: site,
          label: t(MEASUREMENT_SITES[site].label),
          onPress: () => onAddSite(site),
        }))}
        onClose={() => setMenuOpen(false)}
        open={menuOpen}
        title={t({ en: 'Add a measurement', pl: 'Dodaj obwód' })}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  add: { alignSelf: 'flex-start', marginTop: space.xs },
  divider: { borderTopColor: colors.border, borderTopWidth: 1 },
  input: { width: 190 },
  name: { flex: 1, gap: 1 },
  root: { gap: 0 },
  row: { alignItems: 'center', flexDirection: 'row', gap: space.xs, paddingVertical: 8 },
});
