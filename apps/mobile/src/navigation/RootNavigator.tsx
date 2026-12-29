import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DarkTheme, type LinkingOptions, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AccountScreen } from '../account/AccountScreen';
import { BodyDayScreen } from '../body/BodyDayScreen';
import { BodyEditScreen } from '../body/BodyEditScreen';
import { BodyImportScreen } from '../body/BodyImportScreen';
import { BodyLogScreen } from '../body/BodyLogScreen';
import { BodyPhotosScreen } from '../body/BodyPhotosScreen';
import { BodyScreen } from '../body/BodyScreen';
import { CaloriesScreen } from '../calories/CaloriesScreen';
import { CreateFoodScreen } from '../calories/CreateFoodScreen';
import { CreateRecipeScreen } from '../calories/CreateRecipeScreen';
import { EditFoodLogScreen } from '../calories/EditFoodLogScreen';
import { EditFoodScreen } from '../calories/EditFoodScreen';
import { FoodSearchScreen } from '../calories/FoodSearchScreen';
import { GoalsScreen } from '../calories/GoalsScreen';
import { LogRecipeScreen } from '../calories/LogRecipeScreen';
import { QuickAddScreen } from '../calories/QuickAddScreen';
import { ScanFoodScreen } from '../calories/ScanFoodScreen';
import { SharedDiaryScreen } from '../calories/SharedDiaryScreen';
import { DiaryEntryScreen } from '../diary/DiaryEntryScreen';
import { DiaryScreen } from '../diary/DiaryScreen';
import { MoreScreen } from '../more/MoreScreen';
import { NewNoteScreen } from '../notes/NewNoteScreen';
import { NoteScreen } from '../notes/NoteScreen';
import { NotesScreen } from '../notes/NotesScreen';
import { RecipeFormScreen } from '../recipes/RecipeFormScreen';
import { RecipeScreen } from '../recipes/RecipeScreen';
import { RecipesScreen } from '../recipes/RecipesScreen';
import { colors } from '../theme';
import { ExercisesScreen } from '../workouts/exercises/ExercisesScreen';
import { RoutineScreen } from '../workouts/routines/RoutineScreen';
import { WorkoutScreen } from '../workouts/session/WorkoutScreen';
import { WorkoutStatsScreen } from '../workouts/stats/WorkoutStatsScreen';
import { WorkoutHistoryScreen } from '../workouts/WorkoutHistoryScreen';
import { WorkoutsScreen } from '../workouts/WorkoutsScreen';
import { Dock } from './Dock';
import { navigationRef, type RootParams, type TabParams } from './navigation';

const Stack = createNativeStackNavigator<RootParams>();
const Tab = createBottomTabNavigator<TabParams>();

const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: colors.page } };

/** Links from widgets, notifications, and app icon shortcuts, e.g. `veles://scan-food`. */
const linking: LinkingOptions<RootParams> = {
  config: {
    // Back from a linked screen goes to the diary, not out of the app.
    initialRouteName: 'Tabs',
    screens: {
      BodyLog: 'body-log',
      CreateFood: { parse: { log: (value) => value === 'true' }, path: 'create-food' },
      FoodSearch: 'food-search',
      QuickAdd: 'quick-add',
      ScanFood: 'scan-food',
      Tabs: {
        screens: {
          Body: 'body',
          Calories: 'calories',
          Diary: 'diary',
          More: 'more',
          Notes: 'notes',
          Recipes: 'recipes',
          Workouts: 'workouts',
        },
      },
      Workout: 'workout/:id',
    },
  },
  prefixes: ['veles://'],
};

function Tabs() {
  return (
    <Tab.Navigator
      backBehavior='history'
      initialRouteName='Calories'
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <Dock {...props} />}
    >
      <Tab.Screen component={DiaryScreen} name='Diary' />
      <Tab.Screen component={NotesScreen} name='Notes' />
      <Tab.Screen component={RecipesScreen} name='Recipes' />
      <Tab.Screen component={BodyScreen} name='Body' />
      <Tab.Screen component={WorkoutsScreen} name='Workouts' />
      <Tab.Screen component={CaloriesScreen} name='Calories' />
      <Tab.Screen component={MoreScreen} name='More' />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  return (
    <NavigationContainer linking={linking} ref={navigationRef} theme={theme}>
      <Stack.Navigator screenOptions={{ animation: 'slide_from_right', headerShown: false }}>
        <Stack.Screen component={Tabs} name='Tabs' />
        <Stack.Screen component={BodyDayScreen} name='BodyDay' />
        <Stack.Screen component={BodyEditScreen} name='BodyEdit' />
        <Stack.Screen component={BodyImportScreen} name='BodyImport' />
        <Stack.Screen
          component={BodyLogScreen}
          name='BodyLog'
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen component={BodyPhotosScreen} name='BodyPhotos' />
        <Stack.Screen component={CreateFoodScreen} name='CreateFood' />
        <Stack.Screen component={CreateRecipeScreen} name='CreateRecipe' />
        <Stack.Screen component={EditFoodScreen} name='EditFood' />
        <Stack.Screen component={EditFoodLogScreen} name='EditFoodLog' />
        <Stack.Screen
          component={FoodSearchScreen}
          name='FoodSearch'
          options={{ animation: 'fade' }}
        />
        <Stack.Screen
          component={NewNoteScreen}
          name='NewNote'
          options={{ animation: 'slide_from_bottom' }}
        />
        <Stack.Screen component={NoteScreen} name='Note' />
        <Stack.Screen component={GoalsScreen} name='Goals' />
        <Stack.Screen component={LogRecipeScreen} name='LogRecipe' />
        <Stack.Screen component={QuickAddScreen} name='QuickAdd' />
        <Stack.Screen component={ScanFoodScreen} name='ScanFood' />
        <Stack.Screen component={SharedDiaryScreen} name='SharedDiary' />
        <Stack.Screen component={ExercisesScreen} name='Exercises' />
        <Stack.Screen component={RoutineScreen} name='Routine' />
        <Stack.Screen component={WorkoutScreen} name='Workout' />
        <Stack.Screen component={WorkoutHistoryScreen} name='WorkoutHistory' />
        <Stack.Screen component={WorkoutStatsScreen} name='WorkoutStats' />
        <Stack.Screen component={RecipeScreen} name='Recipe' />
        <Stack.Screen component={RecipeFormScreen} name='RecipeForm' />
        <Stack.Screen component={DiaryEntryScreen} name='DiaryEntry' />
        <Stack.Screen component={AccountScreen} name='Account' />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
