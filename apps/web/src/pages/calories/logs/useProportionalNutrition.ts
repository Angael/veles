import { useRef, useState } from 'react';
import type { ExtraNutrient } from '@/lib/nutrition';

export type NutritionField = 'kcal' | 'protein' | 'fat' | 'carbs' | ExtraNutrient;
export type NutritionValues = Record<NutritionField, number | null>;

function mapFields(map: (field: NutritionField) => number | null): NutritionValues {
  return {
    kcal: map('kcal'),
    protein: map('protein'),
    fat: map('fat'),
    carbs: map('carbs'),
    saturatedFat: map('saturatedFat'),
    salt: map('salt'),
    fiber: map('fiber'),
  };
}

/** Keeps nutrition tied to stable per-gram values so repeated quantity edits cannot compound rounding. */
export function useProportionalNutrition(
  initialGrams: number | null,
  initialNutrition: NutritionValues,
) {
  const [grams, setGrams] = useState(initialGrams);
  const [nutrition, setNutrition] = useState(initialNutrition);
  const perGram = useRef<NutritionValues>(
    mapFields((field) => calculatePerGram(initialNutrition[field], initialGrams)),
  );

  function changeGrams(nextGrams: number | null) {
    setGrams(nextGrams);
    if (nextGrams === null) return;

    setNutrition((current) =>
      mapFields((field) => scaleNutrient(current[field], perGram.current[field], nextGrams)),
    );
  }

  function changeNutrition(field: NutritionField, value: number | null) {
    setNutrition((current) => ({ ...current, [field]: value }));
    perGram.current[field] = calculatePerGram(value, grams);
  }

  return { changeGrams, changeNutrition, grams, nutrition };
}

function calculatePerGram(value: number | null, grams: number | null) {
  return value === null || grams === null || grams <= 0 ? null : value / grams;
}

function scaleNutrient(currentValue: number | null, perGram: number | null, grams: number) {
  return perGram === null ? currentValue : Math.round(perGram * grams * 100) / 100;
}
