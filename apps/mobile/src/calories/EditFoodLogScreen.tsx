import type { CalorieLog } from '@/pages/calories/calories.api';
import { useProportionalNutrition } from '@/pages/calories/logs/useProportionalNutrition';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import PencilIcon from 'lucide-react-native/icons/pencil';
import { useState } from 'react';
import { t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { DateField } from '../ui/DateField';
import { ErrorText } from '../ui/ErrorText';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { Screen } from '../ui/Screen';
import { LoadState } from '../ui/States';
import { TextField } from '../ui/TextField';
import { useDiscardGuard } from '../ui/useDiscardGuard';
import {
  findCachedLog,
  foodLogQueryOptions,
  type ImageChange,
  useUpdateLogMutation,
} from './foodLogs.query';
import { FoodRow } from './FoodRow';
import { NutritionFields, toNutritionInput } from './NutritionFields';
import { PhotoField } from './PhotoField';

export function EditFoodLogScreen({ route }: ScreenProps<'EditFoodLog'>) {
  const { logId } = route.params;
  const client = useQueryClient();
  const { data, error, refetch } = useQuery({
    ...foodLogQueryOptions(logId),
    placeholderData: () => findCachedLog(client, logId),
  });

  return (
    <Screen title={t({ en: 'Edit entry', pl: 'Edytuj wpis' })}>
      {data ? <EditLogForm log={data} /> : <LoadState error={error} onRetry={refetch} />}
    </Screen>
  );
}

/** A product entry changes only its amount and day; its values come from the product. */
function EditLogForm({ log }: { log: CalorieLog }) {
  const { productId } = log;
  const [name, setName] = useState(log.name);
  const [date, setDate] = useState(log.date);
  const [image, setImage] = useState<ImageChange>({ imageAction: 'keep' });
  const { changeGrams, changeNutrition, grams, nutrition } = useProportionalNutrition(log.grams, {
    carbs: log.carbs,
    fat: log.fat,
    fiber: log.fiber,
    kcal: log.kcal,
    protein: log.protein,
    salt: log.salt,
    saturatedFat: log.saturatedFat,
  });
  const mutation = useUpdateLogMutation();
  const { markDirty, markSaved } = useDiscardGuard();
  const gramsLabel = t({ en: 'Amount eaten (g)', pl: 'Zjedzona ilość (g)' });
  const ready = productId ? Boolean(grams) : name.trim() !== '' && nutrition.kcal !== null;

  function save() {
    mutation.mutate(
      {
        ...toNutritionInput(productId ? log : nutrition),
        date,
        grams: grams ?? undefined,
        id: log.id,
        image,
        name: productId ? log.name : name.trim(),
      },
      {
        onSuccess: () => {
          markSaved();
          nav.toDiary(date);
        },
      },
    );
  }

  return (
    <>
      {productId ? (
        <Card style={{ overflow: 'hidden', padding: 0 }}>
          <FoodRow
            action={
              <Btn
                icon={PencilIcon}
                label={t({ en: `Edit ${log.name}`, pl: `Edytuj: ${log.name}` })}
                onPress={() => nav.open('EditFood', { foodId: productId })}
                size='sm'
                variant='ghost'
              />
            }
            carbs={nutrition.carbs}
            category={log.category}
            extras={nutrition}
            fat={nutrition.fat}
            imageUrl={log.imageUrl}
            kcal={nutrition.kcal}
            name={log.name}
            protein={nutrition.protein}
          />
        </Card>
      ) : null}
      <Card>
        {productId ? null : (
          <Field label={t({ en: 'Name', pl: 'Nazwa' })} required>
            <TextField
              accessibilityLabel={t({ en: 'Name', pl: 'Nazwa' })}
              maxLength={500}
              onChangeText={(text) => {
                markDirty();
                setName(text);
              }}
              value={name}
            />
          </Field>
        )}
        <Field label={gramsLabel}>
          <NumberField
            digits={0}
            label={gramsLabel}
            onChange={(value) => {
              markDirty();
              changeGrams(value);
            }}
            step={5}
            value={grams}
          />
        </Field>
        {productId ? null : (
          <>
            <NutritionFields
              onChange={(field, value) => {
                markDirty();
                changeNutrition(field, value);
              }}
              values={nutrition}
            />
            <PhotoField
              existingUrl={log.imageUrl}
              onChange={(value) => {
                markDirty();
                setImage(value);
              }}
              value={image}
            />
          </>
        )}
        <Field label={t({ en: 'Date', pl: 'Data' })}>
          <DateField
            onChange={(value) => {
              markDirty();
              setDate(value);
            }}
            value={date}
          />
        </Field>
        {mutation.error ? <ErrorText>{mutation.error.message}</ErrorText> : null}
        <Btn disabled={!ready} loading={mutation.isPending} onPress={save} size='lg'>
          {t({ en: 'Save', pl: 'Zapisz' })}
        </Btn>
      </Card>
    </>
  );
}
