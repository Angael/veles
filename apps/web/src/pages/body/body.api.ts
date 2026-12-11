import { type } from 'arktype';
import { arkTypeValidator } from '@tanstack/arktype-adapter';
import { createServerFn } from '@tanstack/react-start';
import { and, asc, count, desc, eq, isNotNull, lt } from 'drizzle-orm';
import { uploadObjects, weightEntries, weightEntryPhotos } from '@veles/db/schema';
import { dateOnlyType } from '@/lib/dateOnly';
import { db } from '@/server/db.server';
import { requireSession } from '@/server/getSession.server';
import { logMiddleware } from '@/server/middleware/logMiddleware';
import { storagePathToUrl } from '@/server/storage/config.server';
import type { MeasurementReading } from './measurements/measurementReadings';
import { readMeasurementReadings } from './measurements/measurements.server';
import type { MeasurementsCm } from './measurements/measurementSites';

export type WeightEntry = {
  date: string;
  weightKg: number;
};

/** A weight day; `weightKg` is null on photo-only days. */
export type WeightHistoryEntry = {
  date: string;
  photoCount: number;
  weightKg: number | null;
};

export type BodyPhoto = {
  id: string;
  url: string | null;
};

/** Number of days with photos the overview previews; the photos page loads them all. */
const RECENT_PHOTO_DAYS = 12;

/** Everything the Body page shows: weights, tape readings, and the latest photo per day. */
export const getBodyOverview = createServerFn({ method: 'GET' })
  .middleware([logMiddleware('getBodyOverview')])
  .handler(async () => {
    const { user } = await requireSession();
    const [weights, measurements, coverPhotos] = await Promise.all([
      readWeightHistory(user.id),
      readMeasurementReadings(user.id),
      db
        .selectDistinctOn([weightEntries.date], {
          date: weightEntries.date,
          id: weightEntryPhotos.id,
          key: uploadObjects.key,
        })
        .from(weightEntryPhotos)
        .innerJoin(weightEntries, eq(weightEntries.id, weightEntryPhotos.weightEntryId))
        .innerJoin(uploadObjects, eq(uploadObjects.id, weightEntryPhotos.uploadObjectId))
        .where(eq(weightEntries.userId, user.id))
        .orderBy(desc(weightEntries.date), asc(weightEntryPhotos.position))
        .limit(RECENT_PHOTO_DAYS),
    ]);

    return {
      measurements,
      recentPhotos: coverPhotos.map((photo) => ({
        date: photo.date,
        photo: { id: photo.id, url: storagePathToUrl(photo.key) } satisfies BodyPhoto,
      })),
      weights,
    };
  });

const bodyDayInputType = type({ date: dateOnlyType });

/**
 * One date's weight, tape readings, and photos, plus the previous weight and the previous reading
 * per site so the day page can show what changed.
 */
export const getBodyDay = createServerFn({ method: 'GET' })
  .middleware([logMiddleware('getBodyDay')])
  .validator(arkTypeValidator(bodyDayInputType))
  .handler(async ({ data }) => {
    const { user } = await requireSession();
    const [[entry], [previousWeight], readings] = await Promise.all([
      db
        .select({ id: weightEntries.id, weightGrams: weightEntries.weightGrams })
        .from(weightEntries)
        .where(and(eq(weightEntries.userId, user.id), eq(weightEntries.date, data.date)))
        .limit(1),
      db
        .select({ weightGrams: weightEntries.weightGrams })
        .from(weightEntries)
        .where(
          and(
            eq(weightEntries.userId, user.id),
            lt(weightEntries.date, data.date),
            isNotNull(weightEntries.weightGrams),
          ),
        )
        .orderBy(desc(weightEntries.date))
        .limit(1),
      readMeasurementReadings(user.id),
    ]);
    const measurements: MeasurementsCm = {};
    const previousMeasurements: MeasurementsCm = {};

    for (const reading of readings) {
      if (reading.date === data.date) {
        measurements[reading.site] = reading.cm;
      } else if (reading.date < data.date) {
        previousMeasurements[reading.site] = reading.cm;
      }
    }

    // A deleted or emptied day; the route sends the user back to the overview.
    if (!entry && Object.keys(measurements).length === 0) {
      return null;
    }

    const photos = entry
      ? await db
          .select({ id: weightEntryPhotos.id, key: uploadObjects.key })
          .from(weightEntryPhotos)
          .innerJoin(uploadObjects, eq(uploadObjects.id, weightEntryPhotos.uploadObjectId))
          .where(eq(weightEntryPhotos.weightEntryId, entry.id))
          .orderBy(asc(weightEntryPhotos.position))
      : [];

    return {
      date: data.date,
      measurements,
      photos: photos.map((photo): BodyPhoto => ({
        id: photo.id,
        url: storagePathToUrl(photo.key),
      })),
      previousMeasurements,
      previousWeightKg: toKg(previousWeight?.weightGrams),
      weightKg: toKg(entry?.weightGrams),
    };
  });

export type BodyDay = NonNullable<Awaited<ReturnType<typeof getBodyDay>>>;

export type PhotoDay = {
  date: string;
  photos: BodyPhoto[];
  /** Null when the photos were taken without a weigh-in. */
  weightKg: number | null;
};

/** Every photo day oldest first, with that day's weight, plus all tape readings for comparing. */
export const getBodyPhotos = createServerFn({ method: 'GET' })
  .middleware([logMiddleware('getBodyPhotos')])
  .handler(async (): Promise<{ days: PhotoDay[]; measurements: MeasurementReading[] }> => {
    const { user } = await requireSession();
    const [rows, measurements] = await Promise.all([
      db
        .select({
          date: weightEntries.date,
          id: weightEntryPhotos.id,
          key: uploadObjects.key,
          weightGrams: weightEntries.weightGrams,
        })
        .from(weightEntryPhotos)
        .innerJoin(weightEntries, eq(weightEntries.id, weightEntryPhotos.weightEntryId))
        .innerJoin(uploadObjects, eq(uploadObjects.id, weightEntryPhotos.uploadObjectId))
        .where(eq(weightEntries.userId, user.id))
        .orderBy(asc(weightEntries.date), asc(weightEntryPhotos.position)),
      readMeasurementReadings(user.id),
    ]);
    const days: PhotoDay[] = [];

    // Rows come sorted by date, so each day's photos are adjacent.
    for (const row of rows) {
      const photo = { id: row.id, url: storagePathToUrl(row.key) };
      const day = days.at(-1);

      if (day?.date === row.date) {
        day.photos.push(photo);
      } else {
        days.push({ date: row.date, photos: [photo], weightKg: toKg(row.weightGrams) });
      }
    }

    return { days, measurements };
  });

/** The owner's weight days oldest first, photo-only days included, with each day's photo count. */
async function readWeightHistory(userId: string): Promise<WeightHistoryEntry[]> {
  const entries = await db
    .select({
      date: weightEntries.date,
      photoCount: count(weightEntryPhotos.id),
      weightGrams: weightEntries.weightGrams,
    })
    .from(weightEntries)
    .leftJoin(weightEntryPhotos, eq(weightEntryPhotos.weightEntryId, weightEntries.id))
    .where(eq(weightEntries.userId, userId))
    .groupBy(weightEntries.id)
    .orderBy(asc(weightEntries.date));

  return entries
    .filter((entry) => dateOnlyType.allows(entry.date))
    .map((entry) => ({
      date: entry.date,
      photoCount: entry.photoCount,
      weightKg: toKg(entry.weightGrams),
    }));
}

function toKg(weightGrams: number | null | undefined) {
  return typeof weightGrams === 'number' ? weightGrams / 1_000 : null;
}

/** Latest weight and latest reading per site, used as placeholders when adding a day. */
export const getLatestBodyValues = createServerFn({ method: 'GET' })
  .middleware([logMiddleware('getLatestBodyValues')])
  .handler(async () => {
    const { user } = await requireSession();
    const [[latestWeight], readings] = await Promise.all([
      db
        .select({ weightGrams: weightEntries.weightGrams })
        .from(weightEntries)
        .where(and(eq(weightEntries.userId, user.id), isNotNull(weightEntries.weightGrams)))
        .orderBy(desc(weightEntries.date))
        .limit(1),
      readMeasurementReadings(user.id),
    ]);
    const measurements: MeasurementsCm = {};

    for (const reading of readings) {
      measurements[reading.site] = reading.cm;
    }

    return { measurements, weightKg: toKg(latestWeight?.weightGrams) };
  });
