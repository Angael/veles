import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { bodyMeasurements, bodyMeasurementSites } from '@veles/db/schema';
import { db, type DbTransaction } from '@/server/db.server';
import type { MeasurementChanges, saveBodyMeasurementsInputType } from './measurements.validation';

type DbExecutor = typeof db | DbTransaction;

/** Upserts the sites given in cm and deletes the ones set to null, for one owner's date. */
export async function writeMeasurements(
  executor: DbExecutor,
  userId: string,
  date: string,
  changes: MeasurementChanges,
) {
  const saved = bodyMeasurementSites.flatMap((site) => {
    const cm = changes[site];
    return typeof cm === 'number' ? [{ date, lengthMm: Math.round(cm * 10), site, userId }] : [];
  });
  const deleted = bodyMeasurementSites.filter((site) => changes[site] === null);

  if (deleted.length > 0) {
    await executor
      .delete(bodyMeasurements)
      .where(
        and(
          eq(bodyMeasurements.userId, userId),
          eq(bodyMeasurements.date, date),
          inArray(bodyMeasurements.site, deleted),
        ),
      );
  }

  if (saved.length > 0) {
    await executor
      .insert(bodyMeasurements)
      .values(saved)
      .onConflictDoUpdate({
        set: { lengthMm: sql`excluded.${sql.identifier(bodyMeasurements.lengthMm.name)}` },
        target: [bodyMeasurements.userId, bodyMeasurements.date, bodyMeasurements.site],
      });
  }
}

/** Saves one date's tape measurements; shared by the app and agent writes. */
export async function saveBodyMeasurementsRecord(
  userId: string,
  data: typeof saveBodyMeasurementsInputType.infer,
) {
  await db.transaction((tx) => writeMeasurements(tx, userId, data.date, data.measurementsCm));
}

/** Every reading the owner saved, oldest first, in cm. */
export async function readMeasurementReadings(userId: string) {
  const rows = await db
    .select({
      date: bodyMeasurements.date,
      lengthMm: bodyMeasurements.lengthMm,
      site: bodyMeasurements.site,
    })
    .from(bodyMeasurements)
    .where(eq(bodyMeasurements.userId, userId))
    .orderBy(asc(bodyMeasurements.date));

  return rows.map(({ lengthMm, ...row }) => ({ ...row, cm: lengthMm / 10 }));
}
