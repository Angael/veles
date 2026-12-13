import { createServerFn } from '@tanstack/react-start';
import { eq } from 'drizzle-orm';
import { userNutritionSettings } from '@veles/db/schema';
import { db } from '@/server/db.server';
import { getSession } from '@/server/getSession.server';

export interface SessionUser {
  id: string;
  email: string;
  image: string | null;
  name: string;
  /** Shows saturated fat, salt, and fiber beside the macros; on by default. */
  showExtraNutrients: boolean;
}

export const getSessionUser = createServerFn({ method: 'GET' }).handler(
  async (): Promise<SessionUser | null> => {
    const session = await getSession();

    if (!session) {
      return null;
    }

    const [nutritionSettings] = await db
      .select({ showExtraNutrients: userNutritionSettings.showExtraNutrients })
      .from(userNutritionSettings)
      .where(eq(userNutritionSettings.userId, session.user.id))
      .limit(1);

    return {
      id: session.user.id,
      email: session.user.email,
      image: session.user.image ?? null,
      name: session.user.name,
      showExtraNutrients: nutritionSettings?.showExtraNutrients ?? true,
    };
  },
);
