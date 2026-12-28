import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type BodyHistoryDay, buildHistoryDays } from '@/pages/body/bodyHistoryDays';
import { signOut } from '../api/session';
import { t, toLocalDate } from '../i18n';
import { colors } from '../theme';
import { Button } from '../ui/Button';
import { ErrorText } from '../ui/ErrorText';
import { UpdateBanner } from '../ui/UpdateBanner';
import { VersionInfo } from '../ui/VersionInfo';
import { bodyOverviewQueryOptions } from './weight.query';
import { WeightEntryCard } from './WeightEntryCard';
import { WeightHistoryRow } from './WeightHistoryRow';
import { WeightOverview } from './WeightOverview';

/** Weight entry on top, then the chart, then every weigh-in, newest first. */
export function WeightScreen() {
  const insets = useSafeAreaInsets();
  const list = useRef<FlatList<BodyHistoryDay>>(null);
  const [date, setDate] = useState(() => toLocalDate(new Date()));
  const { data, isError, isRefetching, refetch } = useQuery(bodyOverviewQueryOptions);
  const weights = data?.weights;
  const days = useMemo(
    () => buildHistoryDays(weights ?? [], []).filter((day) => day.weightKg !== null),
    [weights],
  );
  const points = useMemo(
    () =>
      (weights ?? []).flatMap(({ date: day, weightKg }) =>
        weightKg === null ? [] : [{ date: day, kg: weightKg }],
      ),
    [weights],
  );
  const selectDay = useCallback((day: string) => {
    setDate(day);
    list.current?.scrollToOffset({ animated: true, offset: 0 });
  }, []);

  return (
    <FlatList
      contentContainerStyle={{
        padding: 16,
        paddingBottom: insets.bottom + 24,
        paddingTop: insets.top + 12,
      }}
      data={days}
      keyboardShouldPersistTaps='handled'
      keyExtractor={(day) => day.date}
      ListFooterComponent={<VersionInfo />}
      ListHeaderComponent={
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Text accessibilityRole='header' style={styles.title}>
              {t({ en: 'Weight', pl: 'Waga' })}
            </Text>
            <Pressable
              accessibilityRole='button'
              android_ripple={{ color: colors.ripple }}
              onPress={confirmSignOut}
              style={styles.signOut}
            >
              <Text style={styles.signOutText}>{t({ en: 'Sign out', pl: 'Wyloguj' })}</Text>
            </Pressable>
          </View>
          <UpdateBanner />
          {isError ? (
            <ErrorText>
              {data
                ? t({
                    en: 'No connection. Showing saved data.',
                    pl: 'Brak połączenia. Pokazuję zapisane dane.',
                  })
                : t({ en: 'Could not load your weight.', pl: 'Nie udało się wczytać wagi.' })}
            </ErrorText>
          ) : null}
          {data ? (
            <>
              <WeightEntryCard
                date={date}
                key={date}
                latestKg={points.at(-1)?.kg ?? null}
                onDateChange={setDate}
                savedKg={points.find((point) => point.date === date)?.kg ?? null}
              />
              <WeightOverview points={points} />
            </>
          ) : null}
          {!data && isError ? (
            <Button onPress={() => void refetch()}>
              {t({ en: 'Try again', pl: 'Spróbuj ponownie' })}
            </Button>
          ) : null}
          {!data && !isError ? <ActivityIndicator color={colors.accent} size='large' /> : null}
        </View>
      }
      onRefresh={() => void refetch()}
      ref={list}
      refreshing={isRefetching}
      renderItem={({ item }) => <WeightHistoryRow day={item} onSelect={selectDay} />}
    />
  );
}

function confirmSignOut() {
  Alert.alert(t({ en: 'Sign out?', pl: 'Wylogować się?' }), undefined, [
    { style: 'cancel', text: t({ en: 'Cancel', pl: 'Anuluj' }) },
    { onPress: () => void signOut(), text: t({ en: 'Sign out', pl: 'Wyloguj' }) },
  ]);
}

const styles = StyleSheet.create({
  header: { gap: 16, marginBottom: 12 },
  signOut: {
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 44,
    overflow: 'hidden',
    paddingHorizontal: 12,
  },
  signOutText: { color: colors.muted, fontSize: 14 },
  title: { color: colors.textStrong, fontSize: 28, fontWeight: '700' },
  titleRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
});
