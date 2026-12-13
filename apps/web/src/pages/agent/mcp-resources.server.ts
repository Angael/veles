import { type } from 'arktype';
import type { AgentFeature } from '@/lib/agentAccess';
import { readFoodDays, readCalorieGoals, readFoodProducts } from './mcp-read-nutrition.server';
import {
  readBodyMeasurements,
  readNotes,
  readRecipes,
  readWeights,
} from './mcp-read-personal.server';
import { isoDate, type ReadPage, type ReadQuery } from './mcp-read-helpers.server';
import {
  readWorkoutExercises,
  readWorkoutRoutines,
  readWorkoutSessions,
} from './mcp-read-workouts.server';
import { readWorkoutStats } from './mcp-read-workout-stats.server';

export interface AgentResource {
  feature: AgentFeature;
  description: string;
  /** Accepts `from`/`to` date filters. */
  dated: boolean;
  /** Accepts a `search` name filter. */
  searchable?: boolean;
  /** Owner-scoped read that returns nested, readable records; `query.id` selects one. */
  read: (userId: string, query: ReadQuery) => Promise<ReadPage>;
}

const kcalAndMacros =
  'kcal is energy; macros are protein, fat, carbs in grams; extras are saturatedFat, salt, fiber in grams (null = not tracked)';
const setFields =
  'Sets: id, type (normal, warmup, drop, failure), done, weightKg, reps, durationSeconds, distanceKm; measure says which apply.';

export const resources = {
  notes: {
    feature: 'notes',
    dated: false,
    description:
      'The user\'s notes and shopping lists, plus those connected friends share (isOwned false, ownerName). Notes have content; shopping lists (type "shopping_list") have items (id, name, checked) in list order instead.',
    read: readNotes,
  },
  weights: {
    feature: 'weight',
    dated: true,
    description:
      'Weight history in kg, newest date first, with photoUrls (progress photos). weightKg is null on days with photos but no weigh-in. Cursor and from/to are dates.',
    read: readWeights,
  },
  body_measurements: {
    feature: 'body_measurements',
    dated: true,
    description:
      'Tape measurements, one item per date, newest first; id, cursor, and from/to are dates. cm maps each measured site (waist at the narrowest point, belly at the navel, hips and thigh and calf at the widest point, chest across the nipples, arm relaxed, neck below the larynx) to its circumference in cm; unmeasured sites are absent.',
    read: readBodyMeasurements,
  },
  recipes: {
    feature: 'recipes',
    dated: false,
    description: `The user's recipes plus recipes connected friends share (isOwned false, ownerName), with imageUrls, and ingredients in order. Ingredient grams are for the whole recipe (portions = how many portions it makes). A linked ingredient has productId (from food_products) and nutrition at its grams; a custom one has both null. total (all portions) and perPortion sum the linked ingredients and are null when none has nutrition; ${kcalAndMacros}.`,
    read: readRecipes,
  },
  food_days: {
    feature: 'calories',
    dated: true,
    description: `Food diary, one item per day with entries or a day note, newest first; id and date are the same YYYY-MM-DD. Each day has entries (with imageUrl or null, and productId when logged from food_products), total, goal (the nutrition goal in effect; null without a goal or without Nutrition goals consent), note (the user's free text or null), and offPlan; ${kcalAndMacros}. offPlan true means the user went off the diet and probably overate: total is only what was logged, not the real intake, so use the note to judge how much more was eaten, and leave the day out of averages and trends.`,
    read: readFoodDays,
  },
  calorie_goals: {
    feature: 'calorie_goals',
    dated: true,
    description: `Nutrition goal history by effectiveDate, newest first; each goal applies until the next one. ${kcalAndMacros} (limits; fiber is a minimum to reach).`,
    read: readCalorieGoals,
  },
  food_products: {
    feature: 'food_products',
    dated: false,
    searchable: true,
    description: `Shared food catalog with imageUrl or null, and lastLoggedAt (the user's latest log of it, or null). per100g nutrition: ${kcalAndMacros}. productSizeGrams is one unit (package, piece, slice or serving). Use search to find products by name (English or Polish, diacritics optional); "|" separates alternatives, e.g. "fries|chips|potato". Results put the user's recently logged products first.`,
    read: readFoodProducts,
  },
  workout_sessions: {
    feature: 'workouts',
    dated: true,
    description: `Workout sessions, newest first, each with its exercises (id of the session exercise, exerciseId from workout_exercises, name, measure, notes) and their sets. ${setFields} durationSeconds is manual or end minus start.`,
    read: readWorkoutSessions,
  },
  workout_routines: {
    feature: 'workouts',
    dated: false,
    description:
      'Reusable workout plans, each with archived (hidden in the app) and ordered exercises (name, measure, restSeconds) and setTypes, one per planned set.',
    read: readWorkoutRoutines,
  },
  workout_exercises: {
    feature: 'workouts',
    dated: false,
    description:
      'Exercise list with measure, restSeconds, notes, archived, lastDoneOn, and sessionCount.',
    read: readWorkoutExercises,
  },
  workout_stats: {
    feature: 'workouts',
    dated: false,
    description:
      'Training summary per period; id is "all" (listed first) or a year, then years newest first. Counts sessions, activeDays, totalSeconds, exercises (different ones with a done set), newExercises (first ever done in the period), topExercises (sessions with a done set and share of all sessions), weekdays (sessions per weekday, Monday first), timeline (sessions per YYYY-MM month, or per YYYY year for all time), weekStreak and dayStreak (longest run, from/to dates), favouriteRoutine, longestSession (seconds), and firstSession.',
    read: readWorkoutStats,
  },
} satisfies Record<string, AgentResource>;

type ResourceName = keyof typeof resources;

const resourceName = type.enumerated(...(Object.keys(resources) as ResourceName[]));
export const listInput = type({
  resource: resourceName,
  'cursor?': type('string > 0').describe('nextCursor from the previous page'),
  'limit?': '1 <= number.integer <= 100',
  'from?': isoDate.describe('earliest date, inclusive (dated resources only)'),
  'to?': isoDate.describe('latest date, inclusive (dated resources only)'),
  'search?': type('string.trim |> string >= 1').describe(
    'food_products only: words that must all be in the name, "|" between alternatives; best matches first, no next page',
  ),
});
export const getInput = type({
  resource: resourceName,
  id: type('string > 0').describe(
    'record UUID; a YYYY-MM-DD date for food_days and body_measurements; "all" or a year for workout_stats',
  ),
});
