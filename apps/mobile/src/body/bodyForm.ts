import type { BodyMeasurementSite } from './bodyMetrics';
import { measurementFieldName } from '@/pages/body/entry/bodyEntryForm';
import {
  MEASUREMENT_SITE_KEYS,
  MIN_MEASUREMENT_CM,
} from '@/pages/body/measurements/measurementSites';
import { PHOTOS_FORM_FIELD } from '@/lib/storage/imageLimits';
import { t } from '../i18n';
import { appendPhoto } from '../ui/photos';
import type { FormPhoto } from '../ui/PhotosField';

export const MIN_WEIGHT_KG = 30;
export const MAX_WEIGHT_KG = 300;

type BodyFormValues = {
  date: string;
  measurements: Partial<Record<BodyMeasurementSite, number | null>>;
  photos: FormPhoto[];
  weightKg: number | null;
};

/** Tells what the server would refuse, before anything is sent. */
export function bodyFormProblem({ measurements, weightKg }: BodyFormValues) {
  if (weightKg !== null && weightKg < MIN_WEIGHT_KG) {
    return t({
      en: `The weight must be at least ${MIN_WEIGHT_KG} kg.`,
      pl: `Waga musi mieć co najmniej ${MIN_WEIGHT_KG} kg.`,
    });
  }
  if (Object.values(measurements).some((cm) => typeof cm === 'number' && cm < MIN_MEASUREMENT_CM)) {
    return t({
      en: `Measurements must be at least ${MIN_MEASUREMENT_CM} cm.`,
      pl: `Obwody muszą mieć co najmniej ${MIN_MEASUREMENT_CM} cm.`,
    });
  }
  return null;
}

/** The same form the website sends: an empty field is a value that was not measured. */
export function toBodyFormData({ date, measurements, photos, weightKg }: BodyFormValues) {
  const form = new FormData();
  form.append('date', date);
  form.append('weightKg', weightKg === null ? '' : String(weightKg));
  for (const site of MEASUREMENT_SITE_KEYS) {
    const cm = measurements[site];
    form.append(measurementFieldName(site), typeof cm === 'number' ? String(cm) : '');
  }
  for (const photo of photos) {
    if (photo.id) form.append(PHOTOS_FORM_FIELD, photo.id);
    else appendPhoto(form, PHOTOS_FORM_FIELD, photo);
  }
  return form;
}
