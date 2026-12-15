import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { KcalMacrosForm } from './KcalMacrosForm';

const meta = {
  title: 'Nutrition/KcalMacrosForm',
  component: KcalMacrosForm,
  args: {
    defaultValues: {
      kcal: 420,
      protein: 32,
      fat: 14,
      carbs: 48,
      saturatedFat: 5,
      salt: 1.2,
      fiber: 6,
    },
  },
  argTypes: {
    extraNutrients: { control: 'inline-radio', options: [undefined, 'shown', 'hidden'] },
  },
} satisfies Meta<typeof KcalMacrosForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Per100g: Story = { args: { isPer100: true } };

export const WithExtraNutrients: Story = { args: { extraNutrients: 'shown' } };

export const Phone: Story = {
  args: { extraNutrients: 'shown' },
  globals: { viewport: { value: 'galaxyS21Plus' } },
};
