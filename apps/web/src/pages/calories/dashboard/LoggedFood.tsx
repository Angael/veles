import { Link } from '@tanstack/react-router';
import { ScalingIcon, PencilIcon, SquareCheckIcon, SquareIcon, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { FoodSelectTarget } from '../FoodSelectTarget';
import { FoodSummary } from '../FoodSummary';
import type { CalorieLog } from '../calories.api';
import { useDeleteFoodLogMutation } from '../calories.query';
import { type LogsDateMode, LogsDateDialog, logsDateModeIcon } from './LogsDateAction';
import { MultiplyLogsDialog } from './MultiplyLogsAction';
import { Btn } from '@/components/ui/btn/Btn';
import {
  ContextMenuItem,
  ContextMenuLinkItem,
  ContextMenuPopup,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@/components/ui/context-menu/ContextMenu';
import { ListItem } from '@/components/ui/list/List';
import { SwipeToDelete } from '@/components/ui/swipe-to-delete/SwipeToDelete';
import css from './LoggedFood.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';

type LoggedFoodProps = {
  /** Plays a one-time glow, because the AI just turned a pending row into this entry. */
  aiReveal: boolean;
  date: string;
  entry: CalorieLog;
  onSelectedChange: (id: string, selected: boolean) => void;
  selected: boolean;
};

/** Logged food row; swipe deletes it, right click or long press opens per-entry actions. */
export function LoggedFood({ aiReveal, date, entry, onSelectedChange, selected }: LoggedFoodProps) {
  const { formatWhole, t } = useI18n();
  const deleteMutation = useDeleteFoodLogMutation();
  const [multiplyOpen, setMultiplyOpen] = useState(false);
  // Mode outlives `open` so the dialog keeps its title while animating closed.
  const [dateDialog, setDateDialog] = useState<{ mode: LogsDateMode; open: boolean }>({
    mode: 'move',
    open: false,
  });

  function remove() {
    deleteMutation.mutate({ date, id: entry.id });
  }

  // Gone at once, before the server answers; a failed delete brings the row back.
  if (deleteMutation.isPending || deleteMutation.isSuccess) return null;

  return (
    <>
      <ContextMenuRoot>
        <ContextMenuTrigger
          render={
            <ListItem
              className={css.item}
              data-ai-reveal={aiReveal || undefined}
              selected={selected}
              style={{ padding: 0 }}
            />
          }
        >
          <SwipeToDelete onDelete={remove}>
            <FoodSummary
              action={
                <Btn
                  aria-label={t({ en: `Delete ${entry.name}`, pl: `Usuń: ${entry.name}` })}
                  icon={<Trash2Icon aria-hidden='true' />}
                  iconOnly
                  onClick={remove}
                  size='sm'
                  variant='ghostDanger'
                />
              }
              carbs={entry.carbs}
              density='compact'
              extras={entry}
              fat={entry.fat}
              hideActionOnTouch
              category={entry.category}
              imageUrl={entry.imageUrl}
              kcal={entry.kcal}
              mediaOverlay={
                <FoodSelectTarget
                  checked={selected}
                  label={t({ en: `Select ${entry.name}`, pl: `Zaznacz: ${entry.name}` })}
                  onCheckedChange={(checked) => onSelectedChange(entry.id, checked)}
                />
              }
              meta={
                entry.grams === null
                  ? t({ en: 'Custom entry', pl: 'Własny wpis' })
                  : `${formatWhole(entry.grams)} g`
              }
              name={
                <Link params={{ logId: entry.id }} to='/calories/logs/$logId'>
                  {entry.name}
                </Link>
              }
              protein={entry.protein}
            />
          </SwipeToDelete>
        </ContextMenuTrigger>
        <ContextMenuPopup
          aria-label={t({ en: `${entry.name} actions`, pl: `Akcje: ${entry.name}` })}
        >
          <ContextMenuLinkItem
            icon={<PencilIcon aria-hidden='true' />}
            label={t({ en: 'Edit', pl: 'Edytuj' })}
            render={<Link params={{ logId: entry.id }} to='/calories/logs/$logId' />}
          />
          <ContextMenuItem
            icon={<ScalingIcon aria-hidden='true' />}
            label={t({ en: 'Multiply…', pl: 'Pomnóż…' })}
            onClick={() => setMultiplyOpen(true)}
          />
          <ContextMenuItem
            icon={logsDateModeIcon('move')}
            label={t({ en: 'Move to…', pl: 'Przenieś do…' })}
            onClick={() => setDateDialog({ mode: 'move', open: true })}
          />
          <ContextMenuItem
            icon={logsDateModeIcon('copy')}
            label={t({ en: 'Copy to…', pl: 'Kopiuj do…' })}
            onClick={() => setDateDialog({ mode: 'copy', open: true })}
          />
          <ContextMenuItem
            icon={
              selected ? <SquareCheckIcon aria-hidden='true' /> : <SquareIcon aria-hidden='true' />
            }
            label={
              selected ? t({ en: 'Deselect', pl: 'Odznacz' }) : t({ en: 'Select', pl: 'Zaznacz' })
            }
            onClick={() => onSelectedChange(entry.id, !selected)}
          />
          <ContextMenuSeparator />
          <ContextMenuItem
            icon={<Trash2Icon aria-hidden='true' />}
            label={t({ en: 'Delete', pl: 'Usuń' })}
            onClick={remove}
            variant='danger'
          />
        </ContextMenuPopup>
      </ContextMenuRoot>
      <MultiplyLogsDialog logs={[entry]} onOpenChange={setMultiplyOpen} open={multiplyOpen} />
      <LogsDateDialog
        date={date}
        logs={[entry]}
        mode={dateDialog.mode}
        onOpenChange={(open) => setDateDialog((current) => ({ ...current, open }))}
        open={dateDialog.open}
      />
    </>
  );
}
