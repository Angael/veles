import { useNavigate } from '@tanstack/react-router';
import { CalendarArrowUpIcon, CopyIcon } from 'lucide-react';
import { useState } from 'react';
import type { CalorieLog } from '../calories.api';
import { useCopyFoodLogsMutation, useMoveFoodLogsMutation } from '../calories.query';
import { dateOnlyType, todayLocalDate } from '@/lib/dateOnly';
import { daysAgo, formatDaysAgo } from '@/lib/relativeDay';
import { Btn } from '@/components/ui/btn/Btn';
import { DateInput } from '@/components/ui/date-input/DateInput';
import {
  DialogActions,
  DialogClose,
  DialogPopup,
  DialogRoot,
  DialogTitle,
} from '@/components/ui/dialog/Dialog';
import { SelectionBarAction } from '@/components/ui/selection-bar/SelectionBar';
import css from './LogsDateAction.module.css';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { productCountText } from '../calorieHelpers';

export type LogsDateMode = 'copy' | 'move';

const modes = {
  copy: {
    icon: <CopyIcon aria-hidden='true' />,
    label: { en: 'Copy', pl: 'Kopiuj' },
    title: { en: 'Copy', pl: 'Skopiuj' },
  },
  move: {
    icon: <CalendarArrowUpIcon aria-hidden='true' />,
    label: { en: 'Move', pl: 'Przenieś' },
    title: { en: 'Move', pl: 'Przenieś' },
  },
} satisfies Record<LogsDateMode, object>;

export const logsDateModeIcon = (mode: LogsDateMode) => modes[mode].icon;

type ActionProps = {
  date: string;
  logs: CalorieLog[];
  mode: LogsDateMode;
  onDone: () => void;
};

/** Selection bar Move or Copy action opening the date dialog for every selected log. */
export function LogsDateAction({ date, logs, mode, onDone }: ActionProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);

  return (
    <>
      <SelectionBarAction
        icon={modes[mode].icon}
        label={t(modes[mode].label)}
        onClick={() => setOpen(true)}
      />
      <LogsDateDialog
        date={date}
        logs={logs}
        mode={mode}
        onDone={onDone}
        onOpenChange={setOpen}
        open={open}
      />
    </>
  );
}

type DialogProps = Omit<ActionProps, 'onDone'> & {
  onDone?: () => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

/** Picks the day the logs are moved or copied to. */
export function LogsDateDialog({ date, logs, mode, onDone, onOpenChange, open }: DialogProps) {
  const { t } = useI18n();

  return (
    <DialogRoot onOpenChange={onOpenChange} open={open}>
      <DialogPopup>
        <DialogTitle>
          {t(modes[mode].title)} {t(productCountText(logs.length))}
        </DialogTitle>
        <LogsDateForm
          date={date}
          logs={logs}
          mode={mode}
          onDone={() => {
            onOpenChange(false);
            onDone?.();
          }}
        />
      </DialogPopup>
    </DialogRoot>
  );
}

/** Mounts with the popup, so the target resets to today every time the dialog opens. */
function LogsDateForm({ date, logs, mode, onDone }: ActionProps) {
  const { t, formatDate } = useI18n();
  const navigate = useNavigate();
  const [target, setTarget] = useState(todayLocalDate);
  const moveMutation = useMoveFoodLogsMutation();
  const copyMutation = useCopyFoodLogsMutation();
  const mutation = mode === 'move' ? moveMutation : copyMutation;
  const hasDate = dateOnlyType.allows(target);
  const sameDay = mode === 'move' && target === date;
  const valid = hasDate && !sameDay;

  const action = t(modes[mode].title);
  let submitLabel = action;
  let dateHint = '';
  if (sameDay) {
    dateHint = t({ en: 'Pick another day', pl: 'Wybierz inny dzień' });
  } else if (hasDate) {
    const relative = formatDaysAgo(target, { t });
    const nearby = Math.abs(daysAgo(target)) <= 1;
    const destination = nearby
      ? relative.toLowerCase()
      : formatDate(target, { day: 'numeric', month: 'short' });
    submitLabel = t({ en: `${action} to ${destination}`, pl: `${action} na ${destination}` });
    if (!nearby) dateHint = relative;
  }

  async function confirm() {
    if (!valid || mutation.isPending) return;
    // Refetching after a move can unmount the source row before a per-call callback runs.
    try {
      await mutation.mutateAsync({ date: target, ids: logs.map((entry) => entry.id) });
    } catch {
      // The mutation reports the error in a toast.
      return;
    }
    onDone();
    await navigate({ replace: true, search: { date: target }, to: '/calories' });
  }

  return (
    <form
      className={css.form}
      onSubmit={(event) => {
        event.preventDefault();
        void confirm();
      }}
    >
      <div className={css.destination}>
        <DateInput
          aria-label={t({ en: 'Destination date', pl: 'Data docelowa' })}
          enterKeyHint='done'
          onValueChange={setTarget}
          required
          value={target}
        />
        {dateHint && <span>{dateHint}</span>}
      </div>
      <DialogActions>
        <DialogClose render={<Btn type='button' variant='ghost' />}>
          {t({ en: 'Cancel', pl: 'Anuluj' })}
        </DialogClose>
        <Btn disabled={!valid} loading={mutation.isPending} type='submit'>
          <span aria-live='polite'>{submitLabel}</span>
        </Btn>
      </DialogActions>
    </form>
  );
}
