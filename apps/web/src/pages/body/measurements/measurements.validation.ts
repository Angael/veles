import { type } from 'arktype';
import { dateOnlyType } from '@/lib/dateOnly';

export const measurementCmType = type('10 <= number <= 300');

const cmOrNull = measurementCmType.or('null');

/** Site -> cm to save, or null to delete that site's reading; omitted sites stay as they are. */
export const measurementChangesType = type({
  'waist?': cmOrNull,
  'belly?': cmOrNull,
  'hips?': cmOrNull,
  'chest?': cmOrNull,
  'arm?': cmOrNull,
  'thigh?': cmOrNull,
  'calf?': cmOrNull,
  'neck?': cmOrNull,
});

export const saveBodyMeasurementsInputType = type({
  date: dateOnlyType,
  measurementsCm: measurementChangesType.describe(
    'circumference in cm per site; null deletes that site for the date; omitted sites stay',
  ),
});

export type MeasurementChanges = typeof measurementChangesType.infer;
