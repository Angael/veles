import { SharedDiaries } from './SharedDiary';
import { useQuery } from '@tanstack/react-query';
import clsx from 'clsx';
import { useState } from 'react';
import type { CalorieDashboardDay } from '../calories.api';
import { CreateRecipeAction } from './CreateRecipeAction';
import { DailySummary } from './DailySummary';
import { DayNote } from './DayNote';
import { DeleteLogsAction } from './DeleteLogsAction';
import { FoodSearch } from './FoodSearch';
import { LogFoodMenu } from './LogFoodMenu';
import { LoggedFood } from './LoggedFood';
import { LogsDateAction } from './LogsDateAction';
import { MultiplyLogsAction } from './MultiplyLogsAction';
import { PendingPhotoScans } from './PendingPhotoScans';
import { foodPhotoScansQueryOptions } from '../photo-scan/foodPhotoScans.query';
import { ReceivedFoodShares } from './ReceivedFoodShares';
import { ShareLogsAction } from './ShareLogsAction';
import { useCancelSelectionOnBack } from './useCancelSelectionOnBack';
import { Btn } from '@/components/ui/btn/Btn';
import { List } from '@/components/ui/list/List';
import { SelectionBar } from '@/components/ui/selection-bar/SelectionBar';
import { swipeableListRef } from '@/components/ui/swipe-to-delete/swipeableList';
import css from './CaloriesPage.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

const foodListRef = swipeableListRef('food-log');

type Props = {
  day: CalorieDashboardDay;
  /** Food to open in the add dialog, e.g. after scanning or creating it. */
  linkedFoodId?: string;
  searchOpen: boolean;
};

/** Day overview; selecting logs via their images swaps the Log food button for bulk actions. */
export function CalorieOverview({ day, linkedFoodId, searchOpen }: Props) {
  const { date, goal, logs, totals } = day;
  const { t } = useI18n();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const selectedLogs = logs.filter((entry) => selectedIds.includes(entry.id));
  const selecting = selectedLogs.length > 0;
  const allSelected = selectedLogs.length === logs.length;
  const clearSelection = () => setSelectedIds([]);
  useCancelSelectionOnBack(selecting, clearSelection);
  const scans = useQuery(foodPhotoScansQueryOptions(date)).data;
  const aiLogIds = new Set(scans?.flatMap((scan) => scan.foodLogId ?? []));

  function setSelected(id: string, selected: boolean) {
    setSelectedIds((current) =>
      selected ? [...current, id] : current.filter((selectedId) => selectedId !== id),
    );
  }

  return (
    // `selectionTray` keeps the tray's bottom clearance on, so the page height never changes on select.
    <div className={clsx(css.overviewStack, 'selectionTray')}>
      {selecting ? (
        <SelectionBar
          aria-label={t({ en: 'Selected products', pl: 'Wybrane produkty' })}
          count={selectedLogs.length}
          onClear={clearSelection}
          primaryAction={
            <ShareLogsAction date={date} logs={selectedLogs} onShared={clearSelection} />
          }
        >
          <MultiplyLogsAction logs={selectedLogs} onMultiplied={clearSelection} />
          <LogsDateAction date={date} logs={selectedLogs} mode='move' onDone={clearSelection} />
          <LogsDateAction date={date} logs={selectedLogs} mode='copy' onDone={clearSelection} />
          <CreateRecipeAction logs={selectedLogs} />
          <DeleteLogsAction logs={selectedLogs} onDeleted={clearSelection} />
        </SelectionBar>
      ) : (
        <LogFoodMenu date={date} />
      )}
      <DailySummary goal={goal} totals={totals} />
      <DayNote date={date} note={day.note} offPlan={day.offPlan} />

      <section className={css.logSection} data-appear='2'>
        <div className={css.logHeading}>
          <h2>{t({ en: 'Logged products', pl: 'Zapisane produkty' })}</h2>
          {selecting ? (
            <Btn
              onClick={() => setSelectedIds(allSelected ? [] : logs.map((entry) => entry.id))}
              size='sm'
              variant='text'
            >
              {allSelected
                ? t({ en: 'Deselect all', pl: 'Odznacz wszystko' })
                : t({ en: 'Select all', pl: 'Zaznacz wszystko' })}
            </Btn>
          ) : (
            <SharedDiaries date={date} />
          )}
        </div>
        <FoodSearch
          date={date}
          disabled={selecting}
          linkedFoodId={linkedFoodId}
          searchOpen={searchOpen}
        />
        <ReceivedFoodShares />
        <PendingPhotoScans date={date} logIds={new Set(logs.map((entry) => entry.id))} />
        {logs.length ? (
          <List as='ol' data-selecting={selecting || undefined} ref={foodListRef}>
            {logs.map((entry) => (
              <LoggedFood
                aiReveal={aiLogIds.has(entry.id)}
                date={date}
                entry={entry}
                key={entry.id}
                onSelectedChange={setSelected}
                selected={selectedIds.includes(entry.id)}
              />
            ))}
          </List>
        ) : (
          <p className={css.emptyLog}>
            {t({ en: 'Nothing logged for this day', pl: 'Brak wpisów w tym dniu' })}
          </p>
        )}
      </section>
    </div>
  );
}
