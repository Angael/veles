import { SharedDay } from './SharedDiary';
import { Avatar } from '@base-ui/react/avatar';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { SendIcon } from 'lucide-react';
import { useState } from 'react';
import type { CalorieLog } from '../calories.api';
import { foodShareRecipientsQueryOptions, useShareFoodLogsMutation } from './foodLogShares.query';
import { Btn } from '@/components/ui/btn/Btn';
import { Checkbox } from '@/components/ui/checkbox/Checkbox';
import { DateInput } from '@/components/ui/date-input/DateInput';
import {
  DialogActions,
  DialogClose,
  DialogDescription,
  DialogPopup,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog/Dialog';
import { Label } from '@/components/ui/label/Label';
import { SelectionBarAction } from '@/components/ui/selection-bar/SelectionBar';
import { toastManager } from '@/components/ui/toast/toastManager';
import { getInitials } from '@/lib/getInitials';
import { ShareLogsItems } from './ShareLogsItems';
import css from './ShareLogsAction.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { productCountText } from '../calorieHelpers';

type Props = {
  date: string;
  logs: CalorieLog[];
  onShared: () => void;
};

const gramsByLogId = (logs: CalorieLog[]) =>
  Object.fromEntries(
    logs.map((entry) => [entry.id, entry.grams === null ? null : Math.round(entry.grams)]),
  );

/**
 * Picks friends who each receive a copy of the selected logs to accept into their own diary, on
 * the day chosen here (by default the viewed day). The sender can adjust each log's grams first,
 * e.g. to share only the friend's half of a meal.
 */
export function ShareLogsAction({ date, logs, onShared }: Props) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [gramsById, setGramsById] = useState<Record<string, number | null>>({});
  const [shareDate, setShareDate] = useState(date);
  const friendsQuery = useQuery(foodShareRecipientsQueryOptions());
  const shareMutation = useShareFoodLogsMutation();
  const friends = friendsQuery.data ?? [];
  const soleRecipient = friends.length === 1 ? friends[0] : undefined;
  const recipients = soleRecipient
    ? [soleRecipient]
    : friends.filter((friend) => pickedIds.includes(friend.id));
  const recipientIds = recipients.map((friend) => friend.id);
  const products = t(productCountText(logs.length));
  const gramsValid = logs.every((entry) => entry.grams === null || (gramsById[entry.id] ?? 0) > 0);

  // Match the per-item rounding used when the server saves each portion.
  const addedKcal =
    logs.reduce((sum, entry) => {
      const factor = entry.grams ? (gramsById[entry.id] ?? 0) / entry.grams : 1;
      return sum + Math.round(entry.kcal * 100 * factor);
    }, 0) / 100;

  function share() {
    const names = recipients.map((friend) => friend.name);
    shareMutation.mutate(
      {
        date: shareDate,
        items: logs.map((entry) => ({ grams: gramsById[entry.id] ?? null, logId: entry.id })),
        recipientUserIds: recipientIds,
      },
      {
        onSuccess: () => {
          toastManager.add({
            title: t({
              en: `Shared ${products} with ${names.join(', ')}`,
              pl: `Udostępniono ${products} dla: ${names.join(', ')}`,
            }),
            type: 'success',
          });
          setOpen(false);
          onShared();
        },
      },
    );
  }

  function friendsStatus() {
    if (friendsQuery.isPending)
      return <p role='status'>{t({ en: 'Loading friends…', pl: 'Wczytywanie znajomych…' })}</p>;
    if (friendsQuery.isError)
      return (
        <p role='alert'>
          {t({ en: 'Could not load your friends.', pl: 'Nie udało się wczytać znajomych.' })}
        </p>
      );
    return (
      <p>
        {t({ en: 'No friends yet.', pl: 'Nie masz jeszcze znajomych.' })}{' '}
        <Link to='/account'>{t({ en: 'Invite friends', pl: 'Zaproś znajomych' })}</Link>
        {t({
          en: ' to share products with them.',
          pl: ', aby udostępniać im produkty.',
        })}
      </p>
    );
  }

  return (
    <DialogRoot
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen) return;
        setPickedIds([]);
        setGramsById(gramsByLogId(logs));
        setShareDate(date);
      }}
      open={open}
    >
      <SelectionBarAction
        icon={<SendIcon aria-hidden='true' />}
        label={t({ en: 'Share', pl: 'Udostępnij' })}
        primary
        render={<DialogTrigger />}
      />
      <DialogPopup>
        <DialogTitle>{t({ en: `Share ${products}`, pl: `Udostępnij ${products}` })}</DialogTitle>
        <DialogDescription>
          {soleRecipient ? (
            <>
              <strong className={css.recipientName}>{soleRecipient.name}</strong>{' '}
              {t({
                en: 'will get a copy to add to their diary.',
                pl: 'otrzyma kopię do dodania do swojego dziennika.',
              })}
            </>
          ) : (
            t({
              en: 'Your friends will get a copy to add to their diaries.',
              pl: 'Znajomi otrzymają kopię do dodania do swoich dzienników.',
            })
          )}
        </DialogDescription>
        <Label text={t({ en: 'Date', pl: 'Data' })}>
          <DateInput onValueChange={setShareDate} required value={shareDate} />
        </Label>
        <ShareLogsItems
          gramsById={gramsById}
          logs={logs}
          onGramsChange={(id, grams) => setGramsById((current) => ({ ...current, [id]: grams }))}
        />
        {friends.length === 0 && friendsStatus()}
        {friends.length > 1 && (
          <ul className={css.friends}>
            {friends.map((friend) => (
              <li key={friend.id}>
                <label className={css.friend}>
                  <Avatar.Root aria-hidden='true' className={css.avatar}>
                    {friend.image ? (
                      <Avatar.Image alt='' className={css.avatarImage} src={friend.image} />
                    ) : null}
                    <Avatar.Fallback>{getInitials(friend.name)}</Avatar.Fallback>
                  </Avatar.Root>
                  <span className={css.name}>{friend.name}</span>
                  <Checkbox
                    checked={recipientIds.includes(friend.id)}
                    onCheckedChange={(checked) =>
                      setPickedIds(
                        checked
                          ? [...recipientIds, friend.id]
                          : recipientIds.filter((id) => id !== friend.id),
                      )
                    }
                  />
                </label>
              </li>
            ))}
          </ul>
        )}
        {open &&
          shareDate &&
          gramsValid &&
          recipients
            .filter((friend) => friend.shareCalories)
            .map((friend) => (
              <SharedDay key={friend.id} friend={friend} date={shareDate} addedKcal={addedKcal} />
            ))}
        {shareDate && gramsValid && recipients.some((friend) => friend.shareCalories) && (
          <small>
            {t({
              en: 'The preview excludes earlier shares still waiting for acceptance.',
              pl: 'Podgląd nie uwzględnia wcześniej wysłanych produktów czekających na akceptację.',
            })}
          </small>
        )}
        <DialogActions>
          <DialogClose render={<Btn variant='ghost' />}>
            {t({ en: 'Cancel', pl: 'Anuluj' })}
          </DialogClose>
          <Btn
            disabled={recipientIds.length === 0 || !gramsValid || !shareDate}
            icon={<SendIcon aria-hidden='true' />}
            loading={shareMutation.isPending}
            onClick={share}
          >
            {t({ en: 'Share', pl: 'Udostępnij' })}
          </Btn>
        </DialogActions>
      </DialogPopup>
    </DialogRoot>
  );
}
