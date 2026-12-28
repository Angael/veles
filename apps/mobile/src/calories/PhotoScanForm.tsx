import type { CalorieFood } from '@/pages/calories/calories.api';
import SparklesIcon from 'lucide-react-native/icons/sparkles';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { t } from '../i18n';
import { nav } from '../navigation/navigation';
import { colors, radius, space } from '../theme';
import { Btn } from '../ui/Btn';
import { Card } from '../ui/Card';
import { Field } from '../ui/Field';
import { NumberField } from '../ui/NumberField';
import { PhotosField } from '../ui/PhotosField';
import { Txt } from '../ui/Txt';
import { BarcodeField, isBarcodeValid } from './BarcodeField';
import { type BarcodeTakenChoice, BarcodeTakenSheet } from './BarcodeTakenSheet';
import type { PhotoDraft } from './foodDraft';
import { useLookupBarcodeMutation } from './foods.query';
import { useEnqueuePhotoScanMutation } from './photoScans.query';

const MAX_PHOTOS = 6;

type PhotoScanFormProps = {
  date: string;
  draftId: string;
  initial: Partial<PhotoDraft>;
  /** Asks for the eaten amount, because the user came here to log this product. */
  log: boolean;
  onChange: (draft: PhotoDraft) => void;
  /** The photos are being sent; their draft stays until the server has them. */
  onLeaving: () => void;
  onUseExisting: (food: CalorieFood) => void;
};

/**
 * Photos, barcode, amount, done. The screen closes at once: the diary shows a waiting row while the
 * upload and the AI finish in the background.
 */
export function PhotoScanForm({
  date,
  draftId,
  initial,
  log,
  onChange,
  onLeaving,
  onUseExisting,
}: PhotoScanFormProps) {
  const [draft, setDraft] = useState<PhotoDraft>({
    barcode: '',
    grams: null,
    photos: [],
    ...initial,
  });
  const [owner, setOwner] = useState<CalorieFood | null>(null);
  const enqueue = useEnqueuePhotoScanMutation();
  const lookup = useLookupBarcodeMutation();
  const barcode = draft.barcode.trim();
  const ready =
    draft.photos.length > 0 && (!log || Boolean(draft.grams)) && isBarcodeValid(barcode);
  const knownFood =
    lookup.data?.status === 'found' && lookup.variables === barcode ? lookup.data.food : null;

  function update(changes: Partial<PhotoDraft>) {
    const next = { ...draft, ...changes };
    setDraft(next);
    onChange(next);
  }

  /** The screen closes right after sending, so a taken barcode must be resolved before that. */
  async function submit() {
    if (!ready || lookup.isPending) return;
    const taken = barcode ? (knownFood ?? (await findOwner())) : null;
    if (taken) setOwner(taken);
    else send();
  }

  async function findOwner() {
    try {
      const result = await lookup.mutateAsync(barcode);
      return result.status === 'found' ? result.food : null;
    } catch {
      // A failed check must not block sending: a taken barcode then stays with its product.
      return null;
    }
  }

  function send(choice?: BarcodeTakenChoice) {
    const withoutBarcode = choice === 'withoutBarcode';
    enqueue.mutate({
      // The owner's own spelling, so the server finds it when only the leading zeros differ.
      barcode: withoutBarcode ? undefined : owner?.barcode || barcode || undefined,
      barcodeOwnerAction: withoutBarcode ? undefined : choice,
      date,
      draftId,
      grams: log && draft.grams ? Math.round(draft.grams) : undefined,
      photos: draft.photos,
    });
    onLeaving();
    nav.toDiary(date);
  }

  return (
    <Card>
      <PhotosField
        hint={t({
          en: 'Front of the package and the nutrition table. AI reads the rest.',
          pl: 'Przód opakowania i tabela wartości odżywczych. Resztę odczyta AI.',
        })}
        max={MAX_PHOTOS}
        onChange={(photos) => update({ photos })}
        photos={draft.photos}
      />
      <BarcodeField
        label={t({ en: 'Barcode (optional)', pl: 'Kod kreskowy (opcjonalnie)' })}
        onChange={(next) => update({ barcode: next })}
        onDone={(done) => {
          if (lookup.variables !== done) lookup.mutate(done);
        }}
        value={draft.barcode}
      />
      {knownFood ? (
        <View accessibilityLiveRegion='polite' style={styles.known}>
          <Txt size={14} style={styles.knownText} tone='strong'>
            {t({
              en: `This barcode has: ${knownFood.name}`,
              pl: `Ten kod ma już: ${knownFood.name}`,
            })}
          </Txt>
          <Btn onPress={() => onUseExisting(knownFood)} size='sm' variant='white'>
            {t({ en: 'Use it', pl: 'Użyj' })}
          </Btn>
        </View>
      ) : null}
      {log ? (
        <Field label={t({ en: 'Amount eaten (g)', pl: 'Zjedzona ilość (g)' })} required>
          <NumberField
            digits={0}
            label={t({ en: 'Amount eaten (g)', pl: 'Zjedzona ilość (g)' })}
            onChange={(grams) => update({ grams })}
            step={5}
            value={draft.grams}
          />
        </Field>
      ) : null}
      <Btn
        disabled={!ready}
        icon={SparklesIcon}
        loading={lookup.isPending && !owner}
        onPress={() => void submit()}
        size='lg'
      >
        {log
          ? t({ en: 'Add to diary', pl: 'Dodaj do dziennika' })
          : t({ en: 'Create product', pl: 'Utwórz produkt' })}
      </Btn>
      <BarcodeTakenSheet
        food={owner}
        onChoose={(choice) => {
          setOwner(null);
          send(choice);
        }}
        onClose={() => setOwner(null)}
        onUseExisting={(food) => {
          setOwner(null);
          onUseExisting(food);
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  known: {
    alignItems: 'center',
    backgroundColor: colors.primarySurface,
    borderRadius: radius.sm,
    flexDirection: 'row',
    gap: space.sm,
    padding: space.sm,
  },
  knownText: { flex: 1 },
});
