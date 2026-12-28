import CalendarIcon from 'lucide-react-native/icons/calendar';
import { formatDate, t, toLocalDate } from '../i18n';
import { colors } from '../theme';
import { FieldButton } from './FieldButton';
import { pickDate } from './pickDate';

type DateFieldProps = {
  label?: string;
  /** Latest allowed day, `YYYY-MM-DD`. */
  max?: string;
  onChange: (date: string) => void;
  value: string;
};

/** Shows a `YYYY-MM-DD` day and opens the Android calendar. */
export function DateField({
  label = t({ en: 'Date', pl: 'Data' }),
  max,
  onChange,
  value,
}: DateFieldProps) {
  const today = toLocalDate(new Date());
  const text = formatDate(value, {
    day: 'numeric',
    month: 'long',
    weekday: 'short',
    year: 'numeric',
  });

  return (
    <FieldButton
      icon={<CalendarIcon color={colors.muted} size={18} />}
      label={label}
      onPress={() => pickDate({ max, onPick: onChange, value })}
      text={value === today ? `${t({ en: 'Today', pl: 'Dzisiaj' })} · ${text}` : text}
    />
  );
}
