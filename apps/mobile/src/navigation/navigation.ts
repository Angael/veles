import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import {
  CommonActions,
  createNavigationContainerRef,
  type NavigatorScreenParams,
  StackActions,
} from '@react-navigation/native';

export type TabParams = {
  Diary: undefined;
  Notes: undefined;
  Recipes: undefined;
  Body: undefined;
  Workouts: undefined;
  Calories: { date?: string } | undefined;
  More: undefined;
};

export type QuickAddDefaults = {
  carbs?: number;
  fat?: number;
  fiber?: number;
  kcal?: number;
  name?: string;
  protein?: number;
  salt?: number;
  saturatedFat?: number;
};

/** Every screen with its input. Dates are `YYYY-MM-DD`; screens without a date use today. */
export type RootParams = {
  Tabs: NavigatorScreenParams<TabParams> | undefined;

  BodyDay: { date: string };
  BodyEdit: { date: string };
  BodyImport: undefined;
  BodyLog: undefined;
  BodyPhotos: { date?: string } | undefined;

  CreateFood:
    | { barcode?: string; date?: string; log?: boolean; mode?: 'manual' | 'photos'; name?: string }
    | undefined;
  CreateRecipe: { logIds: string[] };
  /** `addToDate`: opened from Add food, so saving returns there. */
  EditFood: { addToDate?: string; foodId: string };
  EditFoodLog: { logId: string };
  FoodSearch: { date?: string } | undefined;
  Goals: undefined;
  LogRecipe: { date: string; portions?: number; recipeId: string };
  QuickAdd: { date?: string; defaults?: QuickAddDefaults } | undefined;
  ScanFood: { date?: string } | undefined;
  SharedDiary: { date: string };

  NewNote: undefined;
  /** `query`: words from the search, shown in the checklist rows. */
  Note: { id: string; query?: string };

  Exercises: undefined;
  Routine: { id: string };
  Workout: { id: string };
  WorkoutHistory: undefined;
  WorkoutStats: undefined;

  Recipe: { id: string };
  /** Without `id` it creates a recipe. */
  RecipeForm: { id: string } | undefined;

  DiaryEntry: { id: string };

  Account: undefined;
};

type ScreenName = keyof RootParams;
type Params<Name extends ScreenName> = undefined extends RootParams[Name]
  ? [params?: RootParams[Name]]
  : [params: RootParams[Name]];

export const navigationRef = createNavigationContainerRef<RootParams>();

/** Navigation for code outside screens too, such as sheets, which are drawn above the navigator. */
export const nav = {
  back() {
    if (navigationRef.isReady() && navigationRef.canGoBack()) navigationRef.goBack();
  },
  open<Name extends ScreenName>(name: Name, ...[params]: Params<Name>) {
    if (navigationRef.isReady()) {
      navigationRef.dispatch(CommonActions.navigate({ name, params }));
    }
  },
  /** Opens a main section from any screen. */
  toSection(screen: keyof TabParams) {
    if (navigationRef.isReady()) navigationRef.dispatch(StackActions.popTo('Tabs', { screen }));
  },
  /** Closes every form above the diary and shows one day. */
  toDiary(date: string) {
    if (!navigationRef.isReady()) return;
    navigationRef.dispatch(StackActions.popTo('Tabs', { params: { date }, screen: 'Calories' }));
  },
  /** Replaces the current screen, so Back does not return to a finished form. */
  replace<Name extends ScreenName>(name: Name, ...[params]: Params<Name>) {
    if (navigationRef.isReady()) navigationRef.dispatch(StackActions.replace(name, params));
  },
};

export type ScreenProps<Name extends ScreenName> = NativeStackScreenProps<RootParams, Name>;
