import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { DateInput } from './DateInput';

const meta = {
  title: 'Inputs/DateInput',
  component: DateInput,
  args: { 'aria-label': 'Date', defaultValue: '2026-08-08' },
} satisfies Meta<typeof DateInput>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
