import { useQueryClient } from '@tanstack/react-query';
import { useNavigate } from '@tanstack/react-router';
import { BarcodeIcon, SparklesIcon } from 'lucide-react';
import { useEffect, useEffectEvent, useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import { Label } from '@/components/ui/label/Label';
import { NumberInput } from '@/components/ui/number-input/NumberInput';
import { TextInput } from '@/components/ui/text-input/TextInput';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { getFoodBarcode } from '@/lib/foodBarcode';
import { calorieFoodQueryOptions, useLookupFoodByBarcodeMutation } from '../calories.query';
import { caloriesReturnState } from '../caloriesReturnScroll';
import type { CalorieFood } from '../calories.api';
import { BarcodeTakenDialog, type BarcodeTakenChoice } from '../foods/BarcodeTakenDialog';
import type { PhotoFoodDraft } from '../foods/foodDraftStore';
import { FoodBarcodeScanDialog } from '../foods/FoodBarcodeScanDialog';
import { useEnqueueFoodPhotoScanMutation } from './foodPhotoScans.query';
import { FOOD_PHOTO_SCAN_MAX_PHOTOS } from './foodPhotoScans.validation';
import { PhotoShots } from './PhotoShots';
import { usePhotoShots } from './usePhotoShots';
import css from './PhotoScanForm.module.css';

const barcodePattern = /^\d{6,14}$/;

type Props = {
  date: string;
  draft?: PhotoFoodDraft;
  draftId: string;
  initialBarcode?: string;
  /** Asks for the eaten amount, because the user came here to log this product. */
  log: boolean;
  onDirty: () => void;
  /** The user picked an existing product, so nothing here is needed any more. */
  onDiscard: () => void;
  onDraftChange: (draft: PhotoFoodDraft) => void;
  /** The photos are being sent; their draft stays until the server has them. */
  onLeaving: () => void;
};

/**
 * Photos, barcode, amount, done. The page leaves at once: the log shows a pending row while
 * the upload and the worker's AI finish in the background.
 */
export function PhotoScanForm({
  date,
  draft,
  draftId,
  initialBarcode,
  log,
  onDirty,
  onDiscard,
  onDraftChange,
  onLeaving,
}: Props) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const enqueueMutation = useEnqueueFoodPhotoScanMutation();
  const lookupMutation = useLookupFoodByBarcodeMutation();
  const { add, processing, remove, shots } = usePhotoShots(
    FOOD_PHOTO_SCAN_MAX_PHOTOS,
    draft?.photos ?? [],
  );
  const [barcode, setBarcode] = useState(draft?.barcode ?? initialBarcode ?? '');
  const [grams, setGrams] = useState<number | null>(draft?.grams ?? null);
  const [scanning, setScanning] = useState(false);
  const [checking, setChecking] = useState(false);
  const [barcodeOwner, setBarcodeOwner] = useState<CalorieFood | null>(null);

  const saveDraft = useEffectEvent(onDraftChange);
  useEffect(() => {
    saveDraft({ barcode, grams, photos: shots.map((shot) => shot.file) });
  }, [barcode, grams, shots]);

  const knownFood =
    lookupMutation.data?.status === 'found' && lookupMutation.variables?.data.barcode === barcode
      ? lookupMutation.data.food
      : null;
  const ready = shots.length > 0 && processing === 0 && (!log || Boolean(grams));

  /** Swaps typed GS1 data (the printed `(01)…` line) for its GTIN, then looks the product up. */
  function lookup(typed: string) {
    const value = getFoodBarcode(typed) ?? typed;
    if (!barcodePattern.test(value)) return;
    setBarcode(value);
    lookupMutation.mutate({ data: { barcode: value } });
  }

  function leave(search: { date: string; foodId?: string }) {
    void navigate({
      replace: true,
      search,
      state: caloriesReturnState(date),
      to: '/calories',
    });
  }

  function openFood(food: CalorieFood) {
    // With photos taken, the unsaved-changes guard asks before they are dropped.
    if (shots.length === 0) onDiscard();
    queryClient.setQueryData(calorieFoodQueryOptions(food.id).queryKey, food);
    leave({ date, foodId: food.id });
  }

  /** The page leaves right after sending, so a taken barcode must be resolved before that. */
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || checking) return;
    const owner = barcode ? (knownFood ?? (await findBarcodeOwner(barcode))) : null;
    if (owner) setBarcodeOwner(owner);
    else send();
  }

  async function findBarcodeOwner(value: string) {
    setChecking(true);
    try {
      const result = await lookupMutation.mutateAsync({ data: { barcode: value } });
      return result.status === 'found' ? result.food : null;
    } catch {
      // A failed check must not block sending: a taken barcode is then left with its product.
      return null;
    } finally {
      setChecking(false);
    }
  }

  function send(choice?: BarcodeTakenChoice) {
    const [cover] = shots;
    if (!cover) return;
    const withoutBarcode = choice === 'withoutBarcode';
    enqueueMutation.mutate({
      // The owner's own spelling, so the worker finds it despite different GTIN padding.
      barcode: withoutBarcode ? undefined : barcodeOwner?.barcode || barcode || undefined,
      barcodeOwnerAction: withoutBarcode ? undefined : choice,
      date,
      draftId,
      grams: log && grams ? Math.round(grams) : undefined,
      photos: shots.map((shot) => shot.file),
      // A separate URL, because this form releases its own previews when it unmounts.
      previewUrl: URL.createObjectURL(cover.file),
    });
    onLeaving();
    leave({ date });
  }

  return (
    <Card as='section'>
      <form className={css.form} onSubmit={(event) => void submit(event)}>
        <PhotoShots
          maxCount={FOOD_PHOTO_SCAN_MAX_PHOTOS}
          onAdd={(files) => {
            onDirty();
            void add(files);
          }}
          onRemove={remove}
          processing={processing}
          shots={shots}
        />
        <Label text={t({ en: 'Barcode (optional)', pl: 'Kod kreskowy (opcjonalnie)' })}>
          <TextInput
            inputMode='numeric'
            onBlur={() => lookup(barcode)}
            onValueChange={setBarcode}
            pattern='\d{6,14}'
            trailing={
              <Btn
                aria-label={t({ en: 'Scan barcode', pl: 'Skanuj kod kreskowy' })}
                icon={<BarcodeIcon aria-hidden='true' />}
                iconOnly
                onClick={() => setScanning(true)}
                size='sm'
                type='button'
                variant='ghost'
              />
            }
            value={barcode}
          />
        </Label>
        {knownFood ? (
          <div aria-live='polite' className={css.known}>
            <span>
              {t({
                en: `This barcode has: ${knownFood.name}`,
                pl: `Ten kod ma już: ${knownFood.name}`,
              })}
            </span>
            <Btn onClick={() => openFood(knownFood)} size='sm' type='button' variant='white'>
              {t({ en: 'Use it', pl: 'Użyj' })}
            </Btn>
          </div>
        ) : null}
        {log ? (
          <Label text={t({ en: 'Eaten amount (g)', pl: 'Zjedzona ilość (g)' })}>
            <NumberInput
              enterKeyHint='done'
              min={1}
              onValueChange={setGrams}
              required
              size='lg'
              stepperStep={1}
              value={grams}
            />
          </Label>
        ) : null}
        <Btn
          className={css.submit}
          disabled={!ready}
          loading={checking}
          icon={<SparklesIcon aria-hidden='true' />}
          type='submit'
        >
          {log
            ? t({ en: 'Add to log', pl: 'Dodaj do dziennika' })
            : t({ en: 'Create product', pl: 'Utwórz produkt' })}
        </Btn>
      </form>
      <FoodBarcodeScanDialog
        onOpenChange={setScanning}
        onScan={(scanned) => {
          setBarcode(scanned);
          setScanning(false);
          onDirty();
          lookup(scanned);
        }}
        open={scanning}
      />
      <BarcodeTakenDialog
        food={barcodeOwner}
        onChoose={send}
        onClose={() => setBarcodeOwner(null)}
        onUseExisting={openFood}
      />
    </Card>
  );
}
