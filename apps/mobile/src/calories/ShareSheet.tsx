import type { CalorieLog } from '@/pages/calories/calories.api';
import { productCountText } from '@/pages/calories/calorieHelpers';
import { useQuery } from '@tanstack/react-query';
import SendIcon from 'lucide-react-native/icons/send';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatWhole, t } from '../i18n';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Chip } from '../ui/Chip';
import { DateField } from '../ui/DateField';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { Sheet } from '../ui/Sheet';
import { showToast } from '../ui/toast';
import { Txt } from '../ui/Txt';
import { SharedDay } from './SharedDay';
import { shareRecipientsQueryOptions, useShareLogsMutation } from './shares.query';

const MAX_GRAMS = 100_000;

type ShareSheetProps = {
  date: string;
  logs: CalorieLog[];
  onClose: () => void;
  onDone: () => void;
  open: boolean;
};

/** Sends friends a copy of the products; they accept it into their own diary. */
export function ShareSheet({ date, logs, onClose, onDone, open }: ShareSheetProps) {
  const products = t(productCountText(logs.length));
  return (
    <Sheet
      onClose={onClose}
      open={open}
      title={t({ en: `Share ${products}`, pl: `Udostępnij ${products}` })}
    >
      <ShareForm date={date} logs={logs} onDone={onDone} />
    </Sheet>
  );
}

/** The amounts can be changed first, e.g. to share only the friend's half of a meal. */
function ShareForm({ date, logs, onDone }: Pick<ShareSheetProps, 'date' | 'logs' | 'onDone'>) {
  const [shareDate, setShareDate] = useState(date);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [gramsById, setGramsById] = useState<Record<string, number | null>>(() =>
    Object.fromEntries(
      logs.map((log) => [log.id, log.grams === null ? null : Math.round(log.grams)]),
    ),
  );
  const friendsQuery = useQuery(shareRecipientsQueryOptions);
  const mutation = useShareLogsMutation();

  const friends = friendsQuery.data ?? [];
  const recipients =
    friends.length === 1 ? friends : friends.filter((friend) => pickedIds.includes(friend.id));
  const gramsValid = logs.every((log) => log.grams === null || (gramsById[log.id] ?? 0) > 0);
  const kcalOf = (log: CalorieLog) =>
    log.grams ? (log.kcal * (gramsById[log.id] ?? 0)) / log.grams : log.kcal;
  const addedKcal = logs.reduce((sum, log) => sum + kcalOf(log), 0);
  const previews = gramsValid ? recipients.filter((friend) => friend.shareCalories) : [];

  function share() {
    const names = recipients.map((friend) => friend.name).join(', ');
    const products = t(productCountText(logs.length));
    mutation.mutate(
      {
        date: shareDate,
        items: logs.map((log) => ({ grams: gramsById[log.id] ?? null, logId: log.id })),
        recipientUserIds: recipients.map((friend) => friend.id),
      },
      {
        onSuccess: () => {
          showToast(
            t({
              en: `Shared ${products} with ${names}`,
              pl: `Udostępniono ${products} dla: ${names}`,
            }),
          );
          onDone();
        },
      },
    );
  }

  if (friends.length === 0) {
    return <Txt tone='muted'>{friendsStatus(friendsQuery)}</Txt>;
  }

  return (
    <>
      <Txt size={14} tone='muted'>
        {friends.length === 1
          ? t({
              en: `${friends[0]?.name} will get a copy to add to their diary.`,
              pl: `${friends[0]?.name} otrzyma kopię do dodania do swojego dziennika.`,
            })
          : t({
              en: 'Your friends will get a copy to add to their diaries.',
              pl: 'Znajomi otrzymają kopię do dodania do swoich dzienników.',
            })}
      </Txt>
      {friends.length > 1 ? (
        <View style={styles.friends}>
          {friends.map(({ id, name }) => (
            <Chip
              active={pickedIds.includes(id)}
              key={id}
              onPress={() =>
                setPickedIds((ids) =>
                  ids.includes(id) ? ids.filter((picked) => picked !== id) : [...ids, id],
                )
              }
            >
              {name}
            </Chip>
          ))}
        </View>
      ) : null}
      <Field label={t({ en: 'Date', pl: 'Data' })}>
        <DateField onChange={setShareDate} value={shareDate} />
      </Field>
      <View>
        {logs.map((log) => (
          <View key={log.id} style={styles.item}>
            <View style={styles.name}>
              <Txt numberOfLines={2} tone='strong' weight='500'>
                {log.name}
              </Txt>
              <Txt size={13} tone='muted'>{`${formatWhole(kcalOf(log))} kcal`}</Txt>
            </View>
            {log.grams === null ? (
              <Txt size={13} tone='muted'>
                {t({ en: 'Custom entry', pl: 'Własny wpis' })}
              </Txt>
            ) : (
              <View style={styles.grams}>
                <NumberField
                  digits={0}
                  label={t({ en: `Grams of ${log.name}`, pl: `Gramy: ${log.name}` })}
                  max={MAX_GRAMS}
                  onChange={(grams) => setGramsById((all) => ({ ...all, [log.id]: grams }))}
                  size='sm'
                  suffix='g'
                  value={gramsById[log.id] ?? null}
                />
              </View>
            )}
          </View>
        ))}
      </View>
      {previews.map((friend) => (
        <SharedDay addedKcal={addedKcal} date={shareDate} friend={friend} key={friend.id} />
      ))}
      {previews.length > 0 ? (
        <Txt size={13} tone='muted'>
          {t({
            en: 'The preview excludes earlier shares still waiting for acceptance.',
            pl: 'Podgląd nie uwzględnia wcześniej wysłanych produktów czekających na akceptację.',
          })}
        </Txt>
      ) : null}
      <Btn
        disabled={recipients.length === 0 || !gramsValid}
        icon={SendIcon}
        loading={mutation.isPending}
        onPress={share}
        size='lg'
      >
        {t({ en: 'Share', pl: 'Udostępnij' })}
      </Btn>
    </>
  );
}

function friendsStatus({ isError, isPending }: { isError: boolean; isPending: boolean }) {
  if (isPending) return t({ en: 'Loading friends…', pl: 'Wczytywanie znajomych…' });
  if (isError)
    return t({ en: 'Could not load your friends.', pl: 'Nie udało się wczytać znajomych.' });
  return t({
    en: 'No friends yet. Invite them on the Veles website, in your account.',
    pl: 'Nie masz jeszcze znajomych. Zaproś ich na stronie Veles, w zakładce konta.',
  });
}

const styles = StyleSheet.create({
  friends: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  grams: { width: 178 },
  item: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: space.sm,
    paddingVertical: space.xs,
  },
  name: { flex: 1, gap: 1 },
});
