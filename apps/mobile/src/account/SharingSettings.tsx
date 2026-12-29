import type { SharingSetting } from '@/pages/account/sharing-settings.api';
import { useQuery } from '@tanstack/react-query';
import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { colors, space } from '../theme';
import { Txt } from '../ui/Txt';
import { sharingKeys, sharingQueryOptions, useUpdateSharingMutation } from './friends.query';
import { SettingRow } from './SettingRow';

type SharingOption = {
  description: string;
  label: string;
  setting: SharingSetting;
  /** Friends cannot see this data yet, so the switch would do nothing. */
  soon?: boolean;
};

const options: SharingOption[] = [
  {
    description: t({
      en: 'All friends can see your logged products, portions, daily macros and calorie goal for any date.',
      pl: 'Wszyscy znajomi zobaczą zapisane produkty, porcje, dzienne makroskładniki i cel kaloryczny z dowolnego dnia.',
    }),
    label: t({ en: 'Share calories', pl: 'Udostępniaj kalorie' }),
    setting: 'calories',
  },
  {
    description: t({ en: 'Weight history and progress', pl: 'Historia wagi i postępy' }),
    label: t({ en: 'Share weight', pl: 'Udostępniaj wagę' }),
    setting: 'weight',
    soon: true,
  },
  {
    description: t({
      en: 'Saved recipes and their nutrition; friends can edit them too',
      pl: 'Zapisane przepisy i ich wartości odżywcze; znajomi mogą je też edytować',
    }),
    label: t({ en: 'Share recipes', pl: 'Udostępniaj przepisy' }),
    setting: 'recipes',
  },
];

/** What every friend can see. */
export function SharingSettings() {
  const { data } = useQuery(sharingQueryOptions);
  const update = useUpdateSharingMutation();

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Txt accessibilityRole='header' size={16} tone='strong' weight='600'>
          {t({ en: 'Sharing', pl: 'Udostępnianie' })}
        </Txt>
        <Txt size={13} tone='muted'>
          {t({
            en: 'Choose what will be visible to all your friends.',
            pl: 'Wybierz, co zobaczą wszyscy Twoi znajomi.',
          })}
        </Txt>
      </View>
      {options.map(({ description, label, setting, soon }) => (
        <SettingRow
          description={description}
          disabled={!data}
          key={setting}
          label={label}
          onChange={(enabled) => update.mutate({ enabled, setting })}
          trailing={
            soon ? (
              <Txt size={13} style={styles.soon}>
                {t({ en: 'Soon', pl: 'Wkrótce' })}
              </Txt>
            ) : undefined
          }
          value={data?.[sharingKeys[setting]] ?? false}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: 2 },
  section: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    gap: space.xs,
    marginTop: 4,
    paddingTop: space.md,
  },
  soon: { color: colors.mutedStrong },
});
