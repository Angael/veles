import { useQuery } from '@tanstack/react-query';
import { UsersIcon } from 'lucide-react';
import { Btn } from '@/components/ui/btn/Btn';
import {
  DialogRoot,
  DialogPopup,
  DialogTrigger,
  DialogTitle,
  DialogClose,
  DialogDescription,
  DialogActions,
} from '@/components/ui/dialog/Dialog';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { GoalPreview } from '../add/GoalPreview';
import { NutritionMeter } from './NutritionMeter';
import type { FoodShareRecipient } from './foodLogShares.api';
import { sharedCalorieDayOptions, foodShareRecipientsQueryOptions } from './foodLogShares.query';
import css from './ShareLogsAction.module.css';

export function SharedDiaries({ date }: { date: string }) {
  const { t, formatDate } = useI18n();
  const friends = useQuery(foodShareRecipientsQueryOptions()).data?.filter(
    (friend) => friend.shareCalories,
  );
  if (!friends?.length) return null;
  const title = t({ en: 'Shared diaries', pl: 'Udostępnione dzienniki' });
  return (
    <DialogRoot>
      <Btn
        variant='text'
        aria-label={title}
        title={title}
        iconOnly
        size='sm'
        icon={<UsersIcon aria-hidden='true' />}
        render={<DialogTrigger />}
      />
      <DialogPopup>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>
          {formatDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
        </DialogDescription>
        {friends.map((friend) => (
          <SharedDay key={friend.id} friend={friend} date={date} />
        ))}
        <DialogActions>
          <DialogClose render={<Btn variant='ghost' />}>
            {t({ en: 'Close', pl: 'Zamknij' })}
          </DialogClose>
        </DialogActions>
      </DialogPopup>
    </DialogRoot>
  );
}

/** The diary and share preview use the same permission-checked day and goal. */
export function SharedDay({
  friend,
  date,
  addedKcal,
}: {
  friend: FoodShareRecipient;
  date: string;
  addedKcal?: number;
}) {
  const { t, formatWhole } = useI18n();
  const { data, isPending, isError } = useQuery(sharedCalorieDayOptions(friend.id, date));
  if (isPending)
    return (
      <p role='status'>
        {friend.name} — {t({ en: 'Loading diary…', pl: 'Wczytywanie dziennika…' })}
      </p>
    );
  if (isError || !data)
    return (
      <p role='status'>
        {friend.name} — {t({ en: 'Diary unavailable', pl: 'Dziennik niedostępny' })}
      </p>
    );
  const { goalKcal, totals, logs } = data;
  return (
    <section className={css.diary}>
      <strong className={css.recipientName}>{friend.name}</strong>
      {addedKcal !== undefined &&
        (goalKcal === null ? (
          <p aria-live='polite'>
            {formatWhole(totals.kcal)} + {formatWhole(addedKcal)} ={' '}
            {formatWhole(totals.kcal + addedKcal)} kcal
          </p>
        ) : (
          <GoalPreview
            pending={false}
            foodKcal={addedKcal}
            consumedKcal={totals.kcal}
            goalKcal={goalKcal}
          />
        ))}
      {addedKcal === undefined && (
        <>
          <div>
            {formatWhole(totals.kcal)}
            {goalKcal !== null && ' / ' + formatWhole(goalKcal)} kcal
          </div>
          {goalKcal !== null && <NutritionMeter size='sm' goal={goalKcal} value={totals.kcal} />}
          <div className={css.macros}>
            <span>
              {t({ en: 'Protein', pl: 'Białko' })} {formatWhole(totals.protein ?? 0)} g
            </span>
            <span>
              {t({ en: 'Fat', pl: 'Tłuszcz' })} {formatWhole(totals.fat ?? 0)} g
            </span>
            <span>
              {t({ en: 'Carbs', pl: 'Węgle' })} {formatWhole(totals.carbs ?? 0)} g
            </span>
          </div>
          {logs.length ? (
            <ul className={css.items}>
              {logs.map((entry) => (
                <li className={css.item} key={entry.id}>
                  <div className={css.itemText}>
                    <strong>{entry.name}</strong>
                    {entry.grams !== null && <span>{formatWhole(entry.grams)} g</span>}
                  </div>
                  {formatWhole(entry.kcal)} kcal
                </li>
              ))}
            </ul>
          ) : (
            <p>{t({ en: 'No products logged yet.', pl: 'Brak zapisanych produktów.' })}</p>
          )}
        </>
      )}
    </section>
  );
}
