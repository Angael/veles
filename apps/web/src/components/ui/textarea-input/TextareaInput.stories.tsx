import type { Meta, StoryObj } from '@storybook/tanstack-react';
import { TextareaInput } from './TextareaInput';

const meta = {
  title: 'Inputs/TextareaInput',
  component: TextareaInput,
  args: { 'aria-label': 'Notes', placeholder: 'Notes', rows: 4 },
} satisfies Meta<typeof TextareaInput>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
