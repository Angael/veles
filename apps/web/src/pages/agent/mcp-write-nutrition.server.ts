import type { McpServer } from '@modelcontextprotocol/server';
import {
  barcodeInputType,
  changeFoodLogsInputType,
  logFoodEntriesInputType,
  saveFoodProductInputType,
  setFoodDayNoteInputType,
  updateFoodLogValuesType,
} from '@/pages/calories/calories.validation';
import { setFoodDayNoteRecord } from '@/pages/calories/foodDayNotes.server';
import { changeFoodLogsRecord, logFoodEntriesRecord } from '@/pages/calories/foodLogBatch.server';
import { updateFoodLogRecord } from '@/pages/calories/foodLogs.server';
import {
  lookupFoodByBarcodeRecord,
  saveFoodProductRecord,
} from '@/pages/calories/foodProducts.server';
import { setDailyCalorieGoalRecord } from '@/pages/calories/goals/goals.server';
import { setDailyCalorieGoalInputType } from '@/pages/calories/goals/goals.validation';
import { agentInput, agentWriter, writeAnnotations } from './mcp-tools.server';

const macros =
  'protein, fat, carbs, saturatedFat, salt (not sodium; salt = sodium × 2.5), fiber in grams';

/** Food diary writes on the owner's food logs; photos are managed in the app. */
export function registerFoodDiaryTools(server: McpServer, userId: string) {
  const write = agentWriter(userId, 'calories');

  server.registerTool(
    'log_food',
    {
      description: `Log foods eaten on a date (YYYY-MM-DD). Each entry is { productId, grams } for a food_products item (nutrition is copied and scaled), or a custom food { name, kcal, grams?, protein?, fat?, carbs?, saturatedFat?, salt?, fiber? } with ${macros} for the eaten amount. Returns the entries.`,
      inputSchema: agentInput(logFoodEntriesInputType),
      annotations: writeAnnotations({ destructive: false, idempotent: false }),
    },
    write(logFoodEntriesRecord),
  );
  server.registerTool(
    'update_food_log',
    {
      description: `Edit a food_days entry by id; send all fields. Entries with a productId keep their name and scale nutrition by the new grams; other entries take name, kcal and ${macros} as given. date moves the entry. Returns the entry.`,
      inputSchema: agentInput(updateFoodLogValuesType.omit('imageAction')),
      annotations: writeAnnotations({ destructive: false, idempotent: true }),
    },
    write(updateFoodLogRecord),
  );
  server.registerTool(
    'change_food_logs',
    {
      description:
        'Bulk action on food_days entries by id: delete, move (to date), copy (to date, e.g. to repeat a meal), or multiply grams, kcal, macros and extras by factor (e.g. 2 for a double portion).',
      inputSchema: agentInput(changeFoodLogsInputType),
      annotations: writeAnnotations({ destructive: true, idempotent: false }),
    },
    write(changeFoodLogsRecord),
  );
  server.registerTool(
    'set_food_day_note',
    {
      description:
        'Set the note (free text, max 500 characters; null or "" clears it) and offPlan flag (the user went off the diet / overate) of a food_days date (YYYY-MM-DD). Omitted fields stay. Returns { date, offPlan, note }.',
      inputSchema: agentInput(setFoodDayNoteInputType),
      annotations: writeAnnotations({ destructive: true, idempotent: true }),
    },
    write(setFoodDayNoteRecord),
  );
}

export function registerCalorieGoalTools(server: McpServer, userId: string) {
  const write = agentWriter(userId, 'calorie_goals');

  server.registerTool(
    'set_calorie_goal',
    {
      description: `Set the daily nutrition goal that applies from date until the next goal: kcal and optional ${macros}. saturatedFat and salt are maximums; fiber is a minimum to reach. Replaces a goal with the same date. Returns the goal.`,
      inputSchema: agentInput(setDailyCalorieGoalInputType),
      annotations: writeAnnotations({ destructive: true, idempotent: true }),
    },
    write(setDailyCalorieGoalRecord),
  );
}

/** Shared catalog writes: changes are visible to every Veles account. */
export function registerFoodCatalogTools(server: McpServer, userId: string) {
  const write = agentWriter(userId, 'food_products');
  const per100g = `kcalPer100g and optional proteinPer100g, fatPer100g, carbsPer100g, saturatedFatPer100g, saltPer100g (salt, not sodium), fiberPer100g (grams per 100 g); omit a value the label does not show; productSizeGrams is the weight of one unit (package, piece, slice or serving; null unit means package, or the seed default for seeded foods)`;

  server.registerTool(
    'lookup_food_barcode',
    {
      description:
        'Find a catalog product by barcode (EAN/UPC/GTIN, or GS1 data such as "(01)05901398083123(17)261124", reduced to its GTIN). If it is missing, import it from Open Food Facts into the shared catalog. Returns { status: "found", food } or { status: "notFound" }.',
      inputSchema: agentInput(barcodeInputType),
      annotations: writeAnnotations({ destructive: false, idempotent: true, openWorld: true }),
    },
    write(lookupFoodByBarcodeRecord),
  );
  server.registerTool(
    'save_food_product',
    {
      description: `Create (no id) or replace all fields (id) of a shared catalog product that all accounts use. Search food_products by name first to avoid duplicates. ${per100g}. Barcodes are unique. On create, if another product has the barcode, nothing is saved and the result is { status: "barcodeTaken", food }: ask the user, then create again without the barcode, or with barcodeOwnerAction "detach" (the old product loses its barcode) or "delete" (the old product is deleted for all accounts and its recipe ingredients move to the new one). On update, today is the user's local date (YYYY-MM-DD): entries of that product logged today by any account are recalculated; the image stays. Returns { status: "created" | "updated", food }.`,
      inputSchema: agentInput(saveFoodProductInputType),
      annotations: writeAnnotations({ destructive: true, idempotent: false, openWorld: true }),
    },
    write(saveFoodProductRecord),
  );
}
