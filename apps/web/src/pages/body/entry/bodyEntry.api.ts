import { type } from 'arktype';
import { arkTypeValidator } from '@tanstack/arktype-adapter';
import { createServerFn } from '@tanstack/react-start';
import { and, eq } from 'drizzle-orm';
import {
  bodyMeasurements,
  uploadObjects,
  weightEntries,
  weightEntryPhotos,
} from '@veles/db/schema';
import { dateOnlyType } from '@/lib/dateOnly';
import { ClientSafeError } from '@/lib/errors/ClientSafeError';
import { translate } from '@/lib/i18n/getLocale';
import { PHOTOS_FORM_FIELD } from '@/lib/storage/imageLimits';
import type { DbTransaction } from '@/server/db.server';
import { requireSession } from '@/server/getSession.server';
import { limitRequestSizeMiddleware } from '@/server/middleware/limitRequestSizeMiddleware';
import { logMiddleware } from '@/server/middleware/logMiddleware';
import { type PhotoLinkTable, persistWithPhotos } from '@/server/storage/photoSync.server';
import { MEASUREMENT_SITE_KEYS } from '../measurements/measurementSites';
import { writeMeasurements } from '../measurements/measurements.server';
import { measurementChangesType } from '../measurements/measurements.validation';
import { BODY_PHOTO_MAX_COUNT, measurementFieldName } from './bodyEntryForm';

// Objects live in the public bucket; keys stay random v4 UUIDs (see weightEntryPhotos schema).
const WEIGHT_PHOTO_KEY_PREFIX = 'weight-photos';

const formDataType = type('FormData');
const entryFieldsType = type({
  date: dateOnlyType,
  weightKg: type("''").or('string.numeric.parse |> 30 <= number <= 300'),
});

/** Add form: saves the filled-in values and appends photos; empty fields keep what the day has. */
export const addBodyEntry = createServerFn({ method: 'POST' })
  .middleware([logMiddleware('addBodyEntry'), limitRequestSizeMiddleware()])
  .validator(arkTypeValidator(formDataType))
  .handler(async ({ data }) => {
    const session = await requireSession();
    return persistBodyEntry(data, session.user.id, 'append');
  });

/**
 * Edit form: the submitted day replaces the stored one. A cleared weight or measurement is
 * deleted; `dayExists` is false when nothing is left, so the client leaves the day page.
 */
export const updateBodyEntry = createServerFn({ method: 'POST' })
  .middleware([logMiddleware('updateBodyEntry'), limitRequestSizeMiddleware()])
  .validator(arkTypeValidator(formDataType))
  .handler(async ({ data }) => {
    const session = await requireSession();
    return persistBodyEntry(data, session.user.id, 'replace');
  });

/** Deletes a day's weight, photos (rows and stored files), and tape measurements. */
export const deleteBodyDay = createServerFn({ method: 'POST' })
  .middleware([logMiddleware('deleteBodyDay')])
  .validator(arkTypeValidator(type({ date: dateOnlyType })))
  .handler(async ({ data }) => {
    const { user } = await requireSession();

    // An empty photo list through the shared sync deletes the upload rows and, after commit, the files.
    await persistWithPhotos(
      {
        formData: new FormData(),
        keyPrefix: WEIGHT_PHOTO_KEY_PREFIX,
        maxCount: BODY_PHOTO_MAX_COUNT,
        userId: user.id,
      },
      async (tx, photos) => {
        const entryId = await findWeightEntryId(tx, user.id, data.date);

        if (entryId) {
          await photos.sync(weightEntryPhotoLinks(tx, entryId), { mode: 'replace' });
          await tx.delete(weightEntries).where(eq(weightEntries.id, entryId));
        }

        await tx
          .delete(bodyMeasurements)
          .where(and(eq(bodyMeasurements.userId, user.id), eq(bodyMeasurements.date, data.date)));
      },
    );
  });

/**
 * Saves one date's weight, tape measurements, and photos in one transaction. The weight row also
 * holds the photos, so a photo-only day gets a row with a null weight; a row left with neither a
 * weight nor photos after an edit is deleted.
 */
async function persistBodyEntry(
  formData: FormData,
  userId: string,
  mode: 'append' | 'replace',
): Promise<{ dayExists: boolean }> {
  const fields = entryFieldsType({
    date: formData.get('date'),
    weightKg: formData.get('weightKg') ?? '',
  });

  if (fields instanceof type.errors) {
    throw new ClientSafeError(fields.summary);
  }

  const measurements = readMeasurementFields(formData, mode);
  const weightGrams = fields.weightKg === '' ? undefined : Math.round(fields.weightKg * 1_000);
  const photoCount = formData.getAll(PHOTOS_FORM_FIELD).length;
  const hasMeasurements = Object.values(measurements).some((cm) => typeof cm === 'number');

  if (mode === 'append' && weightGrams === undefined && !hasMeasurements && photoCount === 0) {
    throw new ClientSafeError(emptyEntryMessage());
  }

  return persistWithPhotos(
    { formData, keyPrefix: WEIGHT_PHOTO_KEY_PREFIX, maxCount: BODY_PHOTO_MAX_COUNT, userId },
    async (tx, photos) => {
      let entryId = await findWeightEntryId(tx, userId, fields.date);

      if (weightGrams !== undefined) {
        entryId = await upsertDay(tx, userId, fields.date, { weightGrams });
      } else if (mode === 'replace' && entryId) {
        await tx
          .update(weightEntries)
          .set({ weightGrams: null })
          .where(eq(weightEntries.id, entryId));
      } else if (!entryId && photoCount > 0) {
        entryId = await upsertDay(tx, userId, fields.date, {});
      }

      if (entryId) {
        await photos.sync(weightEntryPhotoLinks(tx, entryId), { mode });

        // In replace mode the submitted list is the final one, so no weight and no photos is empty.
        if (mode === 'replace' && weightGrams === undefined && photoCount === 0) {
          await tx.delete(weightEntries).where(eq(weightEntries.id, entryId));
          entryId = undefined;
        }
      }

      await writeMeasurements(tx, userId, fields.date, measurements);

      // Adding always saves something; an edit can leave the day empty.
      return { dayExists: mode === 'append' || entryId !== undefined || hasMeasurements };
    },
  );
}

const emptyEntryMessage = () =>
  translate({
    en: 'Enter a weight or a measurement, or add a photo.',
    pl: 'Wpisz wagę lub wymiar albo dodaj zdjęcie.',
  });

/** Reads `cm.<site>` fields; a blank field is left alone when adding and deleted when editing. */
function readMeasurementFields(formData: FormData, mode: 'append' | 'replace') {
  const raw: Record<string, number | null> = {};

  for (const site of MEASUREMENT_SITE_KEYS) {
    const value = formData.get(measurementFieldName(site));
    const text = typeof value === 'string' ? value.trim() : '';

    if (text !== '') {
      raw[site] = Number(text);
    } else if (mode === 'replace') {
      raw[site] = null;
    }
  }

  const measurements = measurementChangesType(raw);

  if (measurements instanceof type.errors) {
    throw new ClientSafeError(
      translate({
        en: 'Measurements must be between 10 and 300 cm.',
        pl: 'Wymiary muszą mieścić się między 10 a 300 cm.',
      }),
    );
  }

  return measurements;
}

/**
 * Creates or locks the day's row and returns its id. Without `weightGrams` it never touches a
 * stored weight; a new row then is a photo-only day. The upsert locks the row, so concurrent
 * saves for one date run one after another.
 */
async function upsertDay(
  tx: DbTransaction,
  userId: string,
  date: string,
  { weightGrams }: { weightGrams?: number },
) {
  const [entry] = await tx
    .insert(weightEntries)
    .values({ date, userId, weightGrams: weightGrams ?? null })
    .onConflictDoUpdate({
      set: weightGrams === undefined ? { date } : { weightGrams },
      target: [weightEntries.userId, weightEntries.date],
    })
    .returning({ id: weightEntries.id });

  if (!entry) {
    throw new Error('Weight entry upsert returned no row');
  }

  return entry.id;
}

async function findWeightEntryId(tx: DbTransaction, userId: string, date: string) {
  const [entry] = await tx
    .select({ id: weightEntries.id })
    .from(weightEntries)
    .where(and(eq(weightEntries.userId, userId), eq(weightEntries.date, date)))
    .limit(1)
    .for('update');

  return entry?.id;
}

function weightEntryPhotoLinks(tx: DbTransaction, weightEntryId: string): PhotoLinkTable {
  return {
    deleteAll: () =>
      tx.delete(weightEntryPhotos).where(eq(weightEntryPhotos.weightEntryId, weightEntryId)),
    insert: (links) =>
      tx.insert(weightEntryPhotos).values(links.map((link) => ({ ...link, weightEntryId }))),
    selectStored: () =>
      tx
        .select({
          createdAt: weightEntryPhotos.createdAt,
          id: weightEntryPhotos.id,
          key: uploadObjects.key,
          uploadObjectId: weightEntryPhotos.uploadObjectId,
        })
        .from(weightEntryPhotos)
        .innerJoin(uploadObjects, eq(uploadObjects.id, weightEntryPhotos.uploadObjectId))
        .where(eq(weightEntryPhotos.weightEntryId, weightEntryId)),
  };
}
