import { type } from 'arktype';
import { createFileRoute } from '@tanstack/react-router';
import { QuickAddPage } from '@/pages/calories/add/QuickAddPage';
import { caloriesDayTarget, normalizeCalorieDate } from '@/pages/calories/calorieHelpers';

const quickAddSearchType = type({
  'carbs?': 'number >= 0',
  'date?': 'string',
  'fat?': 'number >= 0',
  'kcal?': 'number >= 0',
  'name?': 'string',
  'protein?': 'number >= 0',
  'saturatedFat?': 'number >= 0',
  'salt?': 'number >= 0',
  'fiber?': 'number >= 0',
});

export const Route = createFileRoute('/_authenticated/calories_/quick-add')({
  validateSearch: quickAddSearchType,
  component: Component,
  staticData: {
    layout: 'task',
    navbar: {
      backFallback: caloriesDayTarget,
      label: { en: 'Quick add', pl: 'Szybkie dodawanie' },
    },
  },
});

function Component() {
  const { date, ...defaultValues } = Route.useSearch();
  return <QuickAddPage date={normalizeCalorieDate(date)} defaultValues={defaultValues} />;
}
