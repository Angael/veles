import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { Card } from '@/components/ui/card/Card';
import { DateInput } from '@/components/ui/date-input/DateInput';
import { FormSubmitRow } from '@/components/ui/form-submit-row/FormSubmitRow';
import { Label } from '@/components/ui/label/Label';
import { NumberInput } from '@/components/ui/number-input/NumberInput';
import { PhotosField } from '@/components/ui/photos-field/PhotosField';
import { toastManager } from '@/components/ui/toast/toastManager';
import { PHOTOS_FORM_FIELD } from '@/lib/storage/imageLimits';
import { TypedForm } from '@/components/ui/typed-form/TypedForm';
import type { TypedFormData } from '@/components/ui/typed-form/TypedFormData';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useTodayLocalDate } from '@/lib/useTodayLocalDate';
import { useUnsavedChangesGuard } from '@/lib/useUnsavedChangesGuard';
import type { BodyPhoto } from '../body.api';
import { MeasurementFields, type MeasurementValues } from '../measurements/MeasurementFields';
import { MEASUREMENT_SITE_KEYS, type MeasurementsCm } from '../measurements/measurementSites';
import css from '../WeightForms.module.css';
import { useAddBodyEntryMutation, useUpdateBodyEntryMutation } from './bodyEntry.query';
import { BODY_PHOTO_MAX_COUNT, confirmDayDelete, measurementFieldName } from './bodyEntryForm';
import { DeleteBodyDayButton } from './DeleteBodyDayButton';

type BodyEntryFormProps = {
  /** Fixed date when editing; adding shows a date picker that starts at today. */
  date?: string;
  initial: { measurements: MeasurementsCm; photos: BodyPhoto[]; weightKg: number | null };
  /** Latest saved values, shown as placeholders. */
  previous: { measurements: MeasurementsCm; weightKg: number | null };
};

/**
 * One form for a day's weight, tape measurements, and photos; any one of them is enough. Adding
 * fills in only what was typed and appends photos; editing replaces the day, so a cleared value
 * is deleted, and an edit that leaves nothing deletes the day.
 */
export function BodyEntryForm({ date: fixedDate, initial, previous }: BodyEntryFormProps) {
  const { formatDate, formatNumber, t } = useI18n();
  const router = useRouter();
  const today = useTodayLocalDate();
  const isEdit = fixedDate !== undefined;
  const [date, setDate] = useState(fixedDate ?? today);
  const [weightKg, setWeightKg] = useState(initial.weightKg);
  const [measurements, setMeasurements] = useState<MeasurementValues>(initial.measurements);
  const addMutation = useAddBodyEntryMutation();
  const updateMutation = useUpdateBodyEntryMutation();
  const mutation = isEdit ? updateMutation : addMutation;
  const { markDirty, markSaved } = useUnsavedChangesGuard();
  const [emptyError, setEmptyError] = useState(false);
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
    setEmptyError(!isEdit && isEmpty);

    if (!isEdit && isEmpty) {
      return;
    }

    // Emptying an existing day deletes it, so ask like the Delete button does.
    if (isEdit && isEmpty && !confirmDayDelete(t)) {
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
        <TypedForm
          className={css.form}
          errorMsg={
            emptyError
              ? t({
                  en: 'Enter a weight or a measurement, or add a photo.',
                  pl: 'Wpisz wagę lub wymiar albo dodaj zdjęcie.',
                })
              : mutation.error?.message
          }
          onSubmit={handleSubmit}
        >
          {isEdit ? (
            <time className={css.date} dateTime={date}>
              {formatDate(date, {
                day: 'numeric',
                month: 'long',
                weekday: 'long',
                year: 'numeric',
              })}
            </time>
          ) : null}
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
            previous={previous.measurements}
            values={measurements}
          />
          <PhotosField
            defaultPhotos={initial.photos}
            maxCount={BODY_PHOTO_MAX_COUNT}
            onChange={markDirty}
          />
          <FormSubmitRow>
            {isEdit ? null : (
              <Label text={t({ en: 'Date', pl: 'Data' })}>
                <DateInput
                  max={today}
                  onValueChange={(value) => {
                    markDirty();
                    setDate(value);
                  }}
                  required
                  value={date}
                />
              </Label>
            )}
            <Btn disabled={!date} loading={mutation.isPending} type='submit'>
              {t({ en: 'Save', pl: 'Zapisz' })}
            </Btn>
          </FormSubmitRow>
          {isEdit ? <DeleteBodyDayButton date={date} onDeleted={markSaved} /> : null}
        </TypedForm>
      </Card>
    </main>
  );
}
