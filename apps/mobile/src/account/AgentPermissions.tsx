import type { AgentFeature } from '@/lib/agentAccess';
import { useQuery } from '@tanstack/react-query';
import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Toggle } from '../ui/Toggle';
import { Txt } from '../ui/Txt';
import {
  type AgentAccess,
  agentFeatureNames,
  agentFeatures,
  agentPermissionsQueryOptions,
  useChangePermissionMutation,
} from './agents.query';

const accesses: AgentAccess[] = ['read', 'write'];

/** What all AI keys of the account may read and change. */
export function AgentPermissions() {
  const { data: permissions, error, refetch } = useQuery(agentPermissionsQueryOptions);
  const change = useChangePermissionMutation();

  if (!permissions && error) {
    return (
      <Btn onPress={() => void refetch()} size='sm' variant='outline'>
        {t({ en: 'Could not load. Try again', pl: 'Nie wczytano. Spróbuj ponownie' })}
      </Btn>
    );
  }

  const toggles = (feature: AgentFeature | 'all', name: string) =>
    accesses.map((access) => (
      <View key={access} style={styles.column}>
        <Toggle
          disabled={!permissions}
          label={
            access === 'read'
              ? t({ en: `Allow AI to read: ${name}`, pl: `Zezwól AI na odczyt: ${name}` })
              : t({ en: `Allow AI to write: ${name}`, pl: `Zezwól AI na zapis: ${name}` })
          }
          onChange={(enabled) => change.mutate({ access, enabled, feature })}
          value={
            feature === 'all'
              ? agentFeatureNames.every((other) => permissions?.[other][access])
              : (permissions?.[feature][access] ?? false)
          }
        />
      </View>
    ));

  return (
    <View style={styles.section}>
      <Txt size={13} tone='muted'>
        {t({
          en: 'Read lets AI view data. Write lets AI add, edit, and delete it, and needs read. Changes apply to all your keys right away.',
          pl: 'Odczyt pozwala AI przeglądać dane. Zapis pozwala AI je dodawać, zmieniać i usuwać; wymaga odczytu. Zmiany od razu obejmują wszystkie Twoje klucze.',
        })}
      </Txt>
      <View style={styles.row}>
        <View style={styles.name} />
        <Txt size={13} style={[styles.column, styles.head]} tone='muted'>
          {t({ en: 'Read', pl: 'Odczyt' })}
        </Txt>
        <Txt size={13} style={[styles.column, styles.head]} tone='muted'>
          {t({ en: 'Write', pl: 'Zapis' })}
        </Txt>
      </View>
      <View style={[styles.row, styles.all]}>
        <Txt size={14} style={styles.name} tone='strong' weight='600'>
          {t({ en: 'Allow all', pl: 'Zezwól na wszystko' })}
        </Txt>
        {toggles('all', t({ en: 'everything', pl: 'wszystko' }))}
      </View>
      {agentFeatureNames.map((feature) => (
        <View key={feature} style={styles.row}>
          <Txt size={14} style={styles.name}>
            {agentFeatures[feature]}
          </Txt>
          {toggles(feature, agentFeatures[feature])}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  all: { backgroundColor: colors.primarySurface, borderRadius: radius.sm, minHeight: 50 },
  column: { alignItems: 'center', width: 58 },
  head: { textAlign: 'center' },
  name: { flex: 1 },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 44,
    paddingLeft: space.sm,
    paddingRight: 4,
  },
  section: { gap: 2 },
});
