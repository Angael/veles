import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { mocked } from 'storybook/test';
import { getExtraNutrientLimits } from '@/lib/extraNutrientLimits.api';
import { ExtraNutrientsInline } from './ExtraNutrientsInline';

const meta = {
  title: 'Nutrition/ExtraNutrientsInline',
  component: ExtraNutrientsInline,
  beforeEach: () => {
    mocked(getExtraNutrientLimits).mockResolvedValue({ salt: 5, saturatedFat: 22, fiber: 30 });
  },
} satisfies Meta<typeof ExtraNutrientsInline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Each amount is colored by its share of the daily limit; fiber has no maximum. */
export const LowShare: Story = { args: { values: { saturatedFat: 1, salt: 0.2, fiber: 6 } } };

export const MediumShare: Story = { args: { values: { saturatedFat: 5, salt: 1.2, fiber: 6 } } };

export const HighShare: Story = { args: { values: { saturatedFat: 14, salt: 3, fiber: 6 } } };

export const OverLimit: Story = { args: { values: { saturatedFat: 30, salt: 7, fiber: 6 } } };
