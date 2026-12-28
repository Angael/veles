import type { CalorieLog } from '@/pages/calories/calories.api';
import { productCountText } from '@/pages/calories/calorieHelpers';
import { daysAgo, formatDaysAgo } from '@/lib/relativeDay';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { addDays, formatDate, t, toLocalDate } from '../i18n';
import { nav } from '../navigation/navigation';
import { space } from '../theme';
import { Btn } from '../ui/Btn';
import { Chip } from '../ui/Chip';
import { DateField } from '../ui/DateField';
import { Sheet } from '../ui/Sheet';
import { type LogsDateMode, useLogsDateMutation } from './foodLogs.query';

type LogsDateSheetProps = {
  date: string;
  logs: CalorieLog[];
  mode: LogsDateMode;
  onClose: () => void;
  onDone: () => void;
  open: boolean;
};

const verbs = {
  copy: t({ en: 'Copy', pl: 'Skopiuj' }),
  move: t({ en: 'Move', pl: 'Przenieś' }),
};

/** Picks the day the products are moved or copied to. */
export function LogsDateSheet({ open, ...props }: LogsDateSheetProps) {
  const { logs, mode, onClose } = props;
  return (
    <Sheet
      onClose={onClose}
      open={open}
      title={`${verbs[mode]} ${t(productCountText(logs.length))}`}
    >
      <LogsDateForm {...props} />
    </Sheet>
  );
}

function LogsDateForm({ date, logs, mode, onDone }: Omit<LogsDateSheetProps, 'open'>) {
  const today = toLocalDate(new Date());
  const [target, setTarget] = useState(today);
  const mutation = useLogsDateMutation(mode);
  const sameDay = mode === 'move' && target === date;
  const nearby = Math.abs(daysAgo(target)) <= 1;
  const destination = nearby
    ? formatDaysAgo(target, { t }).toLowerCase()
    : formatDate(target, { day: 'numeric', month: 'short' });
  const verb = verbs[mode];

  return (
    <>
      <View style={styles.chips}>
        {[-1, 0, 1].map((offset) => {
          const day = addDays(today, offset);
          return (
            <Chip active={day === target} key={day} onPress={() => setTarget(day)}>
              {formatDaysAgo(day, { t })}
            </Chip>
          );
        })}
      </View>
      <DateField
        label={t({ en: 'Destination date', pl: 'Data docelowa' })}
        onChange={setTarget}
        value={target}
      />
      <Btn
        disabled={sameDay}
        loading={mutation.isPending}
        onPress={() =>
          mutation.mutate(
            { date: target, ids: logs.map((log) => log.id) },
            {
              onSuccess: () => {
                onDone();
                nav.toDiary(target);
              },
            },
          )
        }
        size='lg'
      >
        {sameDay
          ? t({ en: 'Pick another day', pl: 'Wybierz inny dzień' })
          : t({ en: `${verb} to ${destination}`, pl: `${verb} na ${destination}` })}
      </Btn>
    </>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
});
