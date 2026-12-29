import { useQuery } from '@tanstack/react-query';
import SearchIcon from 'lucide-react-native/icons/search';
import { useState, useDeferredValue } from 'react';
import { Pressable, View, Keyboard } from 'react-native';
import { fuzzySearch, normalize } from '@/pages/workouts/exercises/fuzzySearch';
import { guessMeasure } from '@/pages/workouts/exercises/guessMeasure';
import { SHORT_DAY, MEASURE_LABELS } from '@/pages/workouts/metrics';
import { formatDate, t } from '../../i18n';
import { colors } from '../../theme';
import { Btn } from '../../ui/Btn';
import { Sheet } from '../../ui/Sheet';
import { TextField } from '../../ui/TextField';
import { LoadState } from '../../ui/States';
import { Txt } from '../../ui/Txt';
import { picker } from '../workouts.query';
import type { Actions } from '../session/session.query';
import { MeasurePicker } from './MeasurePicker';

export function ExercisePicker({ add, close }: { add: Actions['addExercise']; close: () => void }) {
  const { data, error, refetch } = useQuery(picker);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(15);
  const name = useDeferredValue(query.trim());
  const measure = guessMeasure(name);
  const matches = fuzzySearch(
    name,
    data ?? [],
    (item) => item.name,
    (item) => item.uses,
  );
  const create = name && !matches.some((item) => normalize(item.name) === normalize(name));
  function pick(input: Parameters<typeof add>[0]) {
    Keyboard.dismiss();
    add(input);
    close();
  }
  return (
    <Sheet open onClose={close} title={t({ en: 'Add exercise', pl: 'Dodaj ćwiczenie' })}>
      <TextField
        autoFocus
        maxLength={200}
        leading={<SearchIcon color={colors.muted} size={18} />}
        value={query}
        onChangeText={(value) => {
          setQuery(value);
          setLimit(15);
        }}
        placeholder={t({ en: 'Search or type a new name', pl: 'Szukaj lub wpisz nową nazwę' })}
        onSubmitEditing={() => {
          const match = matches[0];
          if (name !== query.trim()) return;
          if (match) pick({ exerciseId: match.id });
          else if (create) pick({ newExercise: { name, measure } });
        }}
      />
      {!data ? <LoadState error={error} onRetry={refetch} /> : null}
      {data?.length === 0 && !name ? (
        <Txt tone='muted'>
          {t({
            en: 'Type a name to create your first exercise.',
            pl: 'Wpisz nazwę pierwszego ćwiczenia.',
          })}
        </Txt>
      ) : null}
      {matches.length ? (
        <View>
          {matches.slice(0, limit).map((item) => (
            <Pressable
              key={item.id}
              onPress={() => pick({ exerciseId: item.id })}
              android_ripple={{ color: colors.ripple }}
              style={{ padding: 9, gap: 3 }}
            >
              <Txt weight='600' tone='strong'>
                {item.name}
              </Txt>
              <Txt size={13} tone='muted'>
                {t(MEASURE_LABELS[item.measure])}
                {item.lastDate ? ' · ' + formatDate(item.lastDate, SHORT_DAY) : ''}
              </Txt>
            </Pressable>
          ))}
          {matches.length > limit ? (
            <Btn variant='ghost' onPress={() => setLimit(limit + 25)}>
              {t({ en: 'Show more', pl: 'Pokaż więcej' })}
            </Btn>
          ) : null}
        </View>
      ) : null}
      {create && data ? (
        <View style={{ gap: 10 }}>
          <Txt weight='600'>{t({ en: `Create “${name}” as`, pl: `Utwórz „${name}” jako` })}</Txt>
          <MeasurePicker
            value={measure}
            onChange={(choice) => pick({ newExercise: { name, measure: choice } })}
          />
        </View>
      ) : null}
    </Sheet>
  );
}
