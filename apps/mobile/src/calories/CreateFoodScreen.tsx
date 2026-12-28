import type { CalorieFood } from '@/pages/calories/calories.api';
import CameraIcon from 'lucide-react-native/icons/camera';
import PencilIcon from 'lucide-react-native/icons/pencil';
import { useEffect, useState } from 'react';
import { t } from '../i18n';
import { nav, type ScreenProps } from '../navigation/navigation';
import { newId } from '../newId';
import { Screen } from '../ui/Screen';
import { Segmented } from '../ui/Segmented';
import { useDiscardGuard } from '../ui/useDiscardGuard';
import { useToday } from '../useToday';
import { openAddFood } from './addFood';
import { type BarcodeTakenChoice, BarcodeTakenSheet } from './BarcodeTakenSheet';
import { deleteFoodDraft, type FoodDraft, loadFoodDraft, saveFoodDraft } from './foodDraft';
import { FoodEditor } from './FoodEditor';
import { type FoodValues, useCreateFoodMutation } from './foods.query';
import { PhotoScanForm } from './PhotoScanForm';

type Params = NonNullable<ScreenProps<'CreateFood'>['route']['params']>;

/** Continues the unfinished product, unless the user came with a name or a barcode for a new one. */
function firstDraft({ barcode, date = '', log = false, mode, name }: Params, today: string) {
  const isNew = Boolean(barcode ?? name ?? mode);
  const saved = isNew ? null : loadFoodDraft();
  const draft: Omit<FoodDraft, 'savedAt'> = saved ?? {
    date: date || today,
    id: newId(),
    log,
    mode: mode ?? (name ? 'manual' : 'photos'),
  };
  return { draft, restored: saved !== null };
}

/** Creates a product from photos, which the AI reads, or by hand. */
export function CreateFoodScreen({ route }: ScreenProps<'CreateFood'>) {
  const params = route.params ?? {};
  const today = useToday();
  const [{ draft: initial, restored }] = useState(() => firstDraft(params, today));
  const [draft, setDraft] = useState(initial);
  const [taken, setTaken] = useState<{ food: CalorieFood; values: FoodValues } | null>(null);
  const create = useCreateFoodMutation();
  const { markDirty, markSaved } = useDiscardGuard({
    onDiscard: () => deleteFoodDraft(initial.id),
  });

  useEffect(() => {
    if (restored) markDirty();
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- only once, for the restored draft
  }, []);

  function save(changes: Partial<FoodDraft>) {
    const next = { ...draft, ...changes };
    setDraft(next);
    saveFoodDraft(next);
    markDirty();
  }

  function openFood(food: CalorieFood) {
    deleteFoodDraft(initial.id);
    markSaved();
    nav.toDiary(draft.date);
    openAddFood(food, draft.date);
  }

  function submit(values: FoodValues, choice?: BarcodeTakenChoice) {
    const withoutBarcode = choice === 'withoutBarcode';
    create.mutate(
      {
        ...values,
        barcode: withoutBarcode ? undefined : values.barcode,
        barcodeOwnerAction: withoutBarcode ? undefined : choice,
      },
      {
        onSuccess: (result) => {
          if (result.status === 'barcodeTaken') setTaken({ food: result.food, values });
          else openFood(result.food);
        },
      },
    );
  }

  return (
    <Screen title={t({ en: 'New product', pl: 'Nowy produkt' })}>
      <Segmented
        label={t({ en: 'How to add the product', pl: 'Sposób dodania produktu' })}
        onChange={(mode) => {
          setDraft({ ...draft, mode });
        }}
        options={[
          { icon: CameraIcon, label: t({ en: 'Photos', pl: 'Zdjęcia' }), value: 'photos' },
          { icon: PencilIcon, label: t({ en: 'Manual', pl: 'Ręcznie' }), value: 'manual' },
        ]}
        value={draft.mode}
      />
      {draft.mode === 'photos' ? (
        <PhotoScanForm
          date={draft.date}
          draftId={draft.id}
          initial={draft.photoScan ?? { barcode: params.barcode ?? '' }}
          log={draft.log}
          onChange={(photoScan) => save({ photoScan })}
          onLeaving={markSaved}
          onUseExisting={openFood}
        />
      ) : (
        <FoodEditor
          error={create.error?.message}
          initial={draft.manual ?? { barcode: params.barcode ?? '', name: params.name ?? '' }}
          onChange={(manual) => save({ manual })}
          onSubmit={(values) => submit(values)}
          pending={create.isPending}
          submitLabel={t({ en: 'Create product', pl: 'Utwórz produkt' })}
        />
      )}
      <BarcodeTakenSheet
        food={taken?.food ?? null}
        onChoose={(choice) => {
          if (!taken) return;
          setTaken(null);
          submit(taken.values, choice);
        }}
        onClose={() => setTaken(null)}
        onUseExisting={(food) => {
          setTaken(null);
          openFood(food);
        }}
      />
    </Screen>
  );
}
