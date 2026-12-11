import type { BodyMeasurementSite } from '@veles/db/schema';
import { useRouter } from '@tanstack/react-router';
import { useState } from 'react';
import { Btn } from '@/components/ui/btn/Btn';
import { DateInput } from '@/components/ui/date-input/DateInput';
import { Label } from '@/components/ui/label/Label';
import { NumberInput } from '@/components/ui/number-input/NumberInput';
import { PhotosField } from '@/components/ui/photos-field/PhotosField';
import { toastManager } from '@/components/ui/toast/toastManager';
import { TypedForm } from '@/components/ui/typed-form/TypedForm';
import type { TypedFormData } from '@/components/ui/typed-form/TypedFormData';
import { PHOTOS_FORM_FIELD } from '@/lib/storage/imageLimits';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useTodayLocalDate } from '@/lib/useTodayLocalDate';
import { AddSiteMenu } from '../measurements/AddSiteMenu';
import { MeasurementFields } from '../measurements/MeasurementFields';
import { MEASUREMENT_SITE_KEYS } from '../measurements/measurementSites';
import css from './BodyLogForm.module.css';
import { useAddBodyEntryMutation } from './bodyEntry.query';
import { BODY_PHOTO_MAX_COUNT, measurementFieldName } from './bodyEntryForm';
import { type BodyValues, useBodyLogState } from './bodyLogState';

type BodyLogFormProps = {
  date: string;
  onDateChange: (date: string) => void;
  /** Latest saved values; fields start at them. */
  latest: BodyValues;
  /** Values already saved for the date; fields start at them and count as measured. */
  saved: BodyValues;
  /** Sites the user has measured before; only these get a row up front. */
  trackedSites: BodyMeasurementSite[];
  onDirty: () => void;
  onSaved: () => void;
};

/**
 * Weight, the user's usual tape sites, and photos in one save. Only touched fields are sent,
 * through the add endpoint, so untouched fields keep whatever the day already has.
 */
export function BodyLogForm(props: BodyLogFormProps) {
  const { date, latest, onDateChange, onSaved, saved } = props;
  const { t } = useI18n();
  const router = useRouter();
  const today = useTodayLocalDate();
  const [emptyError, setEmptyError] = useState(false);
  const log = useBodyLogState(latest, saved, props.trackedSites);
  const mutation = useAddBodyEntryMutation();
  const markDirty = props.onDirty;

  /** Sends touched fields and photos in one request; failures keep values and files for a retry. */
  async function handleSubmit(data: TypedFormData) {
    const formData = data.raw();
    const weight = log.touched.has('weight') ? log.weightKg : null;
    formData.set('date', date);
    formData.set('weightKg', weight === null ? '' : String(weight));
    let filled = weight !== null || formData.has(PHOTOS_FORM_FIELD);

    for (const site of MEASUREMENT_SITE_KEYS) {
      const cm = log.touched.has(site) ? log.measurements[site] : undefined;
      formData.set(measurementFieldName(site), typeof cm === 'number' ? String(cm) : '');
      filled ||= typeof cm === 'number';
    }

    setEmptyError(!filled);

    if (!filled) {
      return;
    }

    try {
      await mutation.mutateAsync({ data: formData });
    } catch {
      return;
    }

    toastManager.add({ title: t({ en: 'Saved', pl: 'Zapisano' }), type: 'success' });
    onSaved();
    await router.invalidate().catch(() => undefined);
  }

  return (
    <TypedForm
      className={css.form}
      errorMsg={
        emptyError
          ? t({
              en: 'Change a value or add a photo first.',
              pl: 'Najpierw zmień wartość albo dodaj zdjęcie.',
            })
          : mutation.error?.message
      }
      onSubmit={handleSubmit}
    >
      <Label text={t({ en: 'Date', pl: 'Data' })}>
        <DateInput max={today} onValueChange={onDateChange} required value={date} />
      </Label>
      <Label text={t({ en: 'Weight', pl: 'Waga' })}>
        <NumberInput
          className={log.touched.has('weight') ? undefined : css.untouched}
          enterKeyHint='next'
          max={300}
          min={30}
          onFocus={() => log.touch('weight')}
          onValueChange={(value) => {
            markDirty();
            log.setWeight(value);
          }}
          placeholder={t({ en: '0.0', pl: '0,0' })}
          selectOnFocus
          size='lg'
          stepperStep={0.1}
          suffix='kg'
          value={log.weightKg}
        />
      </Label>
      <MeasurementFields
        onChange={(site, cm) => {
          markDirty();
          log.setMeasurement(site, cm);
        }}
        onTouch={log.touch}
        placeholders={latest.measurements}
        sites={log.sites}
        untouched={log.untouchedSites}
        values={log.measurements}
      />
      <PhotosField maxCount={BODY_PHOTO_MAX_COUNT} onChange={markDirty} />
      <div className={css.footer}>
        <AddSiteMenu onAdd={log.addSite} shown={log.sites} />
        <Btn className={css.save} loading={mutation.isPending} radius='pill' type='submit'>
          {t({ en: 'Save', pl: 'Zapisz' })}
        </Btn>
      </div>
    </TypedForm>
  );
}
