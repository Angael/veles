import HistoryIcon from 'lucide-react-native/icons/history';
import { useRef, useState } from 'react';
import { type TextInputInstance, View } from 'react-native';
import type { WorkoutSetData, WorkoutSlotData } from '@/pages/workouts/workouts.server';
import { hintValue, MEASURE_FIELDS, type SetMetrics } from '@/pages/workouts/metrics';
import { t } from '../../i18n';
import { Btn } from '../../ui/Btn';
import { Field } from '../../ui/Field';
import { Sheet } from '../../ui/Sheet';
import { NumberField } from '../../ui/NumberField';
import { describe } from '../display';
import { MetricInput } from './MetricInput';

type Props = {
  slot: WorkoutSlotData;
  set: WorkoutSetData;
  save: (values: Partial<SetMetrics>) => void;
  close: () => void;
};

export function SetSheet({ slot, set, save, close }: Props) {
  const [draft, setDraft] = useState<Partial<SetMetrics>>({});
  const fields = MEASURE_FIELDS[slot.measure];
  const second = useRef<TextInputInstance>(null);
  const number = slot.sets.indexOf(set) + 1;
  const previous = set.previous;
  function submit() {
    const patch: Partial<SetMetrics> = {};
    for (const { key } of fields) patch[key] = draft[key] ?? set[key] ?? hintValue(set, key);
    save(patch);
    close();
  }
  return (
    <Sheet
      open
      onClose={close}
      title={slot.name + ' · ' + t({ en: `Set ${number}`, pl: `Seria ${number}` })}
    >
      {previous ? (
        <Btn icon={HistoryIcon} variant='outline' onPress={() => setDraft(previous)}>
          {t({ en: 'Last time', pl: 'Ostatnio' }) + ' · ' + describe(previous, slot.measure)}
        </Btn>
      ) : null}
      {fields.map((field, index) => {
        const { key } = field;
        const value = key in draft ? (draft[key] ?? null) : set[key];
        const hint = hintValue(set, key);
        const next = index === 0 && fields.length > 1 ? () => second.current?.focus() : undefined;
        const ref = index === 1 ? second : undefined;
        const onChange = (nextValue: number | null) =>
          setDraft((current) => ({ ...current, [key]: nextValue }));
        return (
          <Field key={key} label={t(field.label) + ' · ' + t(field.unit)}>
            {field.kind === 'time' ? (
              <View style={{ flexDirection: 'row' }}>
                <MetricInput
                  large
                  field={field}
                  value={value}
                  hint={hint}
                  onChange={onChange}
                  ref={ref}
                  next={next}
                />
              </View>
            ) : (
              <NumberField
                value={value ?? hint}
                untouched={value === null}
                ref={ref}
                label={t(field.label)}
                digits={key === 'reps' ? 0 : 2}
                max={key === 'weightKg' ? 200 : undefined}
                step={{ reps: 1, weightKg: 0.5, distanceKm: 0.1, durationSeconds: 5 }[key]}
                onChange={onChange}
                onSubmit={next}
              />
            )}
          </Field>
        );
      })}
      <Btn size='lg' onPress={submit}>
        {t({ en: 'Save', pl: 'Zapisz' })}
      </Btn>
    </Sheet>
  );
}
