import { useQuery } from '@tanstack/react-query';
import { formatDate, t } from '../i18n';
import type { ScreenProps } from '../navigation/navigation';
import { Card } from '../ui/Card';
import { Screen } from '../ui/Screen';
import { EmptyState, LoadState } from '../ui/States';
import { Txt } from '../ui/Txt';
import { SharedDay } from './SharedDay';
import { shareRecipientsQueryOptions } from './shares.query';

/** The same day in the diaries that friends share with this user. */
export function SharedDiaryScreen({ route }: ScreenProps<'SharedDiary'>) {
  const { date } = route.params;
  const { data, error, refetch } = useQuery(shareRecipientsQueryOptions);
  const friends = data?.filter((friend) => friend.shareCalories);

  return (
    <Screen title={t({ en: 'Shared diaries', pl: 'Udostępnione dzienniki' })}>
      <Txt tone='muted'>
        {formatDate(date, { day: 'numeric', month: 'long', weekday: 'long', year: 'numeric' })}
      </Txt>
      {friends ? null : <LoadState error={error} onRetry={refetch} />}
      {friends?.map((friend) => (
        <Card key={friend.id}>
          <SharedDay date={date} friend={friend} />
        </Card>
      ))}
      {friends?.length === 0 ? (
        <EmptyState
          text={t({
            en: 'Friends choose this in their account settings.',
            pl: 'Znajomi włączają to w ustawieniach konta.',
          })}
          title={t({
            en: 'Nobody shares a diary with you',
            pl: 'Nikt nie udostępnia Ci dziennika',
          })}
        />
      ) : null}
    </Screen>
  );
}
