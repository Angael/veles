import { useFocusEffect } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import ChevronRightIcon from 'lucide-react-native/icons/chevron-right';
import PanelBottomIcon from 'lucide-react-native/icons/panel-bottom';
import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { getInitials } from '@/lib/getInitials';
import { pluralEn, pluralPl } from '@/lib/i18n/locale';
import { formatDaysAgo } from '@/lib/relativeDay';
import { sessionUserQueryOptions } from '../api/user.query';
import { i18n, t } from '../i18n';
import { DockEditor } from '../navigation/DockEditor';
import { nav } from '../navigation/navigation';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { PressableScale } from '../ui/PressableScale';
import { Screen } from '../ui/Screen';
import { Txt } from '../ui/Txt';
import { UpdateBanner } from '../updates/UpdateBanner';
import { useRefresh } from '../ui/useRefresh';
import { VersionInfo } from '../ui/VersionInfo';
import { useToday } from '../useToday';
import { BodyTile } from './BodyTile';
import { homeQueryOptions } from './home.query';
import { Tile, TileValue } from './Tile';
import { TodayTile } from './TodayTile';
import { WidgetsCard } from './WidgetsCard';

/** Everything at a glance: each section with its newest value, then the account and settings. */
export function MoreScreen() {
  const { data: user } = useQuery(sessionUserQueryOptions);
  const { data, refetch } = useQuery(homeQueryOptions(useToday()));
  const refresh = useRefresh(refetch);
  const [editingDock, setEditingDock] = useState(false);

  // The tab stays mounted, and other tabs change what it shows.
  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  const { lastDiaryEntryDate, lastWorkout } = data ?? {};
  const recipeCount = data?.recipes.length ?? 0;

  return (
    <Screen
      {...refresh}
      actions={
        <Btn
          icon={PanelBottomIcon}
          label={t({ en: 'Change the bottom bar', pl: 'Zmień dolny pasek' })}
          onPress={() => setEditingDock(true)}
          variant='outline'
        />
      }
      kind='section'
      title={t({ en: 'More', pl: 'Więcej' })}
    >
      <UpdateBanner />
      <PressableScale
        label={t({ en: 'Account and settings', pl: 'Konto i ustawienia' })}
        onPress={() => nav.open('Account')}
        style={styles.account}
      >
        <View style={styles.avatar}>
          <Txt size={17} tone='strong' weight='600'>
            {getInitials(user?.name ?? '')}
          </Txt>
          {user?.image ? (
            <Image contentFit='cover' source={user.image} style={StyleSheet.absoluteFill} />
          ) : null}
        </View>
        <View style={styles.name}>
          <Txt numberOfLines={1} size={17} tone='strong' weight='600'>
            {user?.name ?? ''}
          </Txt>
          <Txt numberOfLines={1} size={13} tone='muted'>
            {t({ en: 'Account, friends, settings', pl: 'Konto, znajomi, ustawienia' })}
          </Txt>
        </View>
        <ChevronRightIcon color={colors.muted} size={20} />
      </PressableScale>
      <View style={styles.tiles}>
        <TodayTile nutrition={data?.nutrition} />
        <Tile index={1} section='Workouts'>
          <TileValue
            note={lastWorkout ? formatDaysAgo(lastWorkout.date, i18n) : undefined}
            value={lastWorkout?.name ?? t({ en: 'No workouts yet', pl: 'Brak treningów' })}
          />
        </Tile>
        <BodyTile entries={data?.weightEntries} index={2} />
        <Tile index={3} section='Recipes'>
          <TileValue
            value={
              data
                ? t({
                    en: `${recipeCount} ${pluralEn(recipeCount, 'recipe', 'recipes')}`,
                    pl: `${recipeCount} ${pluralPl(recipeCount, 'przepis', 'przepisy', 'przepisów')}`,
                  })
                : ''
            }
          />
        </Tile>
        <Tile index={4} section='Notes'>
          <TileValue value={t({ en: 'Lists and notes', pl: 'Listy i notatki' })} />
        </Tile>
        <Tile index={5} section='Diary' wide>
          <TileValue
            note={lastDiaryEntryDate ? t({ en: 'Last entry', pl: 'Ostatni wpis' }) : undefined}
            value={
              lastDiaryEntryDate
                ? formatDaysAgo(lastDiaryEntryDate, i18n)
                : t({ en: 'No entries yet', pl: 'Brak wpisów' })
            }
          />
        </Tile>
      </View>
      <WidgetsCard />
      <VersionInfo />
      <DockEditor onClose={() => setEditingDock(false)} open={editingDock} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  account: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: space.sm,
    padding: space.sm,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.inset,
    borderRadius: radius.pill,
    height: 46,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 46,
  },
  name: { flex: 1 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
});
