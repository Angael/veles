import { updateNutritionSettings } from '@/pages/account/nutrition-settings.api';
import { getSessionUser } from '@/lib/auth/session.api';
import { getExtraNutrientLimits } from '@/lib/extraNutrientLimits.api';
import {
  getBodyDay,
  getBodyOverview,
  getBodyPhotos,
  getLatestBodyValues,
} from '@/pages/body/body.api';
import { addBodyEntry, deleteBodyDay, updateBodyEntry } from '@/pages/body/entry/bodyEntry.api';
import { saveWeights } from '@/pages/body/weight.api';
import {
  copyFoodLogs,
  createFoodProduct,
  deleteFoodLog,
  deleteFoodLogs,
  getCalorieDashboard,
  getFoodLog,
  getFoodProduct,
  getFoodProducts,
  getSharedCalorieDay,
  lookupFoodByBarcode,
  moveFoodLogs,
  multiplyFoodLogs,
  recordCustomCalories,
  recordFood,
  updateFoodLog,
  updateFoodProduct,
} from '@/pages/calories/calories.api';
import { setFoodDayNote } from '@/pages/calories/dashboard/foodDayNote.api';
import {
  acceptFoodLogShare,
  declineFoodLogShare,
  getFoodShareRecipients,
  getReceivedFoodLogShares,
  shareFoodLogs,
} from '@/pages/calories/dashboard/foodLogShares.api';
import { getLatestWeightKg, setDailyCalorieGoal } from '@/pages/calories/goals/goals.api';
import {
  deleteFoodPhotoScan,
  enqueueFoodPhotoScan,
  getFoodPhotoScans,
  retryFoodPhotoScan,
} from '@/pages/calories/photo-scan/foodPhotoScans.api';
import { logRecipe } from '@/pages/recipes/recipeActions.api';
import { getRecipeSourceLogs } from '@/pages/recipes/editor/recipeFromLogs.api';
import { getRecipeById, getRecipeLibrary } from '@/pages/recipes/recipes.api';
import { createRecipe } from '@/pages/recipes/recipeUpload.api';
import {
  createListItem,
  createNote,
  deleteListItem,
  deleteNote,
  getListItems,
  getNotes,
  setListItemChecked,
  setNoteShared,
  toggleNoteType,
  updateListItem,
  updateNote,
} from '@/pages/todos/notes.api';

/**
 * Server functions the Android app may call through `/api/app/<name>`. The app imports only the type
 * of this list. Installed apps can be older than the server: do not rename or remove an entry, and
 * keep its input and result compatible.
 */
export const appFunctions = {
  getSessionUser,
  updateNutritionSettings,

  // Body
  addBodyEntry,
  deleteBodyDay,
  getBodyDay,
  getBodyOverview,
  getBodyPhotos,
  getLatestBodyValues,
  saveWeights,
  updateBodyEntry,

  // Calories
  acceptFoodLogShare,
  copyFoodLogs,
  createFoodProduct,
  declineFoodLogShare,
  deleteFoodLog,
  deleteFoodLogs,
  deleteFoodPhotoScan,
  enqueueFoodPhotoScan,
  getCalorieDashboard,
  getExtraNutrientLimits,
  getFoodLog,
  getFoodPhotoScans,
  getFoodProduct,
  getFoodProducts,
  getFoodShareRecipients,
  getLatestWeightKg,
  getReceivedFoodLogShares,
  getSharedCalorieDay,
  lookupFoodByBarcode,
  moveFoodLogs,
  multiplyFoodLogs,
  recordCustomCalories,
  recordFood,
  retryFoodPhotoScan,
  setDailyCalorieGoal,
  setFoodDayNote,
  shareFoodLogs,
  updateFoodLog,
  updateFoodProduct,

  // Recipes, as far as the calorie diary uses them
  createRecipe,
  getRecipeById,
  getRecipeLibrary,
  getRecipeSourceLogs,
  logRecipe,

  // Notes
  createListItem,
  createNote,
  deleteListItem,
  deleteNote,
  getListItems,
  getNotes,
  setListItemChecked,
  setNoteShared,
  toggleNoteType,
  updateListItem,
  updateNote,
};

export type AppFunctions = typeof appFunctions;
