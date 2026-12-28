import type { Nutrition } from '@/lib/nutrition';
import type { CalorieFood } from '@/pages/calories/calories.api';

export function per100gNutrition(food: CalorieFood): Nutrition {
  return {
    carbs: food.carbsPer100g,
    fat: food.fatPer100g,
    fiber: food.fiberPer100g,
    kcal: food.kcalPer100g,
    protein: food.proteinPer100g,
    salt: food.saltPer100g,
    saturatedFat: food.saturatedFatPer100g,
  };
}
