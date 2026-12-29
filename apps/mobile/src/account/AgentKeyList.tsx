import { useQuery } from '@tanstack/react-query';
import KeyRoundIcon from 'lucide-react-native/icons/key-round';
import Trash2Icon from 'lucide-react-native/icons/trash-2';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { formatDate, t } from '../i18n';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { confirm } from '../ui/confirm';
import { Txt } from '../ui/Txt';
import { agentKeysQueryOptions, useRevokeAgentKeyMutation } from './agents.query';
import { relativeTime } from './relativeTime';

/** The agent keys with their last use, so old ones are easy to find and revoke. */
export function AgentKeyList() {
  const { data: keys, error, isFetching, refetch } = useQuery(agentKeysQueryOptions);
  const revoke = useRevokeAgentKeyMutation();

  async function askRevoke(id: string, name: string) {
    const ok = await confirm({
      action: t({ en: 'Revoke', pl: 'Unieważnij' }),
      message: t({
        en: 'The agent that uses it loses access at once.',
        pl: 'Agent, który go używa, od razu straci dostęp.',
      }),
      title: t({ en: `Revoke the key “${name}”?`, pl: `Unieważnić klucz „${name}”?` }),
    });
    if (ok) revoke.mutate(id);
  }

  if (!keys) {
    if (!error) return <ActivityIndicator color={colors.accent} />;
    return (
      <View style={styles.row}>
        <Txt size={14} style={styles.text} tone='danger'>
          {t({ en: 'Could not load your keys.', pl: 'Nie udało się wczytać kluczy.' })}
        </Txt>
        <Btn loading={isFetching} onPress={() => void refetch()} size='sm' variant='outline'>
          {t({ en: 'Try again', pl: 'Ponów' })}
        </Btn>
      </View>
    );
  }

  if (keys.length === 0) {
    return (
      <Txt size={14} tone='muted'>
        {t({
          en: 'No keys yet. Create one to connect your first agent.',
          pl: 'Nie masz jeszcze kluczy. Utwórz klucz, aby połączyć pierwszego agenta.',
        })}
      </Txt>
    );
  }

  return keys.map(({ createdAt, id, lastRequest, name: savedName, start }) => {
    const name = savedName ?? t({ en: 'Unnamed key', pl: 'Klucz bez nazwy' });
    const created = formatDate(new Date(createdAt), {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const used = lastRequest ? relativeTime(new Date(lastRequest)) : null;

    return (
      <Animated.View
        entering={FadeIn.duration(180)}
        exiting={FadeOut.duration(140)}
        key={id}
        layout={LinearTransition.duration(200)}
        style={styles.row}
      >
        <KeyRoundIcon color={colors.accent} size={19} strokeWidth={1.9} />
        <View style={styles.text}>
          <Txt numberOfLines={1} tone='strong' weight='600'>
            {name}
          </Txt>
          <Txt size={13} tone='muted'>
            {used
              ? t({ en: `Used ${used}`, pl: `Użyty ${used}` })
              : t({ en: 'Never used', pl: 'Jeszcze nieużyty' })}
          </Txt>
          <Txt numberOfLines={1} size={13} tone='muted'>
            {`${start ?? 'vls_'}… · ${t({ en: `Created ${created}`, pl: `Utworzony ${created}` })}`}
          </Txt>
        </View>
        <Btn
          icon={Trash2Icon}
          label={t({ en: `Revoke ${name}`, pl: `Unieważnij ${name}` })}
          loading={revoke.isPending && revoke.variables === id}
          onPress={() => void askRevoke(id, name)}
          variant='ghostDanger'
        />
      </Animated.View>
    );
  });
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderRadius: radius.sm,
    flexDirection: 'row',
    gap: space.sm,
    minHeight: 60,
    paddingLeft: 14,
    paddingRight: 6,
    paddingVertical: space.xs,
  },
  text: { flex: 1, gap: 1 },
});
