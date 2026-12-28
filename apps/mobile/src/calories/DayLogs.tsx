import type { CalorieDashboardDay, CalorieLog } from '@/pages/calories/calories.api';
import { useQuery } from '@tanstack/react-query';
import CalendarArrowUpIcon from 'lucide-react-native/icons/calendar-arrow-up';
import CopyIcon from 'lucide-react-native/icons/copy';
import PencilIcon from 'lucide-react-native/icons/pencil';
import ScalingIcon from 'lucide-react-native/icons/scaling';
import SquareCheckIcon from 'lucide-react-native/icons/square-check';
import Trash2Icon from 'lucide-react-native/icons/trash-2';
import UsersIcon from 'lucide-react-native/icons/users';
import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, space } from '../theme';
import { Btn } from '../ui/Btn';
import { tick } from '../ui/haptics';
import { Menu } from '../ui/Menu';
import { Txt } from '../ui/Txt';
import { DraftNotice } from './DraftNotice';
import { useDeleteLogsMutation } from './foodLogs.query';
import { LoggedFood } from './LoggedFood';
import type { LogAction } from './LogActionSheets';
import { PendingScans } from './PendingScans';
import { photoScansQueryOptions } from './photoScans.query';
import { ReceivedShares } from './ReceivedShares';
import { SearchButton } from './SearchButton';
import { shareRecipientsQueryOptions } from './shares.query';

type DayLogsProps = {
  day: CalorieDashboardDay;
  menuLog: CalorieLog | null;
  onAction: (action: LogAction) => void;
  onMenu: (log: CalorieLog | null) => void;
  onSelect: (ids: string[]) => void;
  selectedIds: string[];
};

/** The products of one day with the search above them and the actions of each product. */
export function DayLogs({ day, menuLog, onAction, onMenu, onSelect, selectedIds }: DayLogsProps) {
  const { date, logs } = day;
  const deleteLogs = useDeleteLogsMutation();
  const scans = useQuery(photoScansQueryOptions(date)).data;
  const friends = useQuery(shareRecipientsQueryOptions).data;
  const aiLogIds = new Set(scans?.flatMap((scan) => scan.foodLogId ?? []));
  const selecting = selectedIds.length > 0;
  const allSelected = selectedIds.length === logs.length;

  function toggle(id: string) {
    tick();
    onSelect(
      selectedIds.includes(id)
        ? selectedIds.filter((selected) => selected !== id)
        : [...selectedIds, id],
    );
  }

  const remove = (id: string) => deleteLogs.mutate({ date, ids: [id] });

  return (
    <View style={styles.root}>
      <View style={styles.heading}>
        <Txt accessibilityRole='header' size={18} style={styles.title} tone='strong' weight='600'>
          {t({ en: 'Logged products', pl: 'Zapisane produkty' })}
        </Txt>
        {selecting ? (
          <Btn
            onPress={() => onSelect(allSelected ? [] : logs.map((log) => log.id))}
            size='sm'
            variant='ghost'
          >
            {allSelected
              ? t({ en: 'Deselect all', pl: 'Odznacz wszystko' })
              : t({ en: 'Select all', pl: 'Zaznacz wszystko' })}
          </Btn>
        ) : null}
        {!selecting && friends?.some((friend) => friend.shareCalories) ? (
          <Btn
            icon={UsersIcon}
            label={t({ en: 'Shared diaries', pl: 'Udostępnione dzienniki' })}
            onPress={() => nav.open('SharedDiary', { date })}
            size='sm'
            variant='ghost'
          />
        ) : null}
      </View>
      <SearchButton date={date} disabled={selecting} />
      <DraftNotice />
      <ReceivedShares />
      <View style={styles.list}>
        <PendingScans date={date} logIds={new Set(logs.map((log) => log.id))} />
        {logs.map((log) => (
          <LoggedFood
            aiReveal={aiLogIds.has(log.id)}
            key={log.id}
            log={log}
            onDelete={() => remove(log.id)}
            onMenu={() => onMenu(log)}
            onOpen={() => nav.open('EditFoodLog', { logId: log.id })}
            onToggle={() => toggle(log.id)}
            selected={selectedIds.includes(log.id)}
            selecting={selecting}
          />
        ))}
        {logs.length === 0 ? (
          <Txt size={14} style={styles.empty} tone='muted'>
            {t({ en: 'Nothing logged for this day', pl: 'Brak wpisów w tym dniu' })}
          </Txt>
        ) : null}
      </View>
      <Menu
        items={menuLog ? menuItems(menuLog) : []}
        onClose={() => onMenu(null)}
        open={menuLog !== null}
        title={menuLog?.name}
      />
    </View>
  );

  function menuItems(log: CalorieLog) {
    return [
      {
        icon: PencilIcon,
        label: t({ en: 'Edit', pl: 'Edytuj' }),
        onPress: () => nav.open('EditFoodLog', { logId: log.id }),
      },
      {
        icon: ScalingIcon,
        label: t({ en: 'Multiply…', pl: 'Pomnóż…' }),
        onPress: () => onAction({ kind: 'multiply', logs: [log] }),
      },
      {
        icon: CalendarArrowUpIcon,
        label: t({ en: 'Move to…', pl: 'Przenieś do…' }),
        onPress: () => onAction({ kind: 'move', logs: [log] }),
      },
      {
        icon: CopyIcon,
        label: t({ en: 'Copy to…', pl: 'Kopiuj do…' }),
        onPress: () => onAction({ kind: 'copy', logs: [log] }),
      },
      {
        icon: SquareCheckIcon,
        label: selectedIds.includes(log.id)
          ? t({ en: 'Deselect', pl: 'Odznacz' })
          : t({ en: 'Select', pl: 'Zaznacz' }),
        onPress: () => toggle(log.id),
      },
      {
        danger: true,
        icon: Trash2Icon,
        label: t({ en: 'Delete', pl: 'Usuń' }),
        onPress: () => remove(log.id),
      },
    ];
  }
}

const styles = StyleSheet.create({
  empty: { paddingVertical: space.md, textAlign: 'center' },
  heading: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 44,
    paddingHorizontal: space.xs,
  },
  list: { borderTopColor: colors.border, borderTopWidth: 1, marginHorizontal: -space.xs },
  root: { gap: space.sm },
  title: { flex: 1 },
});
