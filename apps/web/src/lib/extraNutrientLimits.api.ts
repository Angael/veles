import { createServerFn } from '@tanstack/react-start';
import { arkTypeValidator } from '@tanstack/arktype-adapter';
import { type } from 'arktype';
import { and, desc, eq, lte } from 'drizzle-orm';
import { calorieGoals } from '@veles/db/schema';
import { dateOnlyType } from '@/lib/dateOnly';
import { type ExtraNutrients, fromHundredths, recommendedExtraNutrients } from '@/lib/nutrition';
import { db } from '@/server/db.server';
import { requireSession } from '@/server/getSession.server';
import { logMiddleware } from '@/server/middleware/logMiddleware';

/** Used for guideline limits when the user has no kcal goal. */
const REFERENCE_KCAL = 2000;

const inputType = type({ date: dateOnlyType });

/**
 * The user's daily salt, saturated fat, and fiber targets on a date, so item rows can rate their
 * amounts. Targets the user did not set fall back to the guideline values for their kcal goal.
 */
export const getExtraNutrientLimits = createServerFn({ method: 'GET' })
  .middleware([logMiddleware('getExtraNutrientLimits')])
  .validator(arkTypeValidator(inputType))
  .handler(async ({ data }): Promise<ExtraNutrients> => {
    const session = await requireSession();
    const [goal] = await db
      .select()
      .from(calorieGoals)
      .where(
        and(eq(calorieGoals.userId, session.user.id), lte(calorieGoals.effectiveDate, data.date)),
      )
      .orderBy(desc(calorieGoals.effectiveDate))
      .limit(1);
    const recommended = recommendedExtraNutrients(
      fromHundredths(goal?.kcalLimitHundredths ?? null) ?? REFERENCE_KCAL,
    );

    return {
      salt: fromHundredths(goal?.saltLimitHundredths ?? null) ?? recommended.salt,
      saturatedFat:
        fromHundredths(goal?.saturatedFatLimitHundredths ?? null) ?? recommended.saturatedFat,
      fiber: fromHundredths(goal?.fiberLimitHundredths ?? null) ?? recommended.fiber,
    };
  });
