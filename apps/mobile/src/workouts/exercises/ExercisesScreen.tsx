import { useMutation, useQuery } from '@tanstack/react-query';
import SearchIcon from 'lucide-react-native/icons/search';
import HistoryIcon from 'lucide-react-native/icons/history';
import ChevronRightIcon from 'lucide-react-native/icons/chevron-right';
import { useState } from 'react';
import { Keyboard, FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { normalize } from '@/pages/workouts/exercises/fuzzySearch';
import type { ExerciseLibraryEntry as Exercise } from '@/pages/workouts/exercises/exercises.server';
import { MEASURE_LABELS, SHORT_DAY } from '@/pages/workouts/metrics';
import { callApi } from '../../api/callApi';
import { formatDate, t } from '../../i18n';
import { colors } from '../../theme';
import { Btn } from '../../ui/Btn';
import { confirm } from '../../ui/confirm';
import { Field } from '../../ui/Field';
import { Screen } from '../../ui/Screen';
import { SelectField } from '../../ui/SelectField';
import { Sheet } from '../../ui/Sheet';
import { LoadState } from '../../ui/States';
import { TextField } from '../../ui/TextField';
import { Txt } from '../../ui/Txt';
import { useRefresh } from '../../ui/useRefresh';
import { library, workoutsKey } from '../workouts.query';
import { ExerciseHistory } from './ExerciseHistory';
import { MeasurePicker, restOptions } from './MeasurePicker';

export function ExercisesScreen() {
  const { data, error, refetch } = useQuery(library);
  const refresh = useRefresh(refetch);
  const { bottom } = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [edit, setEdit] = useState<Exercise | null>(null);
  const needle = normalize(query);
  const matches = data?.filter((item) => !needle || normalize(item.name).includes(needle)) ?? [];
  const active = matches.filter((item) => !item.archived);
  const archived = matches.filter((item) => item.archived);
  const rows = archived.length ? [...active, null, ...(expanded ? archived : [])] : active;
  return (
    <Screen title={t({ en: 'Exercises', pl: 'Ćwiczenia' })} scroll={false}>
      <TextField
        style={{ margin: 12 }}
        leading={<SearchIcon size={18} color={colors.muted} />}
        value={query}
        onChangeText={setQuery}
        placeholder={t({ en: 'Search exercises', pl: 'Szukaj ćwiczeń' })}
      />
      {!data ? (
        <LoadState error={error} onRetry={refetch} />
      ) : (
        <FlatList
          data={rows}
          {...refresh}
          keyboardShouldPersistTaps='handled'
          keyExtractor={(item) => item?.id ?? 'archived'}
          contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: bottom + 24, gap: 6 }}
          ListEmptyComponent={
            <Txt tone='muted'>
              {data.length
                ? t({ en: 'No matching exercises', pl: 'Brak pasujących ćwiczeń' })
                : t({
                    en: 'Exercises you add to a workout show up here.',
                    pl: 'Tu pojawią się ćwiczenia dodane do treningu.',
                  })}
            </Txt>
          }
          renderItem={({ item }) =>
            item ? (
              <Pressable
                onPress={() => {
                  Keyboard.dismiss();
                  setEdit(item);
                }}
                android_ripple={{ color: colors.ripple }}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 14,
                  backgroundColor: colors.surface,
                  borderRadius: 14,
                }}
              >
                <View style={{ flex: 1, gap: 3 }}>
                  <Txt weight='600' size={16}>
                    {item.name}
                  </Txt>
                  <Txt tone='muted' size={13}>
                    {t(MEASURE_LABELS[item.measure])} ·{' '}
                    {item.lastDate
                      ? `${item.sessionCount}× · ${formatDate(item.lastDate, SHORT_DAY)}`
                      : t({ en: 'Not done yet', pl: 'Jeszcze nie wykonane' })}
                  </Txt>
                </View>
                <ChevronRightIcon color={colors.muted} size={18} />
              </Pressable>
            ) : (
              <Btn
                variant='ghost'
                onPress={() => setExpanded(!expanded)}
              >{`${expanded ? '▾' : '▸'} ${t({ en: 'Archived', pl: 'Archiwum' })} (${archived.length})`}</Btn>
            )
          }
        />
      )}
      {edit ? <Editor exercise={edit} close={() => setEdit(null)} /> : null}
    </Screen>
  );
}

function Editor({ exercise, close }: { exercise: Exercise; close: () => void }) {
  const { id, archived } = exercise;
  const [name, setName] = useState(exercise.name);
  const [measure, setMeasure] = useState(exercise.measure);
  const [rest, setRest] = useState(String(exercise.restSeconds));
  const [history, setHistory] = useState(false);
  const change = useMutation({
    meta: {
      error: t({ en: 'Could not change exercise', pl: 'Nie udało się zmienić ćwiczenia' }),
      invalidate: [workoutsKey],
    },
    mutationFn: (action: 'save' | 'archive' | 'delete') => {
      if (action === 'delete') return callApi('deleteExercise', { id });
      return callApi(
        'updateExercise',
        action === 'archive'
          ? { id, archived: !archived }
          : { id, name: name.trim(), measure, restSeconds: rest === 'null' ? null : Number(rest) },
      );
    },
    onSuccess: () => {
      Keyboard.dismiss();
      close();
    },
  });
  const del = t({ en: 'Delete', pl: 'Usuń' });
  async function remove() {
    if (
      await confirm({
        title: t({ en: `Delete “${exercise.name}”?`, pl: `Usunąć „${exercise.name}”?` }),
        action: del,
      })
    )
      change.mutate('delete');
  }
  return (
    <>
      <Sheet open onClose={close} title={t({ en: 'Edit exercise', pl: 'Edytuj ćwiczenie' })}>
        <Field label={t({ en: 'Name', pl: 'Nazwa' })}>
          <TextField defaultValue={exercise.name} onChangeText={setName} maxLength={200} />
        </Field>
        <MeasurePicker value={measure} onChange={setMeasure} />
        <Field label={t({ en: 'Rest timer', pl: 'Czas przerwy' })}>
          <SelectField
            label={t({ en: 'Rest timer', pl: 'Czas przerwy' })}
            value={rest}
            options={restOptions(exercise.restSeconds)}
            onChange={setRest}
          />
        </Field>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          <Btn icon={HistoryIcon} variant='ghost' onPress={() => setHistory(true)}>
            {t({ en: 'History', pl: 'Historia' })}
          </Btn>
          <Btn variant='ghost' onPress={() => change.mutate('archive')}>
            {archived
              ? t({ en: 'Restore', pl: 'Przywróć' })
              : t({ en: 'Archive', pl: 'Archiwizuj' })}
          </Btn>
          {!exercise.routineCount && !exercise.sessionCount ? (
            <Btn variant='ghostDanger' onPress={() => void remove()}>
              {del}
            </Btn>
          ) : null}
        </View>
        <Btn
          loading={change.isPending}
          disabled={!name.trim()}
          onPress={() => change.mutate('save')}
        >
          {t({ en: 'Save', pl: 'Zapisz' })}
        </Btn>
      </Sheet>
      {history ? (
        <ExerciseHistory
          exerciseId={id}
          name={exercise.name}
          measure={exercise.measure}
          close={() => setHistory(false)}
        />
      ) : null}
    </>
  );
}
