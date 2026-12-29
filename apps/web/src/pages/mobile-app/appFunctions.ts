import {
  getAgentPermissions,
  setAllAgentPermissions,
  updateAgentPermission,
} from '@/pages/account/agent-access.api';
import {
  acceptConnectionInvitation,
  disconnectUser,
  getConnections,
  removeConnectionInvitation,
  sendConnectionInvitation,
} from '@/pages/account/connections.api';
import { getSharingSettings, updateSharingSetting } from '@/pages/account/sharing-settings.api';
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
import {
  createDiaryEntry,
  deleteDiaryEntry,
  getDiaryEntries,
  getDiaryEntryById,
  setupDiaryKey,
  updateDiaryEntry,
} from '@/pages/diary/diary.api';
import { importDiaryEntries } from '@/pages/diary/diaryBackup.api';
import { getHomeDashboard } from '@/pages/home/home.api';
import { addRecipeToNote, logRecipe } from '@/pages/recipes/recipeActions.api';
import { getRecipeSourceLogs } from '@/pages/recipes/editor/recipeFromLogs.api';
import {
  getEditableRecipeById,
  getRecipeById,
  getRecipeLibrary,
  updateRecipeRating,
} from '@/pages/recipes/recipes.api';
import { createRecipe, updateRecipe } from '@/pages/recipes/recipeUpload.api';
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
import { getWorkoutCalendar } from '@/pages/workouts/dashboard/dashboard.api';
import {
  deleteExercise,
  getExerciseHistory,
  getExerciseLibrary,
  getExercises,
  updateExercise,
} from '@/pages/workouts/exercises/exercises.api';
import {
  deleteRoutine,
  getRoutine,
  getRoutines,
  saveRoutineFromWorkout,
  startRoutine,
  updateRoutine,
  updateRoutineFromWorkout,
} from '@/pages/workouts/routines/routines.api';
import {
  addWorkoutExercise,
  addWorkoutSet,
  deleteWorkoutSet,
  duplicateWorkoutSet,
  moveWorkoutExercise,
  removeWorkoutExercise,
  updateWorkoutExercise,
  updateWorkoutSet,
} from '@/pages/workouts/session/session.api';
import { getWorkoutStats } from '@/pages/workouts/stats/stats.api';
import {
  deleteWorkout,
  getWorkouts,
  getWorkoutSession,
  startWorkout,
  updateWorkout,
} from '@/pages/workouts/workouts.api';

/**
 * Server functions the Android app may call through `/api/app/<name>`. The app imports only the type
 * of this list. Installed apps can be older than the server: do not rename or remove an entry, and
 * keep its input and result compatible.
 */
export const appFunctions = {
  getHomeDashboard,
  getSessionUser,

  // Account
  acceptConnectionInvitation,
  disconnectUser,
  getAgentPermissions,
  getConnections,
  getSharingSettings,
  removeConnectionInvitation,
  sendConnectionInvitation,
  setAllAgentPermissions,
  updateAgentPermission,
  updateNutritionSettings,
  updateSharingSetting,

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

  // Recipes
  addRecipeToNote,
  createRecipe,
  getEditableRecipeById,
  getRecipeById,
  getRecipeLibrary,
  getRecipeSourceLogs,
  logRecipe,
  updateRecipe,
  updateRecipeRating,

  // Diary; the server sees only encrypted text
  createDiaryEntry,
  deleteDiaryEntry,
  getDiaryEntries,
  getDiaryEntryById,
  importDiaryEntries,
  setupDiaryKey,
  updateDiaryEntry,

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

  // Workouts
  addWorkoutExercise,
  addWorkoutSet,
  deleteExercise,
  deleteRoutine,
  deleteWorkout,
  deleteWorkoutSet,
  duplicateWorkoutSet,
  getExerciseHistory,
  getExerciseLibrary,
  getExercises,
  getRoutine,
  getRoutines,
  getWorkoutCalendar,
  getWorkouts,
  getWorkoutSession,
  getWorkoutStats,
  moveWorkoutExercise,
  removeWorkoutExercise,
  saveRoutineFromWorkout,
  startRoutine,
  startWorkout,
  updateExercise,
  updateRoutine,
  updateRoutineFromWorkout,
  updateWorkout,
  updateWorkoutExercise,
  updateWorkoutSet,
};

export type AppFunctions = typeof appFunctions;
