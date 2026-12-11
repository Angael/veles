import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import { Label } from '@/components/ui/label/Label';
import { NumberInput } from '@/components/ui/number-input/NumberInput';
import { PhotosField } from '@/components/ui/photos-field/PhotosField';
import { toastManager } from '@/components/ui/toast/toastManager';
import { PHOTOS_FORM_FIELD } from '@/lib/storage/imageLimits';
import { TypedForm } from '@/components/ui/typed-form/TypedForm';
import type { TypedFormData } from '@/components/ui/typed-form/TypedFormData';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useUnsavedChangesGuard } from '@/lib/useUnsavedChangesGuard';
import type { BodyPhoto } from '../body.api';
import { AddSiteMenu } from '../measurements/AddSiteMenu';
import { MeasurementFields, type MeasurementValues } from '../measurements/MeasurementFields';
import { MEASUREMENT_SITE_KEYS, type MeasurementsCm } from '../measurements/measurementSites';
import css from '../WeightForms.module.css';
import { useUpdateBodyEntryMutation } from './bodyEntry.query';
import { BODY_PHOTO_MAX_COUNT, confirmDayDelete, measurementFieldName } from './bodyEntryForm';
import { DeleteBodyDayButton } from './DeleteBodyDayButton';

type BodyEntryFormProps = {
  date: string;
  initial: { measurements: MeasurementsCm; photos: BodyPhoto[]; weightKg: number | null };
  /** Latest saved values, shown as placeholders. */
  previous: { measurements: MeasurementsCm; weightKg: number | null };
};

/**
 * Edits one day's weight, tape measurements, and photos. The submitted day replaces the stored
 * one, so a cleared value is deleted, and an edit that leaves nothing deletes the day. Only sites
 * the user tracks get a row; others are one tap away.
 */
export function BodyEntryForm({ date, initial, previous }: BodyEntryFormProps) {
  const { formatDate, formatNumber, t } = useI18n();
  const router = useRouter();
  const [weightKg, setWeightKg] = useState(initial.weightKg);
  const [measurements, setMeasurements] = useState<MeasurementValues>(initial.measurements);
  const [sites, setSites] = useState(() =>
    MEASUREMENT_SITE_KEYS.filter(
      (site) =>
        previous.measurements[site] !== undefined || initial.measurements[site] !== undefined,
    ),
  );
  const mutation = useUpdateBodyEntryMutation();
  const { markDirty, markSaved } = useUnsavedChangesGuard();
  const hasMeasurement = Object.values(measurements).some((cm) => typeof cm === 'number');

  /** Sends everything in one request; failures keep typed values and picked files for a retry. */
  async function handleSubmit(data: TypedFormData) {
    const formData = data.raw();
    formData.set('date', date);
    formData.set('weightKg', weightKg === null ? '' : String(weightKg));

    for (const site of MEASUREMENT_SITE_KEYS) {
      const cm = measurements[site];
      formData.set(measurementFieldName(site), typeof cm === 'number' ? String(cm) : '');
    }

    const isEmpty = weightKg === null && !hasMeasurement && !formData.has(PHOTOS_FORM_FIELD);

    // Emptying an existing day deletes it, so ask like the Delete button does.
    if (isEmpty && !confirmDayDelete(t)) {
      return;
    }

    let dayExists: boolean;

    try {
      ({ dayExists } = await mutation.mutateAsync({ data: formData }));
    } catch {
      return;
    }

    markSaved();

    if (!dayExists) {
      toastManager.add({ title: t({ en: 'Day deleted', pl: 'Usunięto dzień' }), type: 'success' });
    }

    // Leave first: refreshing in place would reload this form for a day that may be gone.
    await router
      .navigate(
        dayExists
          ? { params: { date }, replace: true, to: '/body/$date' }
          : { replace: true, to: '/body' },
      )
      .then(() => router.invalidate())
      .catch(() => undefined);
  }

  return (
    <main>
      <Card as='section'>
        <TypedForm className={css.form} errorMsg={mutation.error?.message} onSubmit={handleSubmit}>
          <time className={css.date} dateTime={date}>
            {formatDate(date, {
              day: 'numeric',
              month: 'long',
              weekday: 'long',
              year: 'numeric',
            })}
          </time>
          <Label text={t({ en: 'Weight (kg)', pl: 'Waga (kg)' })}>
            <NumberInput
              enterKeyHint='next'
              max={300}
              min={30}
              onValueChange={(value) => {
                markDirty();
                setWeightKg(value);
              }}
              placeholder={
                previous.weightKg === null
                  ? t({ en: 'e.g. 78.4', pl: 'np. 78,4' })
                  : formatNumber(previous.weightKg, { minimumFractionDigits: 1 })
              }
              selectOnFocus
              size='lg'
              stepperStep={0.1}
              value={weightKg}
            />
          </Label>
          <MeasurementFields
            onChange={(site, cm) => {
              markDirty();
              setMeasurements((current) => ({ ...current, [site]: cm }));
            }}
            placeholders={previous.measurements}
            sites={sites}
            values={measurements}
          />
          <AddSiteMenu onAdd={(site) => setSites((current) => [...current, site])} shown={sites} />
          <PhotosField
            defaultPhotos={initial.photos}
            maxCount={BODY_PHOTO_MAX_COUNT}
            onChange={markDirty}
          />
          <Btn className={css.save} loading={mutation.isPending} type='submit'>
            {t({ en: 'Save', pl: 'Zapisz' })}
          </Btn>
          <DeleteBodyDayButton date={date} onDeleted={markSaved} />
        </TypedForm>
      </Card>
    </main>
  );
}
