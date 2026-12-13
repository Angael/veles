import { type } from 'arktype';
import { arkTypeValidator } from '@tanstack/arktype-adapter';
import { createServerFn } from '@tanstack/react-start';
import { userNutritionSettings } from '@veles/db/schema';
import { db } from '@/server/db.server';
import { requireSession } from '@/server/getSession.server';
import { logMiddleware } from '@/server/middleware/logMiddleware';

const updateNutritionSettingsInputType = type({ showExtraNutrients: 'boolean' });

/** Shows or hides saturated fat, salt, and fiber; stored values stay either way. */
export const updateNutritionSettings = createServerFn({ method: 'POST' })
  .middleware([logMiddleware('updateNutritionSettings')])
  .validator(arkTypeValidator(updateNutritionSettingsInputType))
  .handler(async ({ data }) => {
    const session = await requireSession();
    await db
      .insert(userNutritionSettings)
      .values({ userId: session.user.id, showExtraNutrients: data.showExtraNutrients })
      .onConflictDoUpdate({
        set: { showExtraNutrients: data.showExtraNutrients, updatedAt: new Date() },
        target: userNutritionSettings.userId,
      });
  });
