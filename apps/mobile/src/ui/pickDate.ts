import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { parseLocalDate, t, toLocalDate } from '../i18n';

type PickDateOptions = { max?: string; onPick: (date: string) => void; value: string };

/** Opens the system calendar dialog for a `YYYY-MM-DD` day. */
export function pickDate({ max, onPick, value }: PickDateOptions) {
  DateTimePickerAndroid.open({
    firstDayOfWeek: 1,
    maximumDate: max ? parseLocalDate(max) : undefined,
    mode: 'date',
    negativeButton: { label: t({ en: 'Cancel', pl: 'Anuluj' }) },
    onValueChange: (_event, date) => onPick(toLocalDate(date)),
    value: parseLocalDate(value),
  });
}
