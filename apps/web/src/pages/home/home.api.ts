import { type } from 'arktype';
import { arkTypeValidator } from '@tanstack/arktype-adapter';
import { createServerFn } from '@tanstack/react-start';
import { and, desc, eq, isNotNull, lte } from 'drizzle-orm';
import {
  calorieGoals,
  diaryEntries,
  foodLogs,
  recipes,
  weightEntries,
  workoutSessions,
} from '@veles/db/schema';
import { dateOnlyType } from '@/lib/dateOnly';
import {
  type ExtraNutrients,
  fromHundredths,
  HUNDREDTHS,
  toCalorieGoal,
  wholeOrNull,
} from '@/lib/nutrition';
import { requireSession } from '@/server/getSession.server';
import { db } from '@/server/db.server';
import { logMiddleware } from '@/server/middleware/logMiddleware';
import { getRecipeIngredients } from '@/pages/recipes/recipeIngredients.server';
import { sumIngredientNutrition } from '@/pages/recipes/recipeNutrition';

export type HomeDashboardData = {
  date: string;
  recipes: Array<{
    id: string;
    name: string;
    kcal: number | null;
    protein: number | null;
    fat: number | null;
    carbs: number | null;
  }>;
  nutrition: {
    goal: {
      kcal: number;
      protein: number | null;
      fat: number | null;
      carbs: number | null;
    } | null;
    totals: {
      kcal: number;
      protein: number;
      fat: number;
      carbs: number;
    };
    /** Day totals of saturated fat, salt, and fiber; null when no log tracks one. */
    extras: ExtraNutrients;
  };
  lastDiaryEntryDate: string | null;
  lastWorkout: { name: string; date: string } | null;
  weightEntries: Array<{
    date: string;
    weightKg: number;
  }>;
};

const homeDashboardInputType = type({ date: dateOnlyType });

/** Loads the records needed to render today's authenticated home dashboard. */
export const getHomeDashboard = createServerFn({ method: 'GET' })
  .middleware([logMiddleware('getHomeDashboard')])
  .validator(arkTypeValidator(homeDashboardInputType))
  .handler(async ({ data }): Promise<HomeDashboardData> => {
    const session = await requireSession();
    const [recipeRows, weightRows, diaryRows, foodLogRows, goalRows, workoutRows] =
      await Promise.all([
        db
          .select({ id: recipes.id, name: recipes.name })
          .from(recipes)
          .where(eq(recipes.userId, session.user.id)),
        db
          .select({ date: weightEntries.date, weightGrams: weightEntries.weightGrams })
          .from(weightEntries)
          .where(
            and(eq(weightEntries.userId, session.user.id), isNotNull(weightEntries.weightGrams)),
          )
          .orderBy(desc(weightEntries.date))
          .limit(8),
        db
          .select({ entryDate: diaryEntries.entryDate })
          .from(diaryEntries)
          .where(eq(diaryEntries.userId, session.user.id))
          .orderBy(desc(diaryEntries.entryDate), desc(diaryEntries.createdAt))
          .limit(1),
        db
          .select({
            kcal: foodLogs.kcalHundredths,
            protein: foodLogs.proteinHundredths,
            fat: foodLogs.fatHundredths,
            carbs: foodLogs.carbsHundredths,
            saturatedFat: foodLogs.saturatedFatHundredths,
            salt: foodLogs.saltHundredths,
            fiber: foodLogs.fiberHundredths,
          })
          .from(foodLogs)
          .where(and(eq(foodLogs.userId, session.user.id), eq(foodLogs.logDate, data.date))),
        db
          .select()
          .from(calorieGoals)
          .where(
            and(
              eq(calorieGoals.userId, session.user.id),
              lte(calorieGoals.effectiveDate, data.date),
            ),
          )
          .orderBy(desc(calorieGoals.effectiveDate))
          .limit(1),
        db
          .select({ name: workoutSessions.name, date: workoutSessions.date })
          .from(workoutSessions)
          .where(eq(workoutSessions.userId, session.user.id))
          .orderBy(desc(workoutSessions.date), desc(workoutSessions.createdAt))
          .limit(1),
      ]);
    const totals = foodLogRows.reduce<{
      kcal: number;
      protein: number;
      fat: number;
      carbs: number;
    }>(
      (result, log) => ({
        kcal: result.kcal + log.kcal,
        protein: result.protein + (log.protein ?? 0),
        fat: result.fat + (log.fat ?? 0),
        carbs: result.carbs + (log.carbs ?? 0),
      }),
      { kcal: 0, protein: 0, fat: 0, carbs: 0 },
    );
    const sumTracked = (values: Array<number | null>) =>
      values.some((value) => value !== null)
        ? fromHundredths(values.reduce<number>((sum, value) => sum + (value ?? 0), 0))
        : null;
    const extras: ExtraNutrients = {
      saturatedFat: sumTracked(foodLogRows.map((log) => log.saturatedFat)),
      salt: sumTracked(foodLogRows.map((log) => log.salt)),
      fiber: sumTracked(foodLogRows.map((log) => log.fiber)),
    };
    const goal = goalRows[0] ? toCalorieGoal(goalRows[0]) : null;
    const ingredients = await getRecipeIngredients(recipeRows.map((recipe) => recipe.id));

    return {
      date: data.date,
      recipes: recipeRows.map((recipe) => {
        const nutrition = sumIngredientNutrition(ingredients.get(recipe.id) ?? []);
        return {
          ...recipe,
          kcal: wholeOrNull(nutrition?.kcal),
          protein: wholeOrNull(nutrition?.protein),
          fat: wholeOrNull(nutrition?.fat),
          carbs: wholeOrNull(nutrition?.carbs),
        };
      }),
      nutrition: {
        goal: goal
          ? {
              kcal: goal.kcal,
              protein: goal.protein,
              fat: goal.fat,
              carbs: goal.carbs,
            }
          : null,
        totals: {
          kcal: totals.kcal / HUNDREDTHS,
          protein: fromHundredths(totals.protein) ?? 0,
          fat: fromHundredths(totals.fat) ?? 0,
          carbs: fromHundredths(totals.carbs) ?? 0,
        },
        extras,
      },
      lastDiaryEntryDate: diaryRows[0]?.entryDate ?? null,
      lastWorkout: workoutRows[0] ?? null,
      weightEntries: weightRows
        .flatMap(({ date, weightGrams }) =>
          weightGrams === null ? [] : [{ date, weightKg: weightGrams / 1_000 }],
        )
        .toReversed(),
    };
  });
