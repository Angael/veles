import { useState } from 'react';
import { t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { DateField } from '../ui/DateField';
import { ErrorText } from '../ui/ErrorText';
import { Field } from '../ui/Field';
import { successFeedback } from '../ui/haptics';
import { Screen } from '../ui/Screen';
import { TextField } from '../ui/TextField';
import { useDiscardGuard } from '../ui/useDiscardGuard';
import { useToday } from '../useToday';
import { type ImageChange, useRecordCustomMutation } from './foodLogs.query';
import { EMPTY_NUTRITION, NutritionFields, toNutritionInput } from './NutritionFields';
import { PhotoField } from './PhotoField';

/** Logs kcal and macros without a product. */
export function QuickAddScreen({ route }: ScreenProps<'QuickAdd'>) {
  const today = useToday();
  const { name: defaultName, ...defaults } = route.params?.defaults ?? {};
  const quickAdd = t({ en: 'Quick add', pl: 'Szybkie dodanie' });
  const [date, setDate] = useState(route.params?.date ?? today);
  const [name, setName] = useState(defaultName ?? '');
  const [values, setValues] = useState({ ...EMPTY_NUTRITION, ...defaults });
  const [image, setImage] = useState<ImageChange>({ imageAction: 'keep' });
  const mutation = useRecordCustomMutation();
  const { markDirty, markSaved } = useDiscardGuard();

  function save() {
    mutation.mutate(
      { ...toNutritionInput(values), date, image, name: name.trim() || quickAdd },
      {
        onSuccess: () => {
          successFeedback();
          markSaved();
          nav.toDiary(date);
        },
      },
    );
  }

  return (
    <Screen title={t({ en: 'Quick add', pl: 'Szybkie dodawanie' })}>
      <Card>
        <Field label={t({ en: 'Label', pl: 'Nazwa' })}>
          <TextField
            accessibilityLabel={t({ en: 'Label', pl: 'Nazwa' })}
            maxLength={500}
            onChangeText={(text) => {
              markDirty();
              setName(text);
            }}
            placeholder={quickAdd}
            value={name}
          />
        </Field>
        <NutritionFields
          autoFocus
          onChange={(field, value) => {
            markDirty();
            setValues((current) => ({ ...current, [field]: value }));
          }}
          values={values}
        />
        <PhotoField
          onChange={(value) => {
            markDirty();
            setImage(value);
          }}
          value={image}
        />
        <Field label={t({ en: 'Date', pl: 'Data' })}>
          <DateField onChange={setDate} value={date} />
        </Field>
        {mutation.error ? <ErrorText>{mutation.error.message}</ErrorText> : null}
        <Btn disabled={values.kcal === null} loading={mutation.isPending} onPress={save} size='lg'>
          {t({ en: 'Add to diary', pl: 'Dodaj do dziennika' })}
        </Btn>
      </Card>
    </Screen>
  );
}
