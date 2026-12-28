import { useQuery } from '@tanstack/react-query';
import { t, toLocalDate } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { Screen } from '../ui/Screen';
import { LoadState } from '../ui/States';
import { useDiscardGuard } from '../ui/useDiscardGuard';
import { reopenAddFood } from './addFood';
import { FoodEditor } from './FoodEditor';
import { foodQueryOptions, type FoodValues, useUpdateFoodMutation } from './foods.query';

/** Edits a product of the shared catalog. */
export function EditFoodScreen({ route }: ScreenProps<'EditFood'>) {
  const { addToDate, foodId } = route.params;
  const { data, error, refetch } = useQuery(foodQueryOptions(foodId));
  const mutation = useUpdateFoodMutation();
  const { markDirty, markSaved } = useDiscardGuard();

  function save(values: FoodValues) {
    mutation.mutate(
      { ...values, id: foodId },
      {
        onSuccess: () => {
          markSaved();
          nav.toDiary(addToDate ?? toLocalDate(new Date()));
          if (addToDate) reopenAddFood(foodId, addToDate);
        },
      },
    );
  }

  return (
    <Screen title={t({ en: 'Edit product', pl: 'Edytuj produkt' })}>
      {data ? (
        <FoodEditor
          error={mutation.error?.message}
          food={data}
          onChange={markDirty}
          onSubmit={save}
          pending={mutation.isPending}
          submitLabel={t({ en: 'Save', pl: 'Zapisz' })}
        />
      ) : (
        <LoadState error={error} onRetry={refetch} />
      )}
    </Screen>
  );
}
