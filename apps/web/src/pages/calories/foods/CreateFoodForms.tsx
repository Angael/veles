import { useNavigate } from '@tanstack/react-router';
import { CameraIcon, PencilIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useCreateFoodProductMutation } from '../calories.query';
import type { CalorieFood } from '../calories.api';
import { caloriesReturnState } from '../caloriesReturnScroll';
import { PhotoScanForm } from '../photo-scan/PhotoScanForm';
import { BarcodeTakenDialog, type BarcodeTakenChoice } from './BarcodeTakenDialog';
import type { FoodDraft } from './foodDraftStore';
import { useFoodDraftWriter } from './useFoodDraft';
import { FoodEditor, type FoodEditorValue } from './FoodEditor';
import { TabsList, TabsPanel, TabsRoot, TabsTab } from '@/components/ui/tabs/Tabs';
import { useUnsavedChangesGuard } from '@/lib/useUnsavedChangesGuard';
import { useI18n } from '@/lib/i18n/I18nProvider';

type Props = {
  barcode?: string;
  date: string;
  log: boolean;
  manual: boolean;
  name?: string;
  restored: FoodDraft | null;
  userId: string;
};

/** Creates a product from photos or by hand; a typed name means the user is already typing. */
export function CreateFoodForms({ barcode, date, log, manual, name, restored, userId }: Props) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const createMutation = useCreateFoodProductMutation();
  const [mode, setMode] = useState(restored?.mode ?? (manual || name ? 'manual' : 'photos'));
  const draft = useFoodDraftWriter(
    { date, entry: { barcode, manual, name }, log, mode, userId },
    restored,
  );
  const { markDirty, markSaved } = useUnsavedChangesGuard({ onDiscard: draft.discard });

  useEffect(() => {
    if (restored) markDirty();
  }, [markDirty, restored]);

  const [barcodeTaken, setBarcodeTaken] = useState<{
    food: CalorieFood;
    value: FoodEditorValue;
  } | null>(null);

  async function save(value: FoodEditorValue, choice?: BarcodeTakenChoice) {
    const result = await createMutation.mutateAsync({
      ...value,
      barcode: choice === 'withoutBarcode' ? undefined : value.barcode,
      barcodeOwnerAction: choice === 'withoutBarcode' ? undefined : choice,
    });
    if (result.status === 'barcodeTaken') {
      setBarcodeTaken({ food: result.food, value });
      return;
    }
    await openFood(result.food);
  }

  function finish() {
    draft.discard();
    markSaved();
  }

  async function openFood(food: CalorieFood) {
    finish();
    await navigate({
      replace: true,
      search: { date, foodId: food.id },
      state: caloriesReturnState(date),
      to: '/calories',
    });
  }

  return (
    <main>
      <TabsRoot
        onValueChange={(next) => {
          setMode(next);
          draft.save({ mode: next });
        }}
        value={mode}
      >
        <TabsList label={t({ en: 'How to add the product', pl: 'Sposób dodania produktu' })}>
          <TabsTab icon={<CameraIcon aria-hidden='true' />} value='photos'>
            {t({ en: 'Photos', pl: 'Zdjęcia' })}
          </TabsTab>
          <TabsTab icon={<PencilIcon aria-hidden='true' />} value='manual'>
            {t({ en: 'Manual', pl: 'Ręcznie' })}
          </TabsTab>
        </TabsList>
        <TabsPanel value='photos'>
          <PhotoScanForm
            date={date}
            draft={restored?.photoScan}
            draftId={draft.id}
            initialBarcode={barcode}
            log={log}
            onDirty={markDirty}
            onDiscard={finish}
            onDraftChange={(photoScan) => draft.save({ photoScan })}
            onLeaving={markSaved}
          />
        </TabsPanel>
        <TabsPanel value='manual'>
          <FoodEditor
            draft={restored?.manual}
            errorMsg={createMutation.error?.message}
            initialBarcode={barcode}
            initialName={name}
            onDirty={markDirty}
            onDraftChange={(changed) => draft.save({ manual: changed })}
            onSubmit={(value) => save(value)}
            pending={createMutation.isPending}
            submitLabel={t({ en: 'Create food', pl: 'Utwórz produkt' })}
          />
        </TabsPanel>
      </TabsRoot>
      <BarcodeTakenDialog
        food={barcodeTaken?.food ?? null}
        onChoose={(choice) => {
          if (!barcodeTaken) return;
          setBarcodeTaken(null);
          void save(barcodeTaken.value, choice);
        }}
        onClose={() => setBarcodeTaken(null)}
        onUseExisting={(food) => void openFood(food)}
      />
    </main>
  );
}
